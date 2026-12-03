// --- Contador regresivo 5..4..3..2..1 con bloqueo de movimiento y soporte en pantalla completa ---
(function () {
    const COUNTDOWN_FROM_SEC = 5;

    let countdownRemaining = 0;
    let lastShownInt = null;
    let pulseTimer = 0;

    function isLoginModalVisible() {
        const authModal = document.getElementById("authModal");
        if (!authModal) return false;
        const style = window.getComputedStyle(authModal);
        return authModal.classList.contains("open") && style.display !== "none" && style.visibility !== "hidden";
    }

    function getCountdownHostContainer() {
        const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
        if (fsEl) return fsEl;

        if (typeof canvas !== "undefined" && canvas && canvas.parentElement) {
            return canvas.parentElement;
        }
        return document.body;
    }

    function mountCountdownIntoHost() {
        const overlay = document.getElementById("tfmRoundCountdownOverlay");
        if (!overlay) return;

        const host = getCountdownHostContainer();
        const isFullscreen = Boolean(document.fullscreenElement || document.webkitFullscreenElement);

        if (overlay.parentElement !== host) {
            host.appendChild(overlay);
        }

        if (host === document.body) {
            overlay.style.position = "fixed";
            overlay.style.zIndex = "2147483647";
        } else {
            const hostPos = window.getComputedStyle(host).position;
            if (!hostPos || hostPos === "static") {
                host.style.position = "relative";
            }
            overlay.style.position = isFullscreen ? "fixed" : "absolute";
            overlay.style.zIndex = "2147483647";
        }
    }

    function ensureCountdownUi() {
        if (!document.getElementById("tfmCountdownStyle")) {
            const style = document.createElement("style");
            style.id = "tfmCountdownStyle";
            style.textContent = `
              #tfmRoundCountdownOverlay {
                position: absolute;
                inset: 0;
                display: none;
                align-items: center;
                justify-content: center;
                pointer-events: none;
                z-index: 2147483647;
                font-family: system-ui, -apple-system, sans-serif;
              }
              #tfmRoundCountdownOverlay.is-active {
                display: flex;
              }
              #tfmRoundCountdownCard {
                display: flex;
                flex-direction: column;
                align-items: center;
                gap: 6px;
                padding: 16px 28px;
                border-radius: 18px;
                background: rgba(15, 23, 42, 0.88);
                border: 1px solid rgba(148, 163, 184, 0.4);
                box-shadow: 0 18px 42px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.14);
                backdrop-filter: blur(6px);
                transform: scale(1);
                transition: transform 140ms cubic-bezier(0.2, 1.35, 0.4, 1);
              }
              #tfmRoundCountdownCard.is-pop {
                transform: scale(1.12);
              }
              #tfmRoundCountdownTitle {
                font-size: 16px;
                font-weight: 800;
                letter-spacing: 0.4px;
                color: #f8fafc;
                text-shadow: 0 2px 10px rgba(0, 0, 0, 0.7);
              }
              #tfmRoundCountdownNumber {
                font-size: 56px;
                line-height: 1;
                font-weight: 900;
                font-variant-numeric: tabular-nums;
                color: #fbbf24;
                text-shadow: 0 0 24px rgba(251, 191, 36, 0.45), 0 4px 12px rgba(0, 0, 0, 0.75);
              }
              #tfmRoundCountdownSub {
                font-size: 12px;
                font-weight: 600;
                color: #93c5fd;
                letter-spacing: 0.3px;
              }
            `;
            document.head.appendChild(style);
        }

        if (!document.getElementById("tfmRoundCountdownOverlay")) {
            const overlay = document.createElement("div");
            overlay.id = "tfmRoundCountdownOverlay";
            overlay.innerHTML = `
              <div id="tfmRoundCountdownCard">
                <div id="tfmRoundCountdownTitle">La partida empieza en 5...</div>
                <div id="tfmRoundCountdownNumber">5</div>
                <div id="tfmRoundCountdownSub">¡Espera a que termine el marcador!</div>
              </div>
            `;
            document.body.appendChild(overlay);
        }

        mountCountdownIntoHost();
    }

    function freezePlayerDuringCountdown() {
        if (typeof player === "undefined" || !player) return;
        const spawnX =
            typeof activeSpawnPoint !== "undefined" && activeSpawnPoint && typeof activeSpawnPoint.x === "number"
                ? activeSpawnPoint.x
                : player.x;
        const spawnY =
            typeof activeSpawnPoint !== "undefined" && activeSpawnPoint && typeof activeSpawnPoint.y === "number"
                ? activeSpawnPoint.y
                : player.y;

        player.x = spawnX;
        player.y = spawnY;
        player.vx = 0;
        player.vy = 0;
        player.isClimbing = false;
        player.wallJumpLock = 0;
        player.jumpBufferTimer = 0;
        player.runSpeedFactor = 0;
        player.runCycle = 0;
        if (typeof jumpJustPressed !== "undefined") {
            jumpJustPressed = false;
        }
    }

    function updateCountdownVisual(currentInt) {
        ensureCountdownUi();
        const overlay = document.getElementById("tfmRoundCountdownOverlay");
        const card = document.getElementById("tfmRoundCountdownCard");
        const titleEl = document.getElementById("tfmRoundCountdownTitle");
        const numEl = document.getElementById("tfmRoundCountdownNumber");

        if (!overlay || !card || !titleEl || !numEl) return;

        if (isLoginModalVisible() || countdownRemaining <= 0) {
            overlay.classList.remove("is-active");
            return;
        }

        const dots = ".".repeat(Math.max(1, 6 - currentInt));
        titleEl.textContent = `La partida empieza en ${currentInt}${dots}`;
        numEl.textContent = String(currentInt);
        overlay.classList.add("is-active");

        if (currentInt !== lastShownInt) {
            lastShownInt = currentInt;
            card.classList.remove("is-pop");
            void card.offsetWidth;
            card.classList.add("is-pop");
            pulseTimer = 0.22;
        }
    }

    function startRoundCountdown(seconds = COUNTDOWN_FROM_SEC) {
        countdownRemaining = Math.max(1, Number(seconds) || COUNTDOWN_FROM_SEC);
        lastShownInt = null;
        if (typeof roundGraceTimer !== "undefined") {
            roundGraceTimer = Math.max(Number(roundGraceTimer) || 0, countdownRemaining);
        }
        freezePlayerDuringCountdown();
        const initialInt = Math.max(1, Math.ceil(countdownRemaining));
        updateCountdownVisual(initialInt);
    }

    function hookCountdownIntoGame() {
        if (typeof window.applyWorldData === "function" && !window.applyWorldData._tfmCountdownHooked) {
            const origApply = window.applyWorldData;
            window.applyWorldData = function tfmCountdownApplyWorldData(mapData, customMessage) {
                const res = origApply(mapData, customMessage);
                startRoundCountdown(COUNTDOWN_FROM_SEC);
                return res;
            };
            window.applyWorldData._tfmCountdownHooked = true;
        }

        if (typeof window.update === "function" && !window.update._tfmCountdownHooked) {
            const origUpdate = window.update;
            window.update = function tfmCountdownUpdate(dt) {
                const safeDt = Math.min(0.1, Math.max(0, Number(dt) || 0));
                mountCountdownIntoHost();

                if (countdownRemaining > 0) {
                    countdownRemaining = Math.max(0, countdownRemaining - safeDt);
                    if (typeof roundGraceTimer !== "undefined" && countdownRemaining > 0) {
                        roundGraceTimer = Math.max(Number(roundGraceTimer) || 0, countdownRemaining);
                    }

                    const displayInt = Math.max(1, Math.ceil(countdownRemaining));
                    updateCountdownVisual(displayInt);
                    freezePlayerDuringCountdown();

                    if (typeof roundTime !== "undefined") {
                        roundTime = 0;
                    }

                    if (countdownRemaining <= 0) {
                        const overlay = document.getElementById("tfmRoundCountdownOverlay");
                        if (overlay) overlay.classList.remove("is-active");
                        if (typeof appendSystemMessage === "function") {
                            appendSystemMessage("🚀 ¡La partida ha comenzado! ¡A por el First!");
                        }
                    }
                    return;
                }

                if (pulseTimer > 0) {
                    pulseTimer = Math.max(0, pulseTimer - safeDt);
                    if (pulseTimer <= 0) {
                        const card = document.getElementById("tfmRoundCountdownCard");
                        if (card) card.classList.remove("is-pop");
                    }
                }

                return origUpdate(dt);
            };
            window.update._tfmCountdownHooked = true;
        }
    }

    document.addEventListener("fullscreenchange", mountCountdownIntoHost);
    document.addEventListener("webkitfullscreenchange", mountCountdownIntoHost);

    window.startRoundCountdown = startRoundCountdown;
    ensureCountdownUi();
    hookCountdownIntoGame();
    setTimeout(hookCountdownIntoGame, 250);
})();