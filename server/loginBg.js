// --- Fondo animado de inicio de sesión con los perritos idénticos a los del juego ---
(function setupLoginBackground() {
    if (!authModal) return;

    if (!document.getElementById("tfdLoginStyle")) {
        const style = document.createElement("style");
        style.id = "tfdLoginStyle";
        style.textContent = `
          #authModal.open {
            background: rgba(8, 12, 20, 0.78) !important;
          }
          #tfdLoginCanvas {
            position: fixed;
            inset: 0;
            width: 100vw;
            height: 100vh;
            z-index: 0;
            pointer-events: none;
            display: none;
          }
          #authModal.open #tfdLoginCanvas {
            display: block;
          }
          #authModal .modal-card,
          #authModal .auth-card,
          #authModal > div {
            position: relative;
            z-index: 1;
          }
        `;
        document.head.appendChild(style);
    }

    let bgCanvas = document.getElementById("tfdLoginCanvas");
    if (!bgCanvas) {
        bgCanvas = document.createElement("canvas");
        bgCanvas.id = "tfdLoginCanvas";
        authModal.prepend(bgCanvas);
    }

    const bgCtx = bgCanvas.getContext("2d");
    if (!bgCtx) return;

    let width = 0;
    let height = 0;

    function resize() {
        width = bgCanvas.width = window.innerWidth;
        height = bgCanvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    const floorH = 64;
    const palette = ["#b46535", "#4cc9f0", "#facc15", "#06d6a0", "#f472b6", "#a78bfa", "#fb923c"];
    const hats = ["none", "crown", "cap", "antenna", "visor", "halo"];

    const dogs = Array.from({ length: 5 }, (_, i) => {
        const dir = i % 2 === 0 ? 1 : -1;
        return {
            x: (width * (i + 1)) / 6,
            y: 0,
            vx: dir * (78 + i * 14),
            vy: 0,
            width: 28,
            height: 28,
            facing: dir,
            color: palette[i % palette.length],
            hat: hats[i % hats.length],
            equippedAccessory: "none",
            onGround: true,
            isClimbing: false,
            hasGem: false,
            runCycle: i * 1.4,
            runSpeedFactor: 1,
            idleCycle: i * 0.9,
            jumpTimer: 1.1 + i * 0.65
        };
    });

    const breads = Array.from({ length: 6 }, (_, i) => ({
        x: ((i + 1) / 7) * 1200,
        baseY: 140 + (i % 3) * 85,
        phase: i * 1.1,
        w: 28,
        h: 20
    }));

    function drawMiniDogHouse(x, groundY) {
        const w = 44;
        const h = 54;
        const roofH = 22;
        const bodyTop = groundY - h + roofH - 4;
        const bodyH = h - roofH + 4;

        bgCtx.save();
        bgCtx.fillStyle = "#15803d";
        bgCtx.fillRect(x - 3, groundY - 4, w + 6, 5);

        bgCtx.fillStyle = "#92400e";
        bgCtx.fillRect(x + 3, bodyTop, w - 6, bodyH - 3);

        bgCtx.fillStyle = "#1e1b18";
        bgCtx.beginPath();
        bgCtx.arc(x + w / 2, groundY - 17, 8, Math.PI, 0);
        bgCtx.lineTo(x + w / 2 + 8, groundY - 3);
        bgCtx.lineTo(x + w / 2 - 8, groundY - 3);
        bgCtx.closePath();
        bgCtx.fill();

        bgCtx.fillStyle = "#b91c1c";
        bgCtx.beginPath();
        bgCtx.moveTo(x - 4, bodyTop + 2);
        bgCtx.lineTo(x + w / 2, groundY - h);
        bgCtx.lineTo(x + w + 4, bodyTop + 2);
        bgCtx.closePath();
        bgCtx.fill();
        bgCtx.restore();
    }

    let prev = performance.now();
    function loop(now = performance.now()) {
        const dt = Math.min(0.05, Math.max(0, (now - prev) / 1000));
        prev = now;

        if (authModal.classList.contains("open")) {
            const groundY = height - floorH;

            const grad = bgCtx.createLinearGradient(0, 0, 0, groundY);
            grad.addColorStop(0, "#0b132b");
            grad.addColorStop(1, "#1c2541");
            bgCtx.fillStyle = grad;
            bgCtx.fillRect(0, 0, width, groundY);

            bgCtx.fillStyle = "#14532d";
            bgCtx.fillRect(0, groundY - 6, width, 6);
            bgCtx.fillStyle = "#6b4423";
            bgCtx.fillRect(0, groundY, width, floorH);

            drawMiniDogHouse(Math.max(40, width - 110), groundY);

            for (const b of breads) {
                const bx = (b.x % Math.max(240, width - 80)) + 20;
                const by = b.baseY + Math.sin(now * 0.0025 + b.phase) * 10;
                drawBreadShapeOnContext(bgCtx, bx, by, b.w, b.h);
            }

            for (const d of dogs) {
                d.idleCycle += dt * 4.5;
                d.jumpTimer -= dt;

                if (d.onGround && d.jumpTimer <= 0) {
                    d.vy = -440;
                    d.onGround = false;
                    d.jumpTimer = 1.4 + Math.random() * 1.4;
                }

                d.x += d.vx * dt;
                if (d.x < 18) {
                    d.x = 18;
                    d.vx = Math.abs(d.vx);
                    d.facing = 1;
                } else if (d.x > width - 48) {
                    d.x = Math.max(24, width - 48);
                    d.vx = -Math.abs(d.vx);
                    d.facing = -1;
                }

                if (!d.onGround) {
                    d.vy += 1250 * dt;
                    d.y += d.vy * dt;
                    if (d.y >= groundY - d.height) {
                        d.y = groundY - d.height;
                        d.vy = 0;
                        d.onGround = true;
                    }
                } else {
                    d.y = groundY - d.height;
                }

                d.runSpeedFactor = d.onGround ? 1.05 : 0.85;
                d.runCycle += dt * 16.5 * d.runSpeedFactor;

                renderDogSpriteOnContext(bgCtx, d, {
                    showLabels: false,
                    showGuideOutline: false,
                    isGuide: false
                });
            }
        }

        requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);
})();

let lastTime = performance.now();

function frame(now = performance.now()) {
    const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
    lastTime = now;
    if (typeof update === "function") update(dt);
    if (typeof draw === "function") draw();
    requestAnimationFrame(frame);
}

requestAnimationFrame(frame);