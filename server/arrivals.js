// --- Panel HUD de llegadas sincronizado con la ronda del servidor ---
(function () {
    let recentWinners = [];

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
                width: 248px;
                max-height: 220px;
                overflow-y: auto;
                background: rgba(15, 23, 42, 0.88);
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
                background: rgba(30, 41, 59, 0.78);
                border: 1px solid rgba(71, 85, 105, 0.45);
                font-variant-numeric: tabular-nums;
              }
              #tfmArrivalBoard .tfm-arrival-row.is-first {
                background: rgba(245, 158, 11, 0.2);
                border-color: rgba(251, 191, 36, 0.7);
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
                <span>🏠 Últimos Firsts</span>
                <span id="tfmRoundClockBadge" class="tfm-timer-pill">0.0s</span>
              </div>
              <div id="tfmArrivalList" class="tfm-arrival-list">
                <div class="tfm-empty">Aún no hay ganadores en la sala...</div>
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
            const limitLabel =
                typeof currentMode !== "undefined" && currentMode && currentMode.roundLimit
                    ? ` / ${currentMode.roundLimit}s`
                    : "";
            clockEl.textContent = `${formatElapsedBadge(curTime)}${limitLabel}`;
        }

        if (!listEl) return;
        listEl.innerHTML = "";

        if (!recentWinners.length) {
            listEl.innerHTML = '<div class="tfm-empty">Aún no hay ganadores en la sala...</div>';
            return;
        }

        recentWinners.forEach((entry, idx) => {
            const row = document.createElement("div");
            row.className = `tfm-arrival-row${idx === 0 ? " is-first" : ""}`;

            const leftSpan = document.createElement("span");
            leftSpan.style.cssText = "overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:148px;";
            leftSpan.textContent = `🥇 ${entry.name}`;

            const rightSpan = document.createElement("span");
            rightSpan.style.cssText = "color:#cbd5e1;font-weight:700;";
            rightSpan.textContent = `${Number(entry.elapsed || 0).toFixed(2)}s`;

            row.appendChild(leftSpan);
            row.appendChild(rightSpan);
            listEl.appendChild(row);
        });
    }

    window.recordTfmArrival = function recordTfmArrival(participantId, participantName, elapsedSec) {
        const cleanElapsed = Math.max(0.01, Number(elapsedSec) || 0);
        recentWinners.unshift({
            id: String(participantId || "player"),
            name: participantName || "Perrito",
            elapsed: cleanElapsed
        });
        if (recentWinners.length > 5) {
            recentWinners.length = 5;
        }
        renderArrivalBoard();
    };

    ensureArrivalBoardUi();
    renderArrivalBoard();
    setInterval(renderArrivalBoard, 200);
})();