// --- Lista de llegada estilo TFM + First exclusivo del #1 + jugador quieto en casita + fin al llegar todos o máx 63s ---
(function () {
    const MAX_ROUND_DURATION_SEC = 63; // 1 minuto y 3 segundos máximo por partida
    let arrivalsThisRound = [];
    const arrivedIdsSet = new Set();
    let roundFinishedByCondition = false;
    let firstClaimedThisRound = false;
    let firstWinnerIdThisRound = null;
    const firstRewardedIdsSet = new Set();
    let lastKnownRoundRef = typeof roundTime !== "undefined" ? roundTime : 0;

    let localPlayerFinishedRound = false;
    let lockedGoalSpot = null;

    function isLoginModalVisible() {
        const authModal = document.getElementById("authModal");
        if (!authModal) return false;
        const style = window.getComputedStyle(authModal);
        return authModal.classList.contains("open") && style.display !== "none" && style.visibility !== "hidden";
    }

    function getGoalAnchorCoords() {
        if (typeof goal === "undefined" || !goal) {
            return {
                x: typeof player !== "undefined" ? player.x : 706,
                y: typeof player !== "undefined" ? player.y : 326
            };
        }
        const pw = typeof player !== "undefined" && player.width ? player.width : 28;
        const ph = typeof player !== "undefined" && player.height ? player.height : 28;
        const ax = Math.round(goal.x + (goal.width - pw) / 2);
        const ay = Math.round(goal.y + goal.height - ph);
        return { x: ax, y: ay };
    }

    function freezeLocalPlayerInGoal() {
        if (typeof player === "undefined" || !player) return;
        if (!lockedGoalSpot) {
            lockedGoalSpot = getGoalAnchorCoords();
        }
        localPlayerFinishedRound = true;
        player.x = lockedGoalSpot.x;
        player.y = lockedGoalSpot.y;
        player.vx = 0;
        player.vy = 0;
        player.onGround = true;
        player.isClimbing = false;
        player.wallJumpLock = 0;
        player.wallJumpCooldown = 0;
        player.runSpeedFactor = 0;
        player.runCycle = 0;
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
                max-height: 250px;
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
                <span>🏠 Llegadas</span>
                <span id="tfmRoundClockBadge" class="tfm-timer-pill">0.0s / 63s</span>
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

    function getActiveRoomParticipantIds() {
        const ids = new Set();
        const myId = typeof mySocketId !== "undefined" && mySocketId ? String(mySocketId) : "local_player";
        ids.add(myId);

        if (typeof remotePlayers !== "undefined" && remotePlayers && typeof remotePlayers.forEach === "function") {
            remotePlayers.forEach((remote, key) => {
                const rid = remote && remote.id ? String(remote.id) : String(key);
                if (rid) ids.add(rid);
            });
        }
        return ids;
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
        const participants = getActiveRoomParticipantIds();

        if (clockEl) {
            clockEl.textContent = `${formatElapsedBadge(curTime)} / 1m 03s (${arrivedIdsSet.size}/${participants.size})`;
        }

        if (!listEl) return;
        listEl.innerHTML = "";

        if (!arrivalsThisRound.length) {
            listEl.innerHTML = '<div class="tfm-empty">Aún no entra nadie a la casita...</div>';
            return;
        }

        arrivalsThisRound.forEach((entry, idx) => {
            const row = document.createElement("div");
            row.className = `tfm-arrival-row${entry.isFirst ? " is-first" : ""}`;

            const pos = idx + 1;
            const medal = entry.isFirst ? "🥇 FIRST" : pos === 2 ? "🥈 #2" : pos === 3 ? "🥉 #3" : `#${pos}`;

            const leftSpan = document.createElement("span");
            leftSpan.style.cssText = "overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:148px;";
            leftSpan.textContent = `${medal} ${entry.name}`;

            const rightSpan = document.createElement("span");
            rightSpan.style.cssText = "color:#cbd5e1;font-weight:700;";
            rightSpan.textContent = `+${Number(entry.elapsed || 0).toFixed(2)}s`;

            row.appendChild(leftSpan);
            row.appendChild(rightSpan);
            listEl.appendChild(row);
        });
    }

    function resetRoundArrivals(newRoundTime = 0) {
        arrivalsThisRound = [];
        arrivedIdsSet.clear();
        roundFinishedByCondition = false;
        firstClaimedThisRound = false;
        firstWinnerIdThisRound = null;
        firstRewardedIdsSet.clear();
        localPlayerFinishedRound = false;
        lockedGoalSpot = null;
        lastKnownRoundRef = Number(newRoundTime) || 0;
        if (typeof claimedThisRound !== "undefined") {
            claimedThisRound = false;
        }
        renderArrivalBoard();
    }

    function grantFirstIfEligible(winnerId, winnerName) {
        const wid = String(winnerId || "local_player");
        if (!firstClaimedThisRound || firstWinnerIdThisRound !== wid) {
            return false;
        }
        if (firstRewardedIdsSet.has(wid)) {
            return false;
        }
        firstRewardedIdsSet.add(wid);

        const myId = typeof mySocketId !== "undefined" && mySocketId ? String(mySocketId) : "local_player";
        if (wid === myId) {
            if (typeof loggedInAccount !== "undefined" && loggedInAccount && typeof profile !== "undefined") {
                profile.firsts = (Number(profile.firsts) || 0) + 1;
                if (typeof saveProfile === "function") saveProfile();
            }
            if (typeof sendPlayerState === "function") sendPlayerState();
            if (typeof socket !== "undefined" && socket && socket.readyState === WebSocket.OPEN) {
                socket.send(JSON.stringify({ type: "claim_first" }));
            }
        } else if (typeof remotePlayers !== "undefined" && remotePlayers && typeof remotePlayers.forEach === "function") {
            remotePlayers.forEach((rem) => {
                if (rem && String(rem.id) === wid) {
                    rem.firsts = (Number(rem.firsts) || 0) + 1;
                }
            });
            if (typeof renderRoster === "function") renderRoster();
        }

        if (winnerName && typeof renderArrivalBoard === "function") {
            renderArrivalBoard();
        }
        return true;
    }

    function recordArrival(participantId, participantName, elapsedSec) {
        const pid = String(participantId || "local_player");
        if (arrivedIdsSet.has(pid)) {
            return { added: false, isFirst: false, position: 0 };
        }

        arrivedIdsSet.add(pid);
        // Solo el primer jugador que entra en toda la ronda puede obtener el First
        const isFirst = !firstClaimedThisRound && arrivalsThisRound.length === 0;
        if (isFirst) {
            firstClaimedThisRound = true;
            firstWinnerIdThisRound = pid;
        }

        const cleanElapsed = Math.max(0, Number(elapsedSec) || 0);
        arrivalsThisRound.push({
            id: pid,
            name: participantName || "Perrito",
            elapsed: cleanElapsed,
            isFirst
        });

        renderArrivalBoard();
        return { added: true, isFirst, position: arrivalsThisRound.length };
    }

    function finishCurrentRound(endReason) {
        if (roundFinishedByCondition) return;
        roundFinishedByCondition = true;

        if (typeof appendSystemMessage === "function") {
            appendSystemMessage(endReason);
        }

        if (typeof currentMapIndex !== "undefined" && typeof loadMap === "function") {
            loadMap(currentMapIndex + 1, endReason);
        }
    }

    function checkRoundCompletionConditions() {
        if (isLoginModalVisible()) return;
        if (roundFinishedByCondition) return;
        if (typeof editorActive !== "undefined" && editorActive) return;

        const curTime = typeof roundTime !== "undefined" ? roundTime : 0;
        if (curTime < lastKnownRoundRef - 0.5) {
            resetRoundArrivals(curTime);
        }
        lastKnownRoundRef = curTime;

        const participants = getActiveRoomParticipantIds();
        const allArrived = participants.size > 0 && arrivedIdsSet.size >= participants.size;
        const maxTimeReached = curTime >= MAX_ROUND_DURATION_SEC;

        if (allArrived) {
            finishCurrentRound("🏁 ¡Todos los jugadores llegaron a la casita! Siguiente mapa.");
        } else if (maxTimeReached) {
            finishCurrentRound("⏱️ Tiempo máximo de 1m 03s alcanzado (fin por ausentes/retrasos). Siguiente mapa.");
        }
    }

    function patchRoundFlow() {
        // 1. Limpiar lista y liberar jugador al cargar o aplicar un mapa nuevo
        if (typeof window.applyWorldData === "function" && !window.applyWorldData._tfmRoundHooked) {
            const origApply = window.applyWorldData;
            window.applyWorldData = function tfmApplyWorldData(mapData, customMessage) {
                const res = origApply(mapData, customMessage);
                resetRoundArrivals(typeof roundTime !== "undefined" ? roundTime : 0);
                return res;
            };
            window.applyWorldData._tfmRoundHooked = true;
        }

        // 2. Mantener quieto en la casita al jugador que ya terminó y registrar su llegada
        if (typeof window.update === "function" && !window.update._tfmRoundHooked) {
            const origUpdate = window.update;
            window.update = function tfmUpdate(dt) {
                if (isLoginModalVisible()) {
                    renderArrivalBoard();
                    return;
                }

                const hadGemBefore = typeof player !== "undefined" ? Boolean(player.hasGem) : false;
                const myId = typeof mySocketId !== "undefined" && mySocketId ? String(mySocketId) : "local_player";
                const alreadyArrivedBefore = arrivedIdsSet.has(myId) || localPlayerFinishedRound;

                // Si ya llegó a la casita, guardar posición y congelar controles durante stepRunner
                let savedKeys = null;
                if (localPlayerFinishedRound && typeof player !== "undefined" && typeof keys !== "undefined") {
                    freezeLocalPlayerInGoal();
                    savedKeys = {
                        left: keys.left,
                        right: keys.right,
                        up: keys.up,
                        spaceJump: keys.spaceJump
                    };
                    keys.left = false;
                    keys.right = false;
                    keys.up = false;
                    keys.spaceJump = false;
                }

                // Bloquear siempre el claim_first automático de update original; lo controla exclusivamente el #1 aquí
                const prevClaimedThisRound = typeof claimedThisRound !== "undefined" ? claimedThisRound : false;
                if (typeof claimedThisRound !== "undefined") {
                    claimedThisRound = true;
                }

                let origRoundLimit = null;
                let restoredLimit = false;
                if (typeof currentMode !== "undefined" && currentMode && currentMode.roundLimit !== null) {
                    origRoundLimit = currentMode.roundLimit;
                    if (origRoundLimit < MAX_ROUND_DURATION_SEC) {
                        currentMode.roundLimit = MAX_ROUND_DURATION_SEC;
                        restoredLimit = true;
                    }
                }

                try {
                    origUpdate(dt);
                } finally {
                    if (savedKeys && typeof keys !== "undefined") {
                        keys.left = savedKeys.left;
                        keys.right = savedKeys.right;
                        keys.up = savedKeys.up;
                        keys.spaceJump = savedKeys.spaceJump;
                    }
                    if (restoredLimit && typeof currentMode !== "undefined" && currentMode) {
                        currentMode.roundLimit = origRoundLimit;
                    }
                    if (typeof claimedThisRound !== "undefined") {
                        claimedThisRound = localPlayerFinishedRound || firstClaimedThisRound ? true : prevClaimedThisRound;
                    }
                }

                if (localPlayerFinishedRound) {
                    freezeLocalPlayerInGoal();
                } else if (typeof player !== "undefined" && typeof goal !== "undefined" && typeof overlaps === "function") {
                    const reachedGoal = (hadGemBefore || player.hasGem) && overlaps(player, goal);
                    if (reachedGoal && !alreadyArrivedBefore) {
                        freezeLocalPlayerInGoal();

                        const myName = (typeof profile !== "undefined" && profile.username) || player.name || "Perrito";
                        const curSec = Number((typeof roundTime !== "undefined" ? roundTime : 0).toFixed(2));
                        const outcome = recordArrival(myId, myName, curSec);

                        if (outcome.added) {
                            if (outcome.isFirst) {
                                grantFirstIfEligible(myId, myName);
                                if (typeof appendSystemMessage === "function") {
                                    appendSystemMessage(`🥇 ¡${myName} ganó el FIRST en ${curSec.toFixed(2)}s! Quedas en la casita hasta que termine la ronda.`);
                                }
                            } else if (typeof appendSystemMessage === "function") {
                                appendSystemMessage(`🏠 ${myName} llegó en puesto #${outcome.position} (${curSec.toFixed(2)}s) y queda en la casita.`);
                            }
                        }
                    }
                }

                renderArrivalBoard();
                checkRoundCompletionConditions();
            };
            window.update._tfmRoundHooked = true;
        }

        // 3. Registrar llegadas de jugadores remotos y anclar en casita a los que ya llegaron
        if (typeof window.upsertRemotePlayer === "function" && !window.upsertRemotePlayer._tfmRoundHooked) {
            const origUpsert = window.upsertRemotePlayer;
            window.upsertRemotePlayer = function tfmUpsertRemote(p) {
                const res = origUpsert(p);
                if (p && p.id && typeof goal !== "undefined") {
                    const rid = String(p.id);
                    const px = Number(p.x);
                    const py = Number(p.y);
                    const inGoalBox =
                        Number.isFinite(px) &&
                        Number.isFinite(py) &&
                        px + 28 > goal.x - 8 &&
                        px < goal.x + goal.width + 8 &&
                        py + 28 > goal.y - 8 &&
                        py < goal.y + goal.height + 8;

                    if (inGoalBox && !arrivedIdsSet.has(rid)) {
                        const rName = p.name || "Perrito";
                        const curSec = Number((typeof roundTime !== "undefined" ? roundTime : 0).toFixed(2));
                        const outcome = recordArrival(rid, rName, curSec);
                        if (outcome.added) {
                            if (outcome.isFirst) {
                                grantFirstIfEligible(rid, rName);
                            }
                            if (typeof appendSystemMessage === "function") {
                                appendSystemMessage(
                                    outcome.isFirst
                                        ? `🥇 ¡${rName} ganó el FIRST en ${curSec.toFixed(2)}s!`
                                        : `🏠 ${rName} llegó en puesto #${outcome.position} (${curSec.toFixed(2)}s).`
                                );
                            }
                        }
                        checkRoundCompletionConditions();
                    }

                    if (arrivedIdsSet.has(rid) && typeof remotePlayers !== "undefined" && remotePlayers.has(p.id)) {
                        const remObj = remotePlayers.get(p.id);
                        const anchor = getGoalAnchorCoords();
                        if (remObj) {
                            remObj.x = anchor.x;
                            remObj.y = anchor.y;
                            remObj.targetX = anchor.x;
                            remObj.targetY = anchor.y;
                            remObj.vx = 0;
                            remObj.vy = 0;
                            remObj.onGround = true;
                            remObj.runSpeedFactor = 0;
                            remObj.runCycle = 0;
                        }
                    }
                }
                return res;
            };
            window.upsertRemotePlayer._tfmRoundHooked = true;
        }

        // 4. Interceptar round_won para que solo el primer jugador reciba First y no corte la ronda antes de tiempo
        if (typeof socket !== "undefined" && socket && !socket._tfmRoundHooked) {
            const origOnMessage = socket.onmessage;
            if (typeof origOnMessage === "function") {
                socket.onmessage = function tfmSocketOnMessage(event) {
                    let parsed = null;
                    try {
                        parsed = JSON.parse(event.data);
                    } catch (_) { }

                    if (parsed && parsed.type === "round_won") {
                        const wId = String(parsed.winnerId || `winner_${parsed.winnerName || "player"}`);
                        const wName = parsed.winnerName || "Perrito";
                        const wTime = typeof parsed.winTime === "number" ? parsed.winTime : (typeof roundTime !== "undefined" ? roundTime : 0);

                        // Si ya hay un First en esta ronda y este evento no es de ese mismo ganador, ignorar el First
                        if (firstClaimedThisRound && firstWinnerIdThisRound !== wId) {
                            return;
                        }

                        const rec = recordArrival(wId, wName, wTime);
                        if (rec.isFirst || firstWinnerIdThisRound === wId) {
                            grantFirstIfEligible(wId, wName);
                        }

                        if (!roundFinishedByCondition && (typeof roundTime === "undefined" || roundTime < MAX_ROUND_DURATION_SEC)) {
                            const participants = getActiveRoomParticipantIds();
                            if (arrivedIdsSet.size < participants.size) {
                                const clonedEvent = new MessageEvent("message", {
                                    data: JSON.stringify({ ...parsed, type: "round_first_recorded_only" })
                                });
                                return origOnMessage.call(this, clonedEvent);
                            }
                        }
                    }

                    return origOnMessage.call(this, event);
                };
                socket._tfmRoundHooked = true;
            }
        }
    }

    ensureArrivalBoardUi();
    patchRoundFlow();
    renderArrivalBoard();
})();