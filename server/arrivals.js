// --- Ranking de llegada de la ronda actual (estilo Transformice) ---
(function () {
    let currentRoundArrivals = [];

    function isLoginModalVisible() {
        const authModal = document.getElementById("authModal");
        if (!authModal) return false;
        const style = window.getComputedStyle(authModal);
        return authModal.classList.contains("open") && style.display !== "none" && style.visibility !== "hidden";
    }

    function ensureArrivalBoardUi() {
        if (!document.getElementById("tfmArrivalStyle")) {
            const style = document.createElement("style");
            style.id = "tfmArrivalStyle";
            style.textContent = `
              #tfmArrivalBoard {
                position: fixed;
                top: 52px;
                right: 16px;
                width: 256px;
                max-height: 240px;
                overflow-y: auto;
                background: rgba(15, 23, 42, 0.9);
                border: 1px solid #334155;
                border-left: 4px solid #f59e0b;
                border-radius: 10px;
                padding: 10px 12px;
                color: #f8fafc;
                font-family: system-ui, -apple-system, sans-serif;
                font-size: 12px;
                z-index: 9995;
                box-shadow: 0 12px 28px rgba(0, 0, 0, 0.45);
                pointer-events: none;
              }
              #tfmArrivalBoard .tfm-board-head {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 6px;
                margin-bottom: 8px;
                padding-bottom: 6px;
                border-bottom: 1px solid rgba(148, 163, 184, 0.22);
                font-weight: 800;
                font-size: 12px;
              }
              #tfmArrivalBoard .tfm-timer-pill {
                background: rgba(56, 189, 248, 0.16);
                color: #7dd3fc;
                border: 1px solid rgba(56, 189, 248, 0.4);
                border-radius: 999px;
                padding: 1px 7px;
                font-variant-numeric: tabular-nums;
                font-size: 11px;
              }
              #tfmArrivalBoard .tfm-arrival-list {
                display: flex;
                flex-direction: column;
                gap: 4px;
              }
              #tfmArrivalBoard .tfm-arrival-row {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 6px;
                padding: 4px 7px;
                border-radius: 6px;
                background: rgba(30, 41, 59, 0.8);
                border: 1px solid rgba(71, 85, 105, 0.45);
                font-variant-numeric: tabular-nums;
              }
              #tfmArrivalBoard .tfm-arrival-row.is-first {
                background: rgba(245, 158, 11, 0.22);
                border-color: rgba(251, 191, 36, 0.75);
              }
              #tfmArrivalBoard .tfm-empty {
                color: #94a3b8;
                font-size: 11px;
                padding: 4px 0;
              }
              body.is-game-fullscreen #tfmArrivalBoard {
                top: 14px;
                right: 14px;
              }
            `;
            document.head.appendChild(style);
        }

        if (!document.getElementById("tfmArrivalBoard")) {
            const board = document.createElement("div");
            board.id = "tfmArrivalBoard";
            board.style.display = isLoginModalVisible() ? "none" : "";
            board.innerHTML = `
              <div class="tfm-board-head">
                <span>🏠 Llegadas</span>
                <span id="tfmRoundClockBadge" class="tfm-timer-pill">0.0s / 60s</span>
              </div>
              <div id="tfmArrivalList" class="tfm-arrival-list">
                <div class="tfm-empty">Aún no entra nadie a la casita...</div>
              </div>
            `;
            document.body.appendChild(board);
        }
    }

    function formatElapsedBadge(sec) {
        const safe = Math.max(0, Number(sec) || 0);
        const mins = Math.floor(safe / 60);
        const rem = (safe % 60).toFixed(1).padStart(4, "0");
        return mins > 0 ? `${mins}m ${rem}s` : `${rem}s`;
    }

    function renderArrivalBoard() {
        ensureArrivalBoardUi();
        const board = document.getElementById("tfmArrivalBoard");
        if (board) {
            if (isLoginModalVisible()) {
                board.style.display = "none";
                return;
            }
            board.style.display = "";
        }

        const listEl = document.getElementById("tfmArrivalList");
        const clockEl = document.getElementById("tfmRoundClockBadge");
        const curTime = typeof roundTime !== "undefined" ? roundTime : 0;

        if (clockEl) {
            const limitSec =
                typeof currentMode !== "undefined" && currentMode && typeof currentMode.roundLimit === "number" && currentMode.roundLimit > 0
                    ? currentMode.roundLimit
                    : 60;
            clockEl.textContent = `${formatElapsedBadge(curTime)} / ${limitSec}s`;
        }

        if (!listEl) return;
        listEl.innerHTML = "";

        if (!currentRoundArrivals.length) {
            listEl.innerHTML = '<div class="tfm-empty">Aún no entra nadie a la casita...</div>';
            return;
        }

        currentRoundArrivals.forEach((entry, idx) => {
            const row = document.createElement("div");
            row.className = `tfm-arrival-row${entry.isFirst || idx === 0 ? " is-first" : ""}`;

            const pos = idx + 1;
            const badge = entry.isFirst || pos === 1 ? "🥇 FIRST" : pos === 2 ? "🥈 #2" : pos === 3 ? "🥉 #3" : `#${pos}`;

            const leftSpan = document.createElement("span");
            leftSpan.style.cssText = "overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:154px;";
            leftSpan.textContent = `${badge} ${entry.name}`;

            const rightSpan = document.createElement("span");
            rightSpan.style.cssText = "color:#cbd5e1;font-weight:700;";
            rightSpan.textContent = `+${Number(entry.elapsed || 0).toFixed(2)}s`;

            row.appendChild(leftSpan);
            row.appendChild(rightSpan);
            listEl.appendChild(row);
        });
    }

    window.setTfmArrivals = function setTfmArrivals(arrivalsList) {
        currentRoundArrivals = Array.isArray(arrivalsList) ? arrivalsList.slice() : [];
        renderArrivalBoard();
    };

    ensureArrivalBoardUi();
    renderArrivalBoard();
    setInterval(renderArrivalBoard, 200);
})();