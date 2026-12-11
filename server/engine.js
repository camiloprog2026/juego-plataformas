const keys = {
    left: false,
    right: false,
    up: false,
    spaceJump: false
};

let jumpJustPressed = false;
let arrivedThisRound = false;

function isTypingInInput() {
    const active = document.activeElement;
    return active && (active.tagName === "INPUT" || active.tagName === "SELECT" || active.tagName === "TEXTAREA");
}

window.addEventListener("keydown", (e) => {
    if (typeof anyModalOpen === "function" && anyModalOpen()) return;
    if (isTypingInInput()) return;

    const rawKey = typeof e.key === "string" ? e.key : "";
    const key = rawKey.toLowerCase();
    const isGameActionKey =
        rawKey === "ArrowLeft" ||
        key === "a" ||
        rawKey === "ArrowRight" ||
        key === "d" ||
        rawKey === "ArrowUp" ||
        key === "w" ||
        e.code === "Space" ||
        key === "q" ||
        key === "r";

    if (isGameActionKey && typeof registerPlayerActivity === "function") {
        registerPlayerActivity();
    }

    if (rawKey === "ArrowLeft" || key === "a") keys.left = true;
    if (rawKey === "ArrowRight" || key === "d") keys.right = true;

    if (rawKey === "ArrowUp" || key === "w") {
        if (!keys.up && !e.repeat) {
            jumpJustPressed = true;
        }
        keys.up = true;
    }

    if (e.code === "Space") {
        if (!keys.spaceJump && !e.repeat) {
            jumpJustPressed = true;
        }
        keys.spaceJump = true;
    }

    if (key === "q" && !e.repeat && !editorActive && !afkEliminatedThisRound) {
        placeGuidePlank(
            player.x + player.width / 2 + player.facing * 55,
            player.y + player.height + 6
        );
    }
    if (key === "f" && !e.repeat) {
        toggleGameFullscreen();
    }
    if (key === "r" && !editorActive && !afkEliminatedThisRound) {
        respawnPlayer("Reiniciaste al inicio del mapa.");
    }
});

window.addEventListener("keyup", (e) => {
    const rawKey = typeof e.key === "string" ? e.key : "";
    const key = rawKey.toLowerCase();
    if (rawKey === "ArrowLeft" || key === "a") keys.left = false;
    if (rawKey === "ArrowRight" || key === "d") keys.right = false;
    if (rawKey === "ArrowUp" || key === "w") keys.up = false;
    if (e.code === "Space") keys.spaceJump = false;
});

function overlaps(a, b) {
    return (
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y
    );
}

function tryCornerJump(runner, block, prevBottom, nextBottom, moveDirInput) {
    if (!runner || !block) return false;
    if (runner.vy <= 80) return false;
    if ((runner.cjCooldown || 0) > 0) return false;

    const spec = typeof getBlockMaterialSpec === "function"
        ? getBlockMaterialSpec(block)
        : { id: block.material || "wood" };

    const matId = spec.id || block.material || "wood";
    if (matId === "chocolate" || matId === "lava") return false;

    const blockTop = block.y;
    const blockLeft = block.x;
    const blockRight = block.x + block.width;

    const crossedTop = prevBottom <= blockTop + 7 && nextBottom >= blockTop - 1;
    if (!crossedTop) return false;

    const playerLeft = runner.x;
    const playerRight = runner.x + runner.width;
    const cornerToleranceX = 12;

    const hitsLeftCorner =
        playerRight >= blockLeft - 2 &&
        playerRight <= blockLeft + cornerToleranceX &&
        playerLeft < blockLeft;

    const hitsRightCorner =
        playerLeft <= blockRight + 2 &&
        playerLeft >= blockRight - cornerToleranceX &&
        playerRight > blockRight;

    if (!hitsLeftCorner && !hitsRightCorner) return false;

    let launchDir = hitsLeftCorner ? -1 : 1;
    if (moveDirInput !== 0) {
        if (hitsLeftCorner && moveDirInput === -1) launchDir = -1;
        else if (hitsRightCorner && moveDirInput === 1) launchDir = 1;
        else launchDir = hitsLeftCorner ? -1 : 1;
    }

    const fallSpeed = Math.min(runner.vy, 920);
    const matMultiplier =
        matId === "ice" ? 1.18 :
            matId === "bounce" ? 1.25 :
                matId === "bone" ? 1.05 : 1.0;

    const horizontalBoost = Math.max(240, Math.min(680, fallSpeed * 0.68 * matMultiplier));

    runner.vx = launchDir * horizontalBoost;
    runner.cjImpulseVx = runner.vx;
    runner.facing = launchDir;
    runner.onGround = false;
    runner.standingPlatform = null;
    runner.isClimbing = false;
    runner.airJumpCharges = 1;
    runner.hasElevatedAirHop = true;
    runner.cjCooldown = 0.14;
    runner.lastCjTime = performance.now();

    runner.vy = matId === "bounce"
        ? -640
        : -Math.min(360, Math.max(190, fallSpeed * 0.34));

    runner.y = blockTop - runner.height - 1;
    if (hitsLeftCorner && runner.x + runner.width > blockLeft) {
        runner.x = blockLeft - runner.width;
    } else if (hitsRightCorner && runner.x < blockRight) {
        runner.x = blockRight;
    }

    if (typeof spawnParticles === "function") {
        const sparkX = hitsLeftCorner ? blockLeft : blockRight;
        spawnParticles(sparkX, blockTop, 10, {
            color: matId === "ice" ? "#7dd3fc" : matId === "bounce" ? "#34d399" : "#fde047",
            minSpeed: 60,
            maxSpeed: 190,
            minSize: 3,
            maxSize: 5.5,
            life: 0.28,
            gravity: 220
        });
    }

    if (typeof statusMessage !== "undefined") {
        statusMessage = "⚡ ¡Corner-Jump!";
    }

    return true;
}

function resolveOrientedBoxCollision(runner, box, extraBottomMargin = 0) {
    const angleDeg = Number(box && box.angle) || 0;
    const rad = (angleDeg * Math.PI) / 180;
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height / 2;
    const cos = Math.cos(-rad);
    const sin = Math.sin(-rad);

    const corners = [
        { x: runner.x, y: runner.y },
        { x: runner.x + runner.width, y: runner.y },
        { x: runner.x, y: runner.y + runner.height + extraBottomMargin },
        { x: runner.x + runner.width, y: runner.y + runner.height + extraBottomMargin }
    ];

    let minLX = Infinity;
    let maxLX = -Infinity;
    let minLY = Infinity;
    let maxLY = -Infinity;

    for (const pt of corners) {
        const dx = pt.x - cx;
        const dy = pt.y - cy;
        const lx = dx * cos - dy * sin;
        const ly = dx * sin + dy * cos;
        if (lx < minLX) minLX = lx;
        if (lx > maxLX) maxLX = lx;
        if (ly < minLY) minLY = ly;
        if (ly > maxLY) maxLY = ly;
    }

    const halfW = box.width / 2;
    const halfH = box.height / 2;

    if (maxLX <= -halfW || minLX >= halfW || maxLY <= -halfH || minLY >= halfH) {
        return { collided: false, pushX: 0, pushY: 0, normalX: 0, normalY: 0, localSide: null };
    }

    const overlapLeft = maxLX - (-halfW);
    const overlapRight = halfW - minLX;
    const overlapTop = maxLY - (-halfH);
    const overlapBottom = halfH - minLY;

    const minOverlap = Math.min(overlapLeft, overlapRight, overlapTop, overlapBottom);
    let localPushX = 0;
    let localPushY = 0;
    let localNormalX = 0;
    let localNormalY = 0;
    let localSide = "top";

    if (minOverlap === overlapTop) {
        localPushY = -overlapTop;
        localNormalY = -1;
        localSide = "top";
    } else if (minOverlap === overlapBottom) {
        localPushY = overlapBottom;
        localNormalY = 1;
        localSide = "bottom";
    } else if (minOverlap === overlapLeft) {
        localPushX = -overlapLeft;
        localNormalX = -1;
        localSide = "left";
    } else {
        localPushX = overlapRight;
        localNormalX = 1;
        localSide = "right";
    }

    const wCos = Math.cos(rad);
    const wSin = Math.sin(rad);

    const pushX = localPushX * wCos - localPushY * wSin;
    const pushY = localPushX * wSin + localPushY * wCos;
    const normalX = localNormalX * wCos - localNormalY * wSin;
    const normalY = localNormalX * wSin + localNormalY * wCos;

    return { collided: true, pushX, pushY, normalX, normalY, localSide };
}

function stepRunner(runner, controls, dt) {
    if (!canvas) return;

    if ((runner.cjCooldown || 0) > 0) {
        runner.cjCooldown = Math.max(0, runner.cjCooldown - dt);
    }

    const wasOnGround = Boolean(runner.onGround);
    const prevContactSpec = runner.contactBlockSpec || MAP_MATERIALS[runner.contactMaterial] || MAP_MATERIALS.wood;
    const wasSlidingOnIce =
        wasOnGround &&
        prevContactSpec &&
        prevContactSpec.id === "ice" &&
        prevContactSpec.friction <= 0.04;

    const breadInertiaMult = runner.hasGem ? 0.92 : 1.0;

    if (typeof runner.airJumpCharges !== "number") {
        runner.airJumpCharges = 0;
    }
    if (typeof runner.hasElevatedAirHop !== "boolean") {
        runner.hasElevatedAirHop = false;
    }

    if (runner.onGround) {
        runner.coyoteTimer = 0.14;
        runner.airJumpCharges = 0;
        runner.hasElevatedAirHop = false;
        runner.wallTouchReady = false;
        runner.lastWallSide = 0;
        runner.wallCoyoteTimer = 0;
    } else {
        runner.coyoteTimer = Math.max(0, runner.coyoteTimer - dt);
        if (runner.wallCoyoteTimer > 0) {
            runner.wallCoyoteTimer = Math.max(0, runner.wallCoyoteTimer - dt);
        }
        if (!runner.hasElevatedAirHop && runner.vy > 80 && runner.y < 220) {
            runner.airJumpCharges = 1;
            runner.hasElevatedAirHop = true;
        }
    }

    if (controls.jumpPressed) {
        runner.jumpBufferTimer = 0.16;
    } else {
        runner.jumpBufferTimer = Math.max(0, runner.jumpBufferTimer - dt);
    }

    if (runner.wallJumpLock > 0) {
        runner.wallJumpLock = Math.max(0, runner.wallJumpLock - dt);
    }

    if (runner.wallJumpCooldown > 0) {
        runner.wallJumpCooldown = Math.max(0, runner.wallJumpCooldown - dt);
    }

    const groundSpec = runner.contactBlockSpec || MAP_MATERIALS[runner.contactMaterial] || MAP_MATERIALS.wood;
    const isIceGround = groundSpec.id === "ice" && groundSpec.friction <= 0.04;
    const isChocolateGround = groundSpec.id === "chocolate" || groundSpec.friction >= 10;

    if ((runner.cjCooldown || 0) > 0 && Math.abs(runner.vx) > runner.speed * 1.1) {
        runner.vx *= Math.pow(0.45, dt);
    } else if (runner.wallJumpLock === 0) {
        const moveSpeed = runner.speed * breadInertiaMult * (isChocolateGround ? 0.92 : 1.0);
        const iceSlideMaxSpeed = moveSpeed * 1.18;

        if (runner.onGround && isIceGround) {
            if (controls.dir !== 0) {
                const targetVx = controls.dir * iceSlideMaxSpeed;
                runner.vx += (targetVx - runner.vx) * Math.min(1, 3.2 * dt);
            } else {
                runner.vx *= Math.pow(0.42, dt);
                if (Math.abs(runner.vx) < 2) runner.vx = 0;
            }
        } else if (controls.dir !== 0) {
            const targetVx = controls.dir * moveSpeed;
            const accelRate = runner.onGround ? 28 : 16;
            runner.vx += (targetVx - runner.vx) * Math.min(1, accelRate * dt);
        } else if (runner.onGround) {
            runner.vx *= Math.pow(0.001, dt);
            if (Math.abs(runner.vx) < 4) runner.vx = 0;
        } else {
            runner.vx *= Math.pow(0.14, dt);
            if (Math.abs(runner.vx) < 5) runner.vx = 0;
        }
    }

    if (controls.dir !== 0 && runner.wallJumpLock === 0 && (runner.cjCooldown || 0) <= 0) {
        runner.facing = controls.dir;
    }

    const allColliders = [...solids, ...movingPlatforms, ...guidePlanks];

    runner.x += runner.vx * dt;
    runner.touchingWall = 0;
    runner.wallBlockSpec = null;

    if (runner.x < 0) {
        runner.x = 0;
        if (runner.vx < 0) runner.vx = 0;
    }
    if (runner.x + runner.width > canvas.width) {
        runner.x = canvas.width - runner.width;
        if (runner.vx > 0) runner.vx = 0;
    }

    for (const block of allColliders) {
        const angleDeg = Number(block && block.angle) || 0;
        if (angleDeg) continue;

        if (overlaps(runner, block)) {
            const spec = getBlockMaterialSpec(block);

            runner.wallMaterial = spec.id;
            runner.wallBlockSpec = spec;

            if (
                runner.vx > 0 ||
                (runner.vx === 0 && runner.x + runner.width - block.x < block.x + block.width - runner.x)
            ) {
                runner.x = block.x - runner.width;
                runner.touchingWall = 1;
                if (runner.vx > 0) runner.vx = 0;
            } else {
                runner.x = block.x + block.width;
                runner.touchingWall = -1;
                if (runner.vx < 0) runner.vx = 0;
            }
        }
    }

    if (runner.touchingWall === 0 && !runner.onGround) {
        for (const block of allColliders) {
            if (Number(block && block.angle) || 0) continue;

            const verticalOverlap =
                runner.y + runner.height > block.y + 2 && runner.y < block.y + block.height - 2;
            if (!verticalOverlap) continue;

            const spec = getBlockMaterialSpec(block);

            if (Math.abs((runner.x + runner.width) - block.x) <= 12) {
                runner.touchingWall = 1;
                runner.wallMaterial = spec.id;
                runner.wallBlockSpec = spec;
                break;
            }
            if (Math.abs(runner.x - (block.x + block.width)) <= 12) {
                runner.touchingWall = -1;
                runner.wallMaterial = spec.id;
                runner.wallBlockSpec = spec;
                break;
            }
        }
    }

    const wallSpec = runner.wallBlockSpec || MAP_MATERIALS[runner.wallMaterial] || MAP_MATERIALS.wood;
    const isChocolateWall = wallSpec.id === "chocolate" || wallSpec.friction >= 10;
    const isIceWallNoClimb = wallSpec.id === "ice" && wallSpec.friction <= 0.04;

    if (!runner.onGround && runner.touchingWall !== 0 && !isIceWallNoClimb) {
        runner.lastWallSide = runner.touchingWall;
        runner.wallCoyoteTimer = 0.45;
        runner.wallTouchReady = true;
        runner.airJumpCharges = 1;
        runner.hasElevatedAirHop = true;
    } else if (runner.touchingWall === 0 && runner.wallCoyoteTimer === 0) {
        runner.wallTouchReady = false;
    }

    const activeWallSide = runner.touchingWall !== 0 ? runner.touchingWall : runner.lastWallSide;

    const holdingIntoWall =
        !runner.onGround &&
        runner.touchingWall !== 0 &&
        controls.dir === runner.touchingWall;

    const pushingAwayFromWall =
        !runner.onGround &&
        activeWallSide !== 0 &&
        (runner.touchingWall !== 0 || runner.wallCoyoteTimer > 0) &&
        controls.dir === -activeWallSide;

    runner.isClimbing =
        !runner.onGround &&
        !isIceWallNoClimb &&
        runner.touchingWall !== 0 &&
        runner.vy > 0 &&
        (holdingIntoWall || isChocolateWall);

    const canWallJumpNow =
        !runner.onGround &&
        !isIceWallNoClimb &&
        wallSpec.canWallJump !== false &&
        activeWallSide !== 0 &&
        (runner.touchingWall !== 0 || runner.wallTouchReady || runner.wallCoyoteTimer > 0) &&
        (runner.wallJumpCooldown || 0) <= 0;

    let jumpedThisFrame = false;

    if (runner.jumpBufferTimer > 0 && runner.coyoteTimer > 0) {
        runner.vy = -runner.jumpForce;
        runner.onGround = false;
        runner.standingPlatform = null;
        runner.coyoteTimer = 0;
        runner.jumpBufferTimer = 0;
        runner.airJumpCharges = 0;
        runner.hasElevatedAirHop = false;
        runner.wallTouchReady = false;
        runner.wallCoyoteTimer = 0;
        jumpedThisFrame = true;

        spawnParticles(
            runner.x + runner.width / 2,
            runner.y + runner.height,
            8,
            {
                color: isIceGround ? "#bae6fd" : "#cbd5e1",
                minSpeed: 35,
                maxSpeed: 120,
                life: 0.28,
                gravity: 220,
                baseAngle: -Math.PI / 2,
                spreadAngle: Math.PI * 1.1
            }
        );
    } else if (runner.jumpBufferTimer > 0 && canWallJumpNow) {
        const kickDir = controls.dir !== 0 ? controls.dir : -activeWallSide;
        const jumpVy = isChocolateWall ? 445 : (wallSpec.wallJumpVy || 465) * breadInertiaMult;
        const jumpVx = pushingAwayFromWall || kickDir === -activeWallSide ? 220 : 175;

        runner.vy = -jumpVy;
        runner.vx = kickDir * jumpVx;
        runner.facing = kickDir;
        runner.x += kickDir * 4;
        runner.wallJumpLock = 0.12;
        runner.wallJumpCooldown = 0.06;
        runner.wallTouchReady = false;
        runner.wallCoyoteTimer = 0;
        runner.jumpBufferTimer = 0;
        runner.standingPlatform = null;
        jumpedThisFrame = true;

        spawnParticles(
            runner.x + runner.width / 2,
            runner.y + runner.height / 2,
            5,
            {
                color: isChocolateWall ? "#78350f" : "#e2e8f0",
                minSpeed: 30,
                maxSpeed: 85,
                life: 0.2,
                gravity: 240,
                baseAngle: -Math.PI / 2,
                spreadAngle: Math.PI * 0.5
            }
        );
    } else if (runner.jumpBufferTimer > 0 && !runner.onGround && runner.airJumpCharges > 0) {
        runner.airJumpCharges -= 1;
        runner.jumpBufferTimer = 0;
        runner.standingPlatform = null;
        runner.vy = -(runner.jumpForce * 0.92) * breadInertiaMult;
        jumpedThisFrame = true;

        if (controls.dir !== 0) {
            runner.vx = controls.dir * Math.max(Math.abs(runner.vx), runner.speed * 0.95 * breadInertiaMult);
            runner.facing = controls.dir;
        }

        spawnParticles(
            runner.x + runner.width / 2,
            runner.y + runner.height,
            7,
            {
                color: "#7dd3fc",
                minSpeed: 35,
                maxSpeed: 110,
                life: 0.25,
                gravity: 200,
                baseAngle: Math.PI / 2,
                spreadAngle: Math.PI * 0.9
            }
        );
    }

    const touchingClimbableWall =
        !runner.onGround &&
        runner.touchingWall !== 0 &&
        !isIceWallNoClimb &&
        wallSpec.wallStick;

    const prevBottom = runner.y + runner.height;

    if (wasSlidingOnIce && !jumpedThisFrame) {
        runner.vy = 0;
    } else if (isChocolateWall && !runner.onGround && runner.touchingWall !== 0 && runner.vy > 0) {
        const chocSlide = holdingIntoWall ? (wallSpec.wallSlideMaxSpeed || 22) : 78;
        runner.vy = Math.min(runner.vy + runner.gravity * 0.25 * dt, chocSlide);
    } else {
        const gravMult = touchingClimbableWall && runner.vy > 0 ? (wallSpec.wallGravityMult || 0.58) : 1.0;
        runner.vy += runner.gravity * gravMult * dt;

        if (touchingClimbableWall && runner.vy > 0) {
            const maxSlide = wallSpec.wallSlideMaxSpeed || 135;
            if (runner.vy > maxSlide) {
                runner.vy = maxSlide;
            }
        }
    }

    runner.y += runner.vy * dt;
    const nextBottom = runner.y + runner.height;

    if (wasSlidingOnIce && !jumpedThisFrame) {
        runner.y += Math.abs(runner.vx * dt) * 1.15 + 4;
    }

    runner.onGround = false;
    runner.standingPlatform = null;

    for (const block of allColliders) {
        const angleDeg = Number(block && block.angle) || 0;
        if (angleDeg) continue;

        if (overlaps(runner, block)) {
            if (tryCornerJump(runner, block, prevBottom, nextBottom, controls.dir)) {
                continue;
            }

            const spec = getBlockMaterialSpec(block);
            if (runner.vy >= 0 || wasSlidingOnIce) {
                runner.y = block.y - runner.height;
                if (spec.restitution > 0.25 && runner.vy > 180 && spec.id !== "ice") {
                    runner.vy = -runner.vy * Math.min(1.2, spec.restitution);
                    runner.onGround = false;
                } else {
                    runner.vy = 0;
                    runner.onGround = true;
                    runner.airJumpCharges = 0;
                    runner.hasElevatedAirHop = false;
                    runner.contactMaterial = spec.id;
                    runner.contactBlockSpec = spec;
                    if (movingPlatforms.includes(block)) {
                        runner.standingPlatform = block;
                    }
                }
            } else if (runner.vy < 0) {
                runner.y = block.y + block.height;
                runner.vy = 0;
            }
        }
    }

    for (const block of allColliders) {
        const angleDeg = Number(block && block.angle) || 0;
        if (!angleDeg) continue;

        const spec = getBlockMaterialSpec(block);
        const isIceBlock = spec.id === "ice" && spec.friction <= 0.04;
        const margin = wasSlidingOnIce && isIceBlock && !jumpedThisFrame ? 8 : 0;

        const hit = resolveOrientedBoxCollision(runner, block, margin);
        if (!hit.collided) continue;

        runner.x += hit.pushX;
        runner.y += hit.pushY;

        if (hit.normalY < -0.25 || (wasSlidingOnIce && isIceBlock && !jumpedThisFrame)) {
            runner.vy = 0;
            runner.onGround = true;
            runner.airJumpCharges = 0;
            runner.hasElevatedAirHop = false;
            runner.contactMaterial = spec.id;
            runner.contactBlockSpec = spec;
            if (movingPlatforms.includes(block)) {
                runner.standingPlatform = block;
            }
        } else if (hit.normalY > 0.25) {
            if (runner.vy < 0) runner.vy = 0;
        } else if (Math.abs(hit.normalX) >= 0.25) {
            runner.touchingWall = hit.normalX > 0 ? -1 : 1;
            runner.wallMaterial = spec.id;
            runner.wallBlockSpec = spec;
            if (runner.touchingWall === 1 && runner.vx > 0) runner.vx = 0;
            if (runner.touchingWall === -1 && runner.vx < 0) runner.vx = 0;
        }
    }

    for (const sp of springs) {
        const hit = resolveOrientedBoxCollision(runner, sp);
        if (!hit.collided) continue;

        if (hit.localSide === "top" && tryCornerJump(runner, sp, prevBottom, nextBottom, controls.dir)) {
            continue;
        }

        runner.x += hit.pushX;
        runner.y += hit.pushY;

        if (hit.localSide === "top") {
            const bounceVel = sp.bounceForce || 760;
            const angleDeg = Number(sp.angle) || 0;
            const rad = (angleDeg * Math.PI) / 180;
            const nx = Math.sin(rad);
            const ny = -Math.cos(rad);

            runner.vy = ny * bounceVel;
            if (Math.abs(nx) > 0.02) {
                runner.vx = nx * bounceVel * 0.65;
                runner.facing = nx > 0 ? 1 : -1;
                runner.wallJumpLock = 0.1;
            }
            runner.onGround = false;
            runner.airJumpCharges = 0;
            runner.hasElevatedAirHop = false;
            runner.standingPlatform = null;

            spawnParticles(
                runner.x + runner.width / 2,
                runner.y + runner.height,
                8,
                {
                    color: "#34d399",
                    minSpeed: 40,
                    maxSpeed: 130,
                    life: 0.25,
                    gravity: 200,
                    baseAngle: Math.atan2(ny, nx),
                    spreadAngle: Math.PI * 0.5
                }
            );
        } else {
            if (hit.normalY > 0.25 && runner.vy < 0) runner.vy = 0;
            if (hit.normalX > 0.25 && runner.vx < 0) runner.vx = 0;
            if (hit.normalX < -0.25 && runner.vx > 0) runner.vx = 0;
        }
    }

    if (runner.onGround) {
        runner.stamina = Math.min(runner.maxStamina, runner.stamina + 90 * dt);
    }

    if (!runner.hasGem && overlaps(runner, gem)) {
        runner.hasGem = true;
        if (runner === player && !breadCollectedThisRound) {
            breadCollectedThisRound = true;
            profile.breads = (Number(profile.breads) || 0) + 1;
            saveProfile();
            if (socket && socket.readyState === WebSocket.OPEN && loggedInAccount) {
                socket.send(JSON.stringify({ type: "collect_bread" }));
            }
        }
        statusMessage = "¡Pan recogido 🥖! Corre a la casita de perros";
    }

    if (runner === player) {
        if (player.y > canvas.height) {
            respawnPlayer("¡Caíste al vacío! Volviste al inicio.");
            return;
        }

        for (const h of hazards) {
            const hHit = Number(h && h.angle) || 0
                ? resolveOrientedBoxCollision(player, h).collided
                : overlaps(player, h);
            if (hHit) {
                const isLava = h.material === "lava";
                respawnPlayer(
                    isLava
                        ? "¡Caíste en la lava 🔥! Volviste al inicio."
                        : "¡Tocaste los pinchos! Volviste al inicio."
                );
                return;
            }
        }
    }
}

function updateRunnerAnimation(runner, dt, moveSpeedPxPerSec) {
    runner.idleCycle = (runner.idleCycle || 0) + dt * 4.5;

    const isMovingHorizontally = moveSpeedPxPerSec > 12;
    const targetFactor = runner.isClimbing
        ? 1.15
        : isMovingHorizontally
            ? Math.min(1.45, Math.max(0.55, moveSpeedPxPerSec / 220))
            : 0;

    const blend = 1 - Math.exp(-18 * dt);
    runner.runSpeedFactor = (runner.runSpeedFactor || 0) + (targetFactor - (runner.runSpeedFactor || 0)) * blend;

    if (runner.runSpeedFactor > 0.04) {
        runner.runCycle = (runner.runCycle || 0) + dt * 16.5 * runner.runSpeedFactor;
    } else {
        runner.runCycle = 0;
    }
}

window.lastTime = performance.now();

function update(dt) {
    if ((typeof anyModalOpen === "function" && anyModalOpen()) || editorActive) return;

    roundTime += dt;
    if (typeof roundGraceTimer === "number" && roundGraceTimer > 0) {
        roundGraceTimer = Math.max(0, roundGraceTimer - dt);
    }

    const roundLimitSec =
        currentMode && typeof currentMode.roundLimit === "number" && currentMode.roundLimit > 0
            ? currentMode.roundLimit
            : 60;

    if (roundTime >= roundLimitSec && !claimedThisRound) {
        claimedThisRound = true;
        appendSystemMessage(`⏱️ ¡Tiempo agotado (${roundLimitSec}s)! Siguiente mapa.`);
        if (socket && socket.readyState === WebSocket.OPEN) {
            socket.send(
                JSON.stringify({
                    type: "round_complete",
                    expectedMapIndex: currentMapIndex,
                    reason: `Tiempo agotado (${roundLimitSec}s)`
                })
            );
        } else {
            if (typeof resetLocalRoundFlags === "function") resetLocalRoundFlags();
            loadMap(currentMapIndex + 1);
            if (typeof resetLocalRoundFlags === "function") resetLocalRoundFlags();
        }
        return;
    }

    updateMovingPlatforms();

    for (let i = guidePlanks.length - 1; i >= 0; i--) {
        guidePlanks[i].life -= dt;
        if (guidePlanks[i].life <= 0) {
            guidePlanks.splice(i, 1);
        }
    }

    player.name = profile.username;
    player.color = profile.color;
    player.hat = profile.hat;
    player.equippedAccessory = profile.equippedAccessory || "none";
    player.equippedTitle = profile.equippedTitle;
    player.clanId = profile.clanId || null;
    player.clanTag = profile.clanTag || "";

    if (player.bubbleTimer > 0) {
        player.bubbleTimer = Math.max(0, player.bubbleTimer - dt);
        if (player.bubbleTimer === 0) player.bubbleText = "";
    }

    const lerpAlpha = 1 - Math.exp(-16 * dt);

    for (const remote of remotePlayers.values()) {
        const prevX = remote.x;
        const prevY = remote.y;

        if (typeof remote.targetX === "number" && typeof remote.targetY === "number") {
            const dx = remote.targetX - remote.x;
            const dy = remote.targetY - remote.y;

            if (Math.hypot(dx, dy) > 180) {
                remote.x = remote.targetX;
                remote.y = remote.targetY;
            } else {
                remote.x += dx * lerpAlpha;
                remote.y += dy * lerpAlpha;
            }
        }

        const stepDx = remote.x - prevX;
        const stepDy = remote.y - prevY;
        const inferredVx = Math.abs(stepDx) / Math.max(dt, 0.001);
        const activeSpeed =
            Math.abs(remote.vx || 0) > 10 ? Math.abs(remote.vx) : inferredVx;

        if (remote.onGround === undefined && Math.abs(stepDy) > 0.4) {
            remote.onGround = false;
        }

        updateRunnerAnimation(remote, dt, activeSpeed);

        if (remote.bubbleTimer > 0) {
            remote.bubbleTimer = Math.max(0, remote.bubbleTimer - dt);
            if (remote.bubbleTimer === 0) remote.bubbleText = "";
        }
    }

    if (!arrivedThisRound && !afkEliminatedThisRound) {
        if (lastAfkX === null || lastAfkY === null) {
            lastAfkX = player.x;
            lastAfkY = player.y;
        }
        const movedDist = Math.hypot(player.x - lastAfkX, player.y - lastAfkY);
        const hasInput = keys.left || keys.right || keys.up || keys.spaceJump;

        if (movedDist > 2 || hasInput) {
            afkIdleTimer = 0;
            lastAfkX = player.x;
            lastAfkY = player.y;
        } else {
            afkIdleTimer += dt;
            if (afkIdleTimer >= 20 && typeof eliminatePlayerForAfk === "function") {
                eliminatePlayerForAfk();
            }
        }
    }

    if (afkEliminatedThisRound) {
        player.vx = 0;
        player.vy = 0;
        player.isClimbing = false;
        updateRunnerAnimation(player, dt, 0);
        return;
    }

    if (player.standingPlatform) {
        player.x += player.standingPlatform.dx;
        player.y += player.standingPlatform.dy;
    }

    let playerDir = 0;
    if (keys.left) playerDir -= 1;
    if (keys.right) playerDir += 1;

    stepRunner(
        player,
        {
            dir: playerDir,
            jumpPressed: jumpJustPressed
        },
        dt
    );
    jumpJustPressed = false;

    updateRunnerAnimation(player, dt, Math.abs(player.vx));

    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.vy += p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        if (p.life <= 0) {
            particles.splice(i, 1);
        }
    }

    const graceReady = typeof roundGraceTimer !== "number" || roundGraceTimer <= 0;
    if (graceReady && player.hasGem && overlaps(player, goal)) {
        player.hasGem = false;
        sendPlayerState();

        if (!claimedThisRound) {
            claimedThisRound = true;
            arrivedThisRound = true;
            spawnParticles(
                goal.x + goal.width / 2,
                goal.y + goal.height / 2,
                26,
                {
                    color: "#06d6a0",
                    minSpeed: 70,
                    maxSpeed: 230,
                    minSize: 3,
                    maxSize: 7,
                    life: 0.55,
                    gravity: 220,
                    baseAngle: -Math.PI / 2,
                    spreadAngle: Math.PI * 2
                }
            );
            if (socket && socket.readyState === WebSocket.OPEN) {
                socket.send(JSON.stringify({ type: "claim_first" }));
            } else {
                if (typeof resetLocalRoundFlags === "function") resetLocalRoundFlags();
                loadMap(currentMapIndex + 1, "¡Llegaste a la casita! Siguiente mapa.");
                if (typeof resetLocalRoundFlags === "function") resetLocalRoundFlags();
            }
        } else if (!arrivedThisRound) {
            arrivedThisRound = true;
            statusMessage = "¡Llegaste a la casita! Esperando a los demás o fin de ronda.";
            spawnParticles(
                goal.x + goal.width / 2,
                goal.y + goal.height / 2,
                14,
                {
                    color: "#38bdf8",
                    minSpeed: 50,
                    maxSpeed: 160,
                    minSize: 2,
                    maxSize: 5,
                    life: 0.4,
                    gravity: 220,
                    baseAngle: -Math.PI / 2,
                    spreadAngle: Math.PI * 2
                }
            );
            if (socket && socket.readyState === WebSocket.OPEN) {
                socket.send(JSON.stringify({ type: "player_arrived" }));
            }
        }
    }
}