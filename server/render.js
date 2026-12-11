function applyBlockRotation(targetCtx, block) {
    const angleDeg = Number(block && block.angle) || 0;
    if (!angleDeg) return false;
    const cx = block.x + block.width / 2;
    const cy = block.y + block.height / 2;
    targetCtx.translate(cx, cy);
    targetCtx.rotate((angleDeg * Math.PI) / 180);
    targetCtx.translate(-cx, -cy);
    return true;
}

function drawMaterialBlock(block) {
    if (!ctx) return;
    const mat = block.material || "wood";
    const { x, y, width: w, height: h } = block;

    ctx.save();
    applyBlockRotation(ctx, block);

    if (mat === "bone") {
        ctx.fillStyle = "#f1f5f9";
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, 6);
        ctx.fill();

        ctx.strokeStyle = "#94a3b8";
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = "#f8fafc";
        ctx.beginPath();
        ctx.arc(x + 2, y + 3, Math.min(6, h * 0.4), 0, Math.PI * 2);
        ctx.arc(x + 2, y + h - 3, Math.min(6, h * 0.4), 0, Math.PI * 2);
        ctx.arc(x + w - 2, y + 3, Math.min(6, h * 0.4), 0, Math.PI * 2);
        ctx.arc(x + w - 2, y + h - 3, Math.min(6, h * 0.4), 0, Math.PI * 2);
        ctx.fill();
    } else if (mat === "chocolate") {
        ctx.fillStyle = "#5c2c16";
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, 4);
        ctx.fill();

        ctx.fillStyle = "#7c3f21";
        ctx.fillRect(x + 3, y + 3, Math.max(0, w - 6), 4);

        ctx.strokeStyle = "#3b1a0c";
        ctx.lineWidth = 1.2;
        for (let cx = x + 16; cx < x + w - 8; cx += 18) {
            ctx.beginPath();
            ctx.moveTo(cx, y + 2);
            ctx.lineTo(cx, y + h - 2);
            ctx.stroke();
        }
    } else if (mat === "ice") {
        ctx.fillStyle = "#38bdf8";
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, 4);
        ctx.fill();

        ctx.fillStyle = "#bae6fd";
        ctx.fillRect(x + 4, y + 2, Math.max(0, w - 8), 4);
    } else {
        ctx.fillStyle = "#6b4423";
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = "#8d5b32";
        ctx.fillRect(x + 3, y + 2, Math.max(0, w - 6), 4);
    }
    ctx.restore();
}

function drawSpringPad(sp) {
    if (!ctx) return;
    const { x, y, width: w, height: h } = sp;
    ctx.save();
    applyBlockRotation(ctx, sp);
    ctx.fillStyle = "#059669";
    ctx.fillRect(x, y + h - 5, w, 5);
    ctx.fillStyle = "#34d399";
    ctx.beginPath();
    ctx.roundRect(x + 2, y, w - 4, h - 4, 4);
    ctx.fill();
    ctx.restore();
}

function drawHazardZone(hZone) {
    if (!ctx) return;
    const { x, y, width: w, height: h, material } = hZone;
    ctx.save();
    applyBlockRotation(ctx, hZone);
    if (material === "lava") {
        ctx.fillStyle = "#ea580c";
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = "#facc15";
        for (let bx = x + 4; bx < x + w - 4; bx += 14) {
            ctx.beginPath();
            ctx.arc(bx, y + 2, 3.2, 0, Math.PI * 2);
            ctx.fill();
        }
    } else {
        ctx.fillStyle = "#ef476f";
        ctx.fillRect(x, y, w, h);

        const spikeWidth = 10;
        const count = Math.max(1, Math.floor(w / spikeWidth));
        ctx.fillStyle = "#ff758f";
        for (let i = 0; i < count; i++) {
            const sx = x + i * spikeWidth;
            const sw = Math.min(spikeWidth, x + w - sx);
            ctx.beginPath();
            ctx.moveTo(sx, y);
            ctx.lineTo(sx + sw / 2, y - 7);
            ctx.lineTo(sx + sw, y);
            ctx.closePath();
            ctx.fill();
        }
    }
    ctx.restore();
}

function drawBreadShapeOnContext(targetCtx, x, y, w, h) {
    if (!targetCtx) return;
    const cx = x + w / 2;
    const cy = y + h / 2;

    targetCtx.save();
    targetCtx.fillStyle = "#d97706";
    targetCtx.beginPath();
    targetCtx.ellipse(cx, cy, w / 2, h / 2, 0, 0, Math.PI * 2);
    targetCtx.fill();

    targetCtx.fillStyle = "#fbbf24";
    targetCtx.beginPath();
    targetCtx.ellipse(cx, cy - 1.5, w * 0.42, h * 0.34, 0, 0, Math.PI * 2);
    targetCtx.fill();

    targetCtx.strokeStyle = "#92400e";
    targetCtx.lineWidth = 1.6;
    targetCtx.beginPath();
    targetCtx.moveTo(cx - w * 0.2, cy - h * 0.25);
    targetCtx.lineTo(cx - w * 0.08, cy + h * 0.25);
    targetCtx.moveTo(cx + w * 0.05, cy - h * 0.25);
    targetCtx.lineTo(cx + w * 0.17, cy + h * 0.25);
    targetCtx.stroke();

    targetCtx.strokeStyle = "#451a03";
    targetCtx.lineWidth = 1.4;
    targetCtx.beginPath();
    targetCtx.ellipse(cx, cy, w / 2, h / 2, 0, 0, Math.PI * 2);
    targetCtx.stroke();
    targetCtx.restore();
}

function drawBreadShape(x, y, w, h) {
    drawBreadShapeOnContext(ctx, x, y, w, h);
}

function drawDogHouseGoal(box, active) {
    if (!ctx) return;
    const { x, y, width: w, height: h } = box;
    const roofH = Math.round(h * 0.45);
    const bodyTop = y + roofH - 4;
    const bodyH = h - roofH + 4;

    ctx.save();

    ctx.fillStyle = active ? "#22c55e" : "#15803d";
    ctx.fillRect(x - 3, y + h - 4, w + 6, 5);

    ctx.fillStyle = active ? "#d97706" : "#92400e";
    ctx.fillRect(x + 3, bodyTop, w - 6, bodyH - 3);

    const doorW = Math.max(12, Math.round(w * 0.42));
    const doorH = Math.max(14, Math.round(bodyH * 0.62));
    const doorX = x + Math.round((w - doorW) / 2);
    const doorY = y + h - doorH - 3;

    ctx.fillStyle = active ? "#fef08a" : "#1e1b18";
    ctx.beginPath();
    ctx.arc(doorX + doorW / 2, doorY + doorW / 2, doorW / 2, Math.PI, 0);
    ctx.lineTo(doorX + doorW, y + h - 3);
    ctx.lineTo(doorX, y + h - 3);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = active ? "#ef4444" : "#b91c1c";
    ctx.beginPath();
    ctx.moveTo(x - 4, bodyTop + 2);
    ctx.lineTo(x + w / 2, y);
    ctx.lineTo(x + w + 4, bodyTop + 2);
    ctx.closePath();
    ctx.fill();

    const boneX = x + w / 2;
    const boneY = bodyTop + 6;
    ctx.fillStyle = "#fef3c7";
    ctx.fillRect(boneX - 5, boneY - 1.5, 10, 3);
    ctx.beginPath();
    ctx.arc(boneX - 5, boneY - 1, 2.2, 0, Math.PI * 2);
    ctx.arc(boneX - 5, boneY + 1.5, 2.2, 0, Math.PI * 2);
    ctx.arc(boneX + 5, boneY - 1, 2.2, 0, Math.PI * 2);
    ctx.arc(boneX + 5, boneY + 1.5, 2.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}

function resolveFurStyle(runner) {
    const rawColor = runner.isClimbing ? "#f4a261" : (runner.color || "#b46535");
    if (typeof rawColor === "string" && rawColor.startsWith("skin:")) {
        const skinId = rawColor.slice(5);
        if (skinId === "husky") {
            return {
                mode: "skin",
                skinId: "husky",
                baseFill: "#475569",
                accentFill: "#f8fafc",
                detailFill: "#1e293b"
            };
        }
        if (skinId === "tiger") {
            return {
                mode: "skin",
                skinId: "tiger",
                baseFill: "#ea580c",
                accentFill: "#fef3c7",
                detailFill: "#291508"
            };
        }
        if (skinId === "galaxy") {
            return {
                mode: "skin",
                skinId: "galaxy",
                baseFill: "#31105f",
                accentFill: "#c084fc",
                detailFill: "#f472b6"
            };
        }
        if (skinId === "shadow") {
            return {
                mode: "skin",
                skinId: "shadow",
                baseFill: "#18181b",
                accentFill: "#a855f7",
                detailFill: "#facc15"
            };
        }
    }
    return {
        mode: "solid",
        skinId: null,
        baseFill: rawColor,
        accentFill: rawColor,
        detailFill: null
    };
}

function drawHatOnContext(targetCtx, hat, headCenterX, headCenterY, dir) {
    if (!targetCtx) return;
    if (hat === "crown") {
        targetCtx.fillStyle = "#facc15";
        targetCtx.fillRect(headCenterX - 8, headCenterY - 14, 16, 5);
        targetCtx.fillRect(headCenterX - 8, headCenterY - 18, 3, 4);
        targetCtx.fillRect(headCenterX - 1.5, headCenterY - 19, 3, 5);
        targetCtx.fillRect(headCenterX + 5, headCenterY - 18, 3, 4);
    } else if (hat === "royal_crown") {
        targetCtx.fillStyle = "#fbbf24";
        targetCtx.beginPath();
        targetCtx.moveTo(headCenterX - 9, headCenterY - 9);
        targetCtx.lineTo(headCenterX - 10, headCenterY - 20);
        targetCtx.lineTo(headCenterX - 4, headCenterY - 14);
        targetCtx.lineTo(headCenterX, headCenterY - 22);
        targetCtx.lineTo(headCenterX + 4, headCenterY - 14);
        targetCtx.lineTo(headCenterX + 10, headCenterY - 20);
        targetCtx.lineTo(headCenterX + 9, headCenterY - 9);
        targetCtx.closePath();
        targetCtx.fill();

        targetCtx.fillStyle = "#ef4444";
        targetCtx.beginPath();
        targetCtx.arc(headCenterX, headCenterY - 12, 2.2, 0, Math.PI * 2);
        targetCtx.fill();
    } else if (hat === "horns") {
        targetCtx.fillStyle = "#dc2626";
        targetCtx.beginPath();
        targetCtx.moveTo(headCenterX - 7, headCenterY - 7);
        targetCtx.lineTo(headCenterX - 11, headCenterY - 19);
        targetCtx.lineTo(headCenterX - 3, headCenterY - 10);
        targetCtx.closePath();
        targetCtx.fill();

        targetCtx.beginPath();
        targetCtx.moveTo(headCenterX + 7, headCenterY - 7);
        targetCtx.lineTo(headCenterX + 11, headCenterY - 19);
        targetCtx.lineTo(headCenterX + 3, headCenterY - 10);
        targetCtx.closePath();
        targetCtx.fill();
    } else if (hat === "cap") {
        targetCtx.fillStyle = "#f8fafc";
        targetCtx.beginPath();
        targetCtx.arc(headCenterX, headCenterY - 6, 7.5, Math.PI, 0);
        targetCtx.fill();
        targetCtx.fillStyle = "#e2e8f0";
        const visorX = dir === 1 ? headCenterX + 1 : headCenterX - 13;
        targetCtx.fillRect(visorX, headCenterY - 7, 12, 3);
    } else if (hat === "antenna") {
        targetCtx.strokeStyle = "#94a3b8";
        targetCtx.lineWidth = 2;
        targetCtx.beginPath();
        targetCtx.moveTo(headCenterX, headCenterY - 8);
        targetCtx.lineTo(headCenterX, headCenterY - 17);
        targetCtx.stroke();
        targetCtx.fillStyle = "#38bdf8";
        targetCtx.beginPath();
        targetCtx.arc(headCenterX, headCenterY - 18, 3.2, 0, Math.PI * 2);
        targetCtx.fill();
    } else if (hat === "visor") {
        targetCtx.fillStyle = "#00f5d4";
        const vx = dir === 1 ? headCenterX - 2 : headCenterX - 10;
        targetCtx.fillRect(vx, headCenterY - 3, 12, 4.5);
    } else if (hat === "halo") {
        targetCtx.strokeStyle = "#fde68a";
        targetCtx.lineWidth = 2.2;
        targetCtx.beginPath();
        targetCtx.ellipse(headCenterX, headCenterY - 14, 10, 2.8, 0, 0, Math.PI * 2);
        targetCtx.stroke();
    }
}

function drawHat(runner, headCenterX, headCenterY, dir) {
    drawHatOnContext(ctx, runner.hat, headCenterX, headCenterY, dir);
}

function drawAccessoryOnContext(targetCtx, runner, offsetY = 0) {
    if (!targetCtx) return;
    const baseY = runner.y + offsetY;
    const acc = runner.equippedAccessory;

    if (acc === "aura_gold") {
        targetCtx.strokeStyle = "#fbbf24";
        targetCtx.lineWidth = 2.2;
        targetCtx.strokeRect(runner.x - 5, baseY - 5, runner.width + 10, runner.height + 10);
    } else if (acc === "aura_frost") {
        targetCtx.strokeStyle = "#38bdf8";
        targetCtx.lineWidth = 2.2;
        targetCtx.strokeRect(runner.x - 5, baseY - 5, runner.width + 10, runner.height + 10);
    } else if (acc === "flames_inferno") {
        const pulse = Math.sin(performance.now() * 0.018) * 1.5;
        targetCtx.strokeStyle = "rgba(251, 146, 60, 0.75)";
        targetCtx.lineWidth = 2;
        targetCtx.beginPath();
        targetCtx.roundRect(runner.x - 4, baseY - 4 - pulse * 0.5, runner.width + 8, runner.height + 8, 8);
        targetCtx.stroke();
    } else if (acc === "flames_blue") {
        const pulse = Math.cos(performance.now() * 0.018) * 1.5;
        targetCtx.strokeStyle = "rgba(56, 189, 248, 0.8)";
        targetCtx.lineWidth = 2;
        targetCtx.beginPath();
        targetCtx.roundRect(runner.x - 4, baseY - 4 - pulse * 0.5, runner.width + 8, runner.height + 8, 8);
        targetCtx.stroke();
    } else if (acc === "sparks_volt") {
        targetCtx.strokeStyle = "rgba(163, 230, 53, 0.75)";
        targetCtx.setLineDash([4, 4]);
        targetCtx.lineWidth = 1.8;
        targetCtx.strokeRect(runner.x - 4, baseY - 4, runner.width + 8, runner.height + 8);
        targetCtx.setLineDash([]);
    } else if (acc === "star_trail") {
        targetCtx.strokeStyle = "rgba(244, 114, 182, 0.7)";
        targetCtx.lineWidth = 1.8;
        targetCtx.beginPath();
        targetCtx.roundRect(runner.x - 4, baseY - 4, runner.width + 8, runner.height + 8, 10);
        targetCtx.stroke();
    }
}

function drawAccessory(runner, offsetY = 0) {
    drawAccessoryOnContext(ctx, runner, offsetY);
}

function drawDogPawOnContext(targetCtx, hipX, hipY, angleRad, legLen, thickness, furColor, pawColor) {
    if (!targetCtx) return;
    targetCtx.save();
    targetCtx.translate(hipX, hipY);
    targetCtx.rotate(angleRad);

    targetCtx.fillStyle = furColor;
    targetCtx.beginPath();
    targetCtx.roundRect(-thickness / 2, -1, thickness, legLen * 0.68, thickness / 2);
    targetCtx.fill();

    targetCtx.fillStyle = pawColor;
    targetCtx.beginPath();
    targetCtx.roundRect(-thickness / 2 - 0.5, legLen * 0.55, thickness + 1, legLen * 0.45, thickness / 2);
    targetCtx.fill();

    targetCtx.restore();
}

function drawDogPaw(hipX, hipY, angleRad, legLen, thickness, furColor, pawColor) {
    drawDogPawOnContext(ctx, hipX, hipY, angleRad, legLen, thickness, furColor, pawColor);
}

function drawPlayerNameBadgeWithLevel(targetCtx, runner, cx, nameY, isGuide) {
    if (!targetCtx) return;
    const clanTagPrefix = runner.clanTag ? `[${runner.clanTag}] ` : "";
    const afkSuffix = runner.afkEliminated ? " (AFK)" : "";
    const displayName = isGuide
        ? `🛡️ ${clanTagPrefix}${runner.name}${afkSuffix}`
        : `${clanTagPrefix}${runner.name}${afkSuffix}`;

    targetCtx.save();
    targetCtx.font = "bold 12px sans-serif";
    targetCtx.textBaseline = "middle";

    const hasEmblem = typeof drawLevelEmblemOnCanvas === "function";
    const emblemSize = hasEmblem ? 15 : 0;
    const gap = hasEmblem ? 5 : 0;
    const textWidth = targetCtx.measureText(displayName).width;
    const totalWidth = emblemSize + gap + textWidth;
    const startX = cx - totalWidth / 2;

    if (hasEmblem) {
        drawLevelEmblemOnCanvas(
            targetCtx,
            startX + emblemSize / 2,
            nameY,
            emblemSize,
            Number(runner.firsts) || 0
        );
    }

    targetCtx.textAlign = "left";
    targetCtx.lineWidth = 3;
    targetCtx.strokeStyle = "rgba(10, 15, 24, 0.85)";
    targetCtx.strokeText(displayName, startX + emblemSize + gap, nameY);

    targetCtx.fillStyle = runner.afkEliminated ? "#94a3b8" : (isGuide ? "#7dd3fc" : "#f8fafc");
    targetCtx.fillText(displayName, startX + emblemSize + gap, nameY);
    targetCtx.restore();
}

function renderDogSpriteOnContext(targetCtx, runner, options = {}) {
    if (!targetCtx) return;
    const {
        showLabels = true,
        showGuideOutline = true,
        isGuide = false
    } = options;

    const furStyle = resolveFurStyle(runner);
    const furColor = furStyle.baseFill;
    const dir = runner.facing === 1 ? 1 : -1;

    const cycle = runner.runCycle || 0;
    const speedFactor = runner.runSpeedFactor || 0;
    const idle = runner.idleCycle || 0;

    let bodyBobY = 0;
    let headBobY = 0;
    let frontNearAngle = 0;
    let backNearAngle = 0;
    let frontFarAngle = 0;
    let backFarAngle = 0;
    let tailWag = Math.sin(idle * 2.2) * 0.35;
    let earFlop = dir * 0.35;

    if (runner.isClimbing) {
        bodyBobY = Math.sin(cycle * 1.4) * 1.4;
        headBobY = bodyBobY - 1;
        frontNearAngle = Math.sin(cycle) * 0.7;
        backNearAngle = Math.sin(cycle + Math.PI) * 0.7;
        frontFarAngle = Math.cos(cycle) * 0.6;
        backFarAngle = Math.cos(cycle + Math.PI) * 0.6;
        tailWag = Math.sin(cycle * 1.6) * 0.4;
        earFlop = dir * 0.55 + Math.sin(cycle) * 0.2;
    } else if (runner.onGround === false) {
        bodyBobY = -1.2;
        headBobY = -2;
        frontNearAngle = -dir * 0.65;
        backNearAngle = dir * 0.65;
        frontFarAngle = -dir * 0.4;
        backFarAngle = dir * 0.45;
        tailWag = -dir * 0.4 + Math.sin(idle * 2) * 0.2;
        earFlop = dir * 0.65;
    } else if (speedFactor > 0.05) {
        bodyBobY = -Math.abs(Math.sin(cycle)) * 3.2 * speedFactor;
        headBobY = bodyBobY - Math.cos(cycle * 2) * 0.8 * speedFactor;
        const swing = 0.85 * speedFactor;
        frontNearAngle = Math.sin(cycle) * swing;
        backNearAngle = Math.sin(cycle + Math.PI * 0.8) * swing;
        frontFarAngle = Math.sin(cycle + Math.PI) * swing * 0.85;
        backFarAngle = Math.sin(cycle + 0.3) * swing * 0.85;
        tailWag = Math.sin(cycle * 1.3) * 0.55 - dir * 0.2;
        earFlop = dir * 0.42 + Math.sin(cycle + 0.7) * 0.32 * speedFactor;
    } else {
        bodyBobY = Math.sin(idle) * 0.7;
        headBobY = bodyBobY * 0.85;
        tailWag = Math.sin(idle * 2.4) * 0.45;
        earFlop = dir * 0.32 + Math.sin(idle * 1.2) * 0.06;
    }

    const bodyLeft = runner.x + 3;
    const bodyW = runner.width - 6;
    const bodyTop = runner.y + 11 + bodyBobY;
    const bodyH = 10;
    const hipY = bodyTop + bodyH - 1.5;

    const backHipX = dir === 1 ? bodyLeft + 4.5 : bodyLeft + bodyW - 4.5;
    const frontHipX = dir === 1 ? bodyLeft + bodyW - 4.5 : bodyLeft + 4.5;

    const headX = dir === 1 ? runner.x + runner.width - 7 : runner.x + 7;
    const headY = runner.y + 8.5 + headBobY;

    drawAccessoryOnContext(targetCtx, runner, bodyBobY);

    if (showGuideOutline && isGuide) {
        targetCtx.strokeStyle = "#38bdf8";
        targetCtx.lineWidth = 2;
        targetCtx.strokeRect(runner.x - 4, runner.y - 4 + bodyBobY, runner.width + 8, runner.height + 8);
    }

    targetCtx.save();

    drawDogPawOnContext(targetCtx, backHipX + dir * 1.5, hipY, backFarAngle, 6.5, 4.2, furColor, "#e2e8f0");
    drawDogPawOnContext(targetCtx, frontHipX + dir * 1.5, hipY, frontFarAngle, 6.5, 4.2, furColor, "#e2e8f0");

    const tailStartX = dir === 1 ? bodyLeft + 1 : bodyLeft + bodyW - 1;
    const tailStartY = bodyTop + 3;
    targetCtx.strokeStyle = furColor;
    targetCtx.lineWidth = 3.5;
    targetCtx.lineCap = "round";
    targetCtx.beginPath();
    targetCtx.moveTo(tailStartX, tailStartY);
    targetCtx.quadraticCurveTo(
        tailStartX - dir * 5,
        tailStartY - 5 + tailWag * 4,
        tailStartX - dir * 7.5,
        tailStartY - 10 + tailWag * 7
    );
    targetCtx.stroke();

    targetCtx.fillStyle = furColor;
    targetCtx.beginPath();
    targetCtx.roundRect(bodyLeft, bodyTop, bodyW, bodyH, 5);
    targetCtx.fill();

    if (furStyle.mode === "skin") {
        if (furStyle.skinId === "husky") {
            targetCtx.fillStyle = furStyle.accentFill;
            targetCtx.fillRect(bodyLeft + 4, bodyTop + bodyH - 4, bodyW - 8, 3.5);
        } else if (furStyle.skinId === "tiger") {
            targetCtx.fillStyle = furStyle.detailFill;
            targetCtx.fillRect(bodyLeft + 4, bodyTop + 1, 2.2, bodyH - 3);
            targetCtx.fillRect(bodyLeft + 9, bodyTop + 1, 2.2, bodyH - 3);
            targetCtx.fillRect(bodyLeft + 14, bodyTop + 1, 2.2, bodyH - 3);
        } else if (furStyle.skinId === "galaxy" || furStyle.skinId === "shadow") {
            targetCtx.fillStyle = furStyle.accentFill;
            targetCtx.fillRect(bodyLeft + 4, bodyTop + 2, 2, 2);
            targetCtx.fillRect(bodyLeft + 13, bodyTop + 5, 2, 2);
            targetCtx.fillStyle = furStyle.detailFill;
            targetCtx.fillRect(bodyLeft + 9, bodyTop + 3, 2, 2);
        }
    }

    drawDogPawOnContext(targetCtx, backHipX - dir * 1, hipY, backNearAngle, 7, 4.6, furColor, "#f8fafc");
    drawDogPawOnContext(targetCtx, frontHipX - dir * 1, hipY, frontNearAngle, 7, 4.6, furColor, "#f8fafc");

    const collarX = dir === 1 ? bodyLeft + bodyW - 4 : bodyLeft + 4;
    targetCtx.strokeStyle = furStyle.mode === "skin" && furStyle.skinId === "shadow" ? "#facc15" : "#ef4444";
    targetCtx.lineWidth = 2.6;
    targetCtx.beginPath();
    targetCtx.moveTo(collarX, bodyTop + 1);
    targetCtx.lineTo(collarX, bodyTop + bodyH - 1);
    targetCtx.stroke();

    targetCtx.fillStyle = furColor;
    targetCtx.beginPath();
    targetCtx.arc(headX, headY, 7.5, 0, Math.PI * 2);
    targetCtx.fill();

    if (furStyle.mode === "skin") {
        if (furStyle.skinId === "husky") {
            targetCtx.fillStyle = furStyle.accentFill;
            targetCtx.beginPath();
            targetCtx.arc(headX + dir * 2, headY + 2, 4.2, 0, Math.PI * 2);
            targetCtx.fill();
        } else if (furStyle.skinId === "galaxy" || furStyle.skinId === "shadow") {
            targetCtx.fillStyle = furStyle.accentFill;
            targetCtx.beginPath();
            targetCtx.arc(headX - dir * 2, headY - 3.5, 1.4, 0, Math.PI * 2);
            targetCtx.fill();
        }
    }

    const snoutX = headX + dir * 6.5;
    const snoutY = headY + 2;
    targetCtx.fillStyle = furStyle.mode === "skin" && furStyle.skinId === "husky" ? "#f8fafc" : "#fef3c7";
    targetCtx.beginPath();
    targetCtx.ellipse(snoutX, snoutY, 4.8, 3.4, 0, 0, Math.PI * 2);
    targetCtx.fill();

    targetCtx.fillStyle = "#1e293b";
    targetCtx.beginPath();
    targetCtx.ellipse(headX + dir * 10.5, snoutY - 0.8, 2.1, 1.6, 0, 0, Math.PI * 2);
    targetCtx.fill();

    if (speedFactor > 0.1 || runner.hasGem) {
        targetCtx.fillStyle = "#fb7185";
        targetCtx.beginPath();
        targetCtx.roundRect(headX + dir * 7.5, snoutY + 2.2, 3.2, 3.6, 1.5);
        targetCtx.fill();
    }

    const eyeX = headX + dir * 2.2;
    const eyeY = headY - 1.5;
    targetCtx.fillStyle = furStyle.mode === "skin" && furStyle.skinId === "husky" ? "#38bdf8" : "#0f172a";
    targetCtx.beginPath();
    targetCtx.arc(eyeX, eyeY, 2.3, 0, Math.PI * 2);
    targetCtx.fill();
    targetCtx.fillStyle = "#ffffff";
    targetCtx.beginPath();
    targetCtx.arc(eyeX + dir * 0.7, eyeY - 0.7, 0.85, 0, Math.PI * 2);
    targetCtx.fill();

    const earAnchorX = headX - dir * 3.5;
    const earAnchorY = headY - 3;
    targetCtx.save();
    targetCtx.translate(earAnchorX, earAnchorY);
    targetCtx.rotate(earFlop);
    targetCtx.fillStyle = furStyle.mode === "skin" && furStyle.skinId === "husky" ? furStyle.detailFill : furColor;
    targetCtx.beginPath();
    targetCtx.ellipse(-dir * 2, 3.5, 3.2, 5.5, -dir * 0.25, 0, Math.PI * 2);
    targetCtx.fill();
    targetCtx.restore();

    targetCtx.restore();

    drawHatOnContext(targetCtx, runner.hat, headX, headY, dir);

    if (!showLabels) return;

    const hasStaminaBar = !currentMode.infiniteStamina && runner.stamina < runner.maxStamina;
    const topLabelOffset = hasStaminaBar ? 54 : 40;

    if (runner.hasGem) {
        drawBreadShapeOnContext(targetCtx, runner.x + 4, runner.y - topLabelOffset - 12 + headBobY * 0.5, 20, 12);
    }

    if (hasStaminaBar) {
        const barW = 32;
        const ratio = runner.stamina / runner.maxStamina;
        targetCtx.fillStyle = "#0f172a";
        targetCtx.fillRect(runner.x - 2, runner.y - 42, barW, 5);
        targetCtx.fillStyle = ratio > 0.3 ? "#06d6a0" : "#ef4444";
        targetCtx.fillRect(runner.x - 2, runner.y - 42, barW * ratio, 5);
    }

    const cx = runner.x + runner.width / 2;
    const equippedLabel = resolveEquippedTitle(runner.equippedTitle, runner.firsts);
    const titleY = runner.y - (hasStaminaBar ? 45 : 26);
    const nameY = titleY - 14;

    drawPlayerNameBadgeWithLevel(targetCtx, runner, cx, nameY, isGuide);

    targetCtx.textAlign = "center";
    targetCtx.font = "600 11px sans-serif";
    targetCtx.fillStyle = isMythicTitle(equippedLabel) ? "#fde68a" : "#cbd5e1";
    targetCtx.fillText(`«${equippedLabel}»`, cx, titleY);

    targetCtx.textAlign = "left";

    if (runner.bubbleTimer > 0 && runner.bubbleText && canvas) {
        targetCtx.font = "bold 12px sans-serif";
        const textWidth = targetCtx.measureText(runner.bubbleText).width;
        const boxW = Math.min(200, textWidth + 16);
        const boxH = 22;
        const boxX = Math.max(6, Math.min(canvas.width - boxW - 6, cx - boxW / 2));
        const boxY = nameY - 34;

        targetCtx.fillStyle = "rgba(15, 23, 42, 0.92)";
        targetCtx.fillRect(boxX, boxY, boxW, boxH);

        targetCtx.strokeStyle = "#4cc9f0";
        targetCtx.lineWidth = 1.5;
        targetCtx.strokeRect(boxX, boxY, boxW, boxH);

        targetCtx.fillStyle = "#f8fafc";
        targetCtx.textAlign = "center";
        targetCtx.fillText(runner.bubbleText, boxX + boxW / 2, boxY + 15);
        targetCtx.textAlign = "left";
    }
}

function drawDogRunner(runner) {
    const runnerIsGuide =
        currentMode.id === "guia" && runner.id && runner.id === currentGuideId;
    renderDogSpriteOnContext(ctx, runner, {
        showLabels: true,
        showGuideOutline: true,
        isGuide: runnerIsGuide
    });
}

function drawEditorPreviewOverlay() {
    if (!ctx || !editorActive || !editorDraft) return;

    ctx.save();
    ctx.strokeStyle = "rgba(148, 163, 184, 0.14)";
    ctx.lineWidth = 1;
    for (let gx = 0; gx <= canvas.width; gx += 40) {
        ctx.beginPath();
        ctx.moveTo(gx, 36);
        ctx.lineTo(gx, canvas.height);
        ctx.stroke();
    }

    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(editorDraft.spawn.x, editorDraft.spawn.y, 28, 28);
    ctx.fillStyle = "#7dd3fc";
    ctx.font = "bold 10px sans-serif";
    ctx.fillText("INICIO", editorDraft.spawn.x - 2, editorDraft.spawn.y - 4);

    if (isDraggingEditor && dragStartWorld && dragCurrentWorld && activeTool !== "erase") {
        const mat = MAP_MATERIALS[activeTool];
        if (mat && (mat.category === "solid" || mat.category === "hazard" || mat.category === "bounce")) {
            const rawW = Math.abs(dragCurrentWorld.x - dragStartWorld.x);
            const rawH = Math.abs(dragCurrentWorld.y - dragStartWorld.y);
            const w = rawW >= 18 ? rawW : mat.defaultW;
            const h = rawH >= 10 ? rawH : mat.defaultH;
            const x = rawW >= 18 ? Math.min(dragStartWorld.x, dragCurrentWorld.x) : dragCurrentWorld.x - w / 2;
            const y = rawH >= 10 ? Math.min(dragStartWorld.y, dragCurrentWorld.y) : dragCurrentWorld.y - h / 2;
            const angle = typeof editorRotationDeg === "number" ? editorRotationDeg : 0;

            ctx.globalAlpha = 0.65;
            if (mat.category === "solid") {
                drawMaterialBlock({ x, y, width: w, height: h, material: mat.id, angle });
            } else if (mat.category === "hazard") {
                drawHazardZone({ x, y, width: w, height: h, material: mat.id, angle });
            } else {
                drawSpringPad({ x, y, width: w, height: h, angle });
            }
        }
    }
    ctx.restore();
}

if (typeof window.drawDogThemedBackground !== "function") {
    window.drawDogThemedBackground = function fallbackDogBackground(targetCtx, targetCanvas) {
        if (!targetCtx || !targetCanvas) return;
        const grad = targetCtx.createLinearGradient(0, 0, 0, targetCanvas.height);
        grad.addColorStop(0, "#1d4ed8");
        grad.addColorStop(1, "#bae6fd");
        targetCtx.fillStyle = grad;
        targetCtx.fillRect(0, 0, targetCanvas.width, targetCanvas.height);
    };
}

function draw() {
    if (!ctx || !canvas) return;
    if (typeof fpsFrameCount === "number") {
        fpsFrameCount += 1;
    }

    if (typeof emitAccessoryParticles === "function") {
        emitAccessoryParticles(player);
        if (typeof remotePlayers !== "undefined" && remotePlayers instanceof Map) {
            for (const remote of remotePlayers.values()) {
                emitAccessoryParticles(remote);
            }
        }
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawDogThemedBackground(
        ctx,
        canvas,
        performance.now() / 1000,
        typeof currentMapIndex !== "undefined" ? currentMapIndex : 0
    );

    const activeSolids = editorActive && editorDraft ? editorDraft.solids : solids;
    const activeHazards = editorActive && editorDraft ? editorDraft.hazards : hazards;
    const activeSprings = editorActive && editorDraft ? editorDraft.springs : springs;
    const activeGoal = editorActive && editorDraft ? editorDraft.goal : goal;
    const activeGem = editorActive && editorDraft ? editorDraft.gem : gem;

    for (const block of activeSolids) {
        drawMaterialBlock(block);
    }

    for (const plat of movingPlatforms) {
        drawMaterialBlock(plat);
    }

    for (const plank of guidePlanks) {
        ctx.globalAlpha = Math.max(0.25, plank.life / plank.maxLife);
        ctx.fillStyle = "#0284c7";
        ctx.fillRect(plank.x, plank.y, plank.width, plank.height);
        ctx.fillStyle = "#7dd3fc";
        ctx.fillRect(plank.x + 3, plank.y + 3, plank.width - 6, 4);
    }
    ctx.globalAlpha = 1;

    for (const sp of activeSprings) {
        drawSpringPad(sp);
    }

    for (const h of activeHazards) {
        drawHazardZone(h);
    }

    drawDogHouseGoal(activeGoal, Boolean(player.hasGem));

    if (!player.hasGem) {
        drawBreadShape(activeGem.x, activeGem.y, activeGem.width, activeGem.height);
    }

    for (const p of particles) {
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
    ctx.globalAlpha = 1;

    for (const remote of remotePlayers.values()) {
        if (typeof shouldRenderRemotePlayer === "function" && !shouldRenderRemotePlayer(remote)) continue;
        const baseAlpha = typeof getRemotePlayerAlpha === "function" ? getRemotePlayerAlpha(remote) : 1;
        const alpha = remote.afkEliminated ? Math.min(baseAlpha, 0.35) : baseAlpha;
        ctx.save();
        ctx.globalAlpha = alpha;
        drawDogRunner(remote);
        ctx.restore();
    }

    ctx.save();
    if (player.afkEliminated) {
        ctx.globalAlpha = 0.4;
    }
    drawDogRunner(player);
    ctx.restore();

    drawEditorPreviewOverlay();

    const timeText =
        currentMode.roundLimit !== null
            ? `Restante: ${Math.max(0, currentMode.roundLimit - roundTime).toFixed(2)}s`
            : `Tiempo: ${roundTime.toFixed(2)}s`;

    ctx.fillStyle = "#a8dadc";
    ctx.font = "13px sans-serif";
    ctx.fillText(
        `${netStatus} [${currentRoom} • ${currentMode.label}]  |  ${timeText}  |  Caídas: ${roundDeaths}  —  ${statusMessage}  (R: reiniciar)`,
        14,
        24
    );

    if (typeof window.drawCanvasCommandsHud === "function") {
        window.drawCanvasCommandsHud(ctx, canvas);
    }
}