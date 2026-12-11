function sendPlayerState() {
    if (!socket || socket.readyState !== WebSocket.OPEN) return;
    socket.send(
        JSON.stringify({
            type: "state",
            room: currentRoom,
            name: player.name,
            color: player.color,
            hat: player.hat,
            equippedAccessory: profile.equippedAccessory || "none",
            equippedTitle: profile.equippedTitle,
            clanId: profile.clanId || null,
            clanTag: profile.clanTag || "",
            facing: player.facing,
            x: player.x,
            y: player.y,
            vx: player.vx,
            vy: player.vy,
            onGround: player.onGround,
            isClimbing: player.isClimbing,
            afkEliminated: Boolean(typeof afkEliminatedThisRound !== "undefined" ? afkEliminatedThisRound : player.afkEliminated),
            hasGem: player.hasGem,
            stamina: player.stamina,
            maxStamina: player.maxStamina,
            firsts: loggedInAccount ? profile.firsts : 0,
            rounds: loggedInAccount ? profile.rounds : 0,
            bestTime: loggedInAccount ? profile.bestTime : null
        })
    );
}

function syncApprovedMapsFromMessage(msg) {
    if (Array.isArray(msg.approvedCustomMaps)) {
        approvedCustomMaps = msg.approvedCustomMaps;
        if (typeof saveCustomMapsCache === "function") saveCustomMapsCache();
        if (typeof refreshApprovedMapSelector === "function") refreshApprovedMapSelector();
    }
}

function resetLocalRoundFlags() {
    player.hasGem = false;
    player.afkEliminated = false;
    claimedThisRound = false;
    breadCollectedThisRound = false;
    if (typeof arrivedThisRound !== "undefined") {
        arrivedThisRound = false;
    }
    if (typeof afkIdleTimer !== "undefined") {
        afkIdleTimer = 0;
    }
    if (typeof afkEliminatedThisRound !== "undefined") {
        afkEliminatedThisRound = false;
    }
    if (typeof lastAfkX !== "undefined") {
        lastAfkX = player.x;
    }
    if (typeof lastAfkY !== "undefined") {
        lastAfkY = player.y;
    }
    for (const remote of remotePlayers.values()) {
        remote.hasGem = false;
        remote.isClimbing = false;
        remote.afkEliminated = false;
        remote.vx = 0;
        remote.vy = 0;
    }
}

try {
    const isLocalHost =
        window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1";
    const wsUrl = isLocalHost
        ? `ws://${window.location.host}`
        : "wss://juego-plataformas.onrender.com";
    socket = new WebSocket(wsUrl);

    socket.onopen = () => {
        netStatus = "Multijugador conectado";
        sendPlayerState();
    };

    socket.onclose = () => {
        netStatus = "Modo local / Sin conexión";
    };

    socket.onerror = () => {
        netStatus = "Modo local";
    };

    socket.onmessage = (event) => {
        let msg;
        try {
            msg = JSON.parse(event.data);
        } catch (_) {
            return;
        }

        if (Array.isArray(msg.leaderboard)) {
            globalLeaderboard = msg.leaderboard;
            if (rankingModal && rankingModal.classList.contains("open")) {
                renderRankingModal();
            }
            if (document.getElementById("clanModal")?.classList.contains("open")) {
                renderClanModal();
            }
        }

        if (Array.isArray(msg.clans)) {
            clansRegistry = msg.clans;
            syncPlayerClanFromRegistry();
            saveClansCache();
            updateHudSummary();
            renderRoster();
            renderClanModal();
        }

        if (msg.type === "friends_state") {
            if (Array.isArray(msg.friends)) profile.friends = msg.friends;
            if (Array.isArray(msg.requestsIn)) profile.friendRequestsIn = msg.requestsIn;
            if (Array.isArray(msg.requestsOut)) profile.friendRequestsOut = msg.requestsOut;
            saveProfile();
            renderFriendsModal(msg.notice || "", Boolean(msg.isError));
            if (msg.notice && !msg.isError) {
                appendSystemMessage(`🐾 ${msg.notice}`);
            }
            return;
        }

        if (msg.type === "clan_chat_message" && msg.message) {
            appendClanChatMessage(msg.message.sender, msg.message.tag, msg.message.text);
            return;
        }

        if (Array.isArray(msg.pendingCustomMaps)) {
            pendingMapsQueue = isCamiloAdmin() ? msg.pendingCustomMaps : [];
            saveCustomMapsCache();
            renderPendingMapsForCamilo();
        }

        if (msg.type === "custom_map_status") {
            syncApprovedMapsFromMessage(msg);
            updateStudioStatus(msg.message || "Estado de mapa actualizado.");
            if (msg.systemMessage) appendSystemMessage(msg.systemMessage);
            return;
        }

        if (msg.type === "shop_result") {
            if (!msg.ok) {
                if (shopModal && shopModal.classList.contains("open")) {
                    renderShopModal(msg.error || "No se pudo completar la acción en la tienda.");
                }
                return;
            }
            if (msg.account) {
                applyAccountToProfile(msg.account);
            }
            if (msg.pending && msg.message) {
                appendSystemMessage(`⏳ ${msg.message}`);
            }
            if (shopModal && shopModal.classList.contains("open")) {
                renderShopModal(msg.message || "¡Operación completada!");
            }
            return;
        }

        if (msg.type === "nequi_orders_updated") {
            if (msg.systemMessage) {
                appendSystemMessage(msg.systemMessage);
            }
            if (msg.message && nequiAdminNotice) {
                nequiAdminNotice.textContent = msg.message;
            }
            renderPendingNequiOrders(msg.pendingNequiOrders || []);
            return;
        }

        if (msg.type === "recover_password_result") {
            if (!msg.ok) {
                if (typeof setAuthMessage === "function") {
                    setAuthMessage(msg.error || "No se pudo cambiar la contraseña.", false);
                } else if (authError) {
                    authError.style.color = "#fca5a5";
                    authError.textContent = msg.error || "No se pudo cambiar la contraseña.";
                }
                return;
            }

            if (typeof setAuthMessage === "function") {
                setAuthMessage(msg.message || "Contraseña actualizada. Ya puedes iniciar sesión.", true);
            } else if (authError) {
                authError.style.color = "#86efac";
                authError.textContent = msg.message || "Contraseña actualizada. Ya puedes iniciar sesión.";
            }

            if (authPassword && recoverNewPasswordInput) {
                authPassword.value = recoverNewPasswordInput.value;
                recoverNewPasswordInput.value = "";
            }
            if (recoverSecretInput) recoverSecretInput.value = "";
            if (tfdRecoverBox) tfdRecoverBox.style.display = "none";
            return;
        }

        if (msg.type === "auth_result") {
            syncApprovedMapsFromMessage(msg);
            if (!msg.ok) {
                if (typeof setAuthMessage === "function") {
                    setAuthMessage(msg.error || "No se pudo autenticar.", false);
                } else if (authError) {
                    authError.style.color = "#fca5a5";
                    authError.textContent = msg.error || "No se pudo autenticar.";
                }
                return;
            }
            applyAccountToProfile(msg.account);
            renderPendingNequiOrders(msg.pendingNequiOrders || []);
            renderClanModal();
            renderFriendsModal();
            if (typeof setAuthMessage === "function") {
                setAuthMessage("", false);
            } else if (authError) {
                authError.textContent = "";
            }
            if (authModal) authModal.classList.remove("open");
            appendSystemMessage(
                msg.mode === "register"
                    ? `Cuenta "${msg.account.username}" creada y conectada.`
                    : `Sesión iniciada como "${msg.account.username}".`
            );
            return;
        }

        if (msg.type === "welcome") {
            syncApprovedMapsFromMessage(msg);
            mySocketId = msg.id;
            player.id = mySocketId;
            if (!loggedInAccount) {
                profile.username = `Perrito_${mySocketId}`;
                player.name = profile.username;
            }

            resetRoomStateForSwitch(msg.room || "sala-1", msg.guideId || null);

            if (chatMessages) chatMessages.innerHTML = "";
            appendSystemMessage(`Conectado a [${currentRoom}] — Modo: ${currentMode.label}.`);

            for (const p of msg.players || []) {
                if (p.id !== mySocketId) {
                    upsertRemotePlayer(p);
                }
            }

            loadMap(msg.mapIndex ?? 0);
            resetLocalRoundFlags();

            if (Array.isArray(msg.planks)) {
                for (const plank of msg.planks) {
                    addGuidePlankToWorld(plank);
                }
            }

            if (typeof window.syncServerRoundStart === "function" && msg.roundStartTime) {
                window.syncServerRoundStart(msg.roundStartTime, msg.mapIndex ?? 0);
            } else {
                roundTime = Number(msg.roundElapsed) || 0;
            }
            updateMovingPlatforms();
            if (typeof window.setTfmArrivals === "function") {
                window.setTfmArrivals(Array.isArray(msg.arrivals) ? msg.arrivals : []);
            }
            renderRoster();

            if (isLocalPlayerGuide()) {
                appendSystemMessage("🛡️ ¡Eres el Guía de esta ronda! Haz clic o presiona Q para colocar puentes.");
            }
            sendPlayerState();
        } else if (msg.type === "guide_assigned") {
            currentGuideId = msg.guideId || null;
            renderRoster();
            if (isLocalPlayerGuide()) {
                const rotation = getActiveRotationMaps(currentRoom);
                const curName = rotation[currentMapIndex] ? rotation[currentMapIndex].name : "Mapa";
                statusMessage = `${curName} — ¡Eres el GUÍA 🛡️! Clic o [Q] para crear puentes`;
                appendSystemMessage("🛡️ ¡Ahora eres el Guía de la sala! Usa clic o Q para ayudar.");
            }
        } else if (msg.type === "plank_placed") {
            if (msg.plank) {
                addGuidePlankToWorld(msg.plank);
            }
        } else if (msg.type === "player_joined") {
            if (msg.player && msg.player.id !== mySocketId) {
                upsertRemotePlayer(msg.player);
                renderRoster();
                appendSystemMessage(`${msg.player.name} entró a la sala.`);
            }
        } else if (msg.type === "player_state") {
            if (msg.player && msg.player.id !== mySocketId) {
                const existing = remotePlayers.get(msg.player.id);
                const prevFirsts = existing ? existing.firsts : undefined;
                const prevName = existing ? existing.name : undefined;
                const prevColor = existing ? existing.color : undefined;
                const prevHat = existing ? existing.hat : undefined;
                const prevTitle = existing ? existing.equippedTitle : undefined;
                const prevAcc = existing ? existing.equippedAccessory : undefined;
                const prevClanTag = existing ? existing.clanTag : undefined;

                upsertRemotePlayer(msg.player);

                if (
                    prevFirsts !== msg.player.firsts ||
                    prevName !== msg.player.name ||
                    prevColor !== msg.player.color ||
                    prevHat !== msg.player.hat ||
                    prevTitle !== msg.player.equippedTitle ||
                    prevAcc !== msg.player.equippedAccessory ||
                    prevClanTag !== msg.player.clanTag
                ) {
                    renderRoster();
                }
            }
        } else if (msg.type === "player_left") {
            const leftPlayer = remotePlayers.get(msg.id);
            remotePlayers.delete(msg.id);
            renderRoster();
            if (leftPlayer) {
                appendSystemMessage(`${leftPlayer.name} salió de la sala.`);
            }
        } else if (msg.type === "chat") {
            appendChatMessage(msg.senderName, msg.senderColor, msg.text);
            setPlayerBubble(msg.senderId, msg.text, 4);
        } else if (msg.type === "whisper") {
            const isOutgoing = msg.senderId === mySocketId;
            if (!isOutgoing && msg.senderName) {
                lastWhisperSender = msg.senderName;
            }
            appendWhisperMessage(
                msg.senderName,
                msg.targetName,
                msg.senderColor,
                msg.text,
                isOutgoing
            );
        } else if (msg.type === "whisper_error") {
            appendSystemMessage(`⚠️ ${msg.error || "No se pudo enviar el susurro."}`);
        } else if (msg.type === "player_arrived") {
            if (Array.isArray(msg.arrivals) && typeof window.setTfmArrivals === "function") {
                window.setTfmArrivals(msg.arrivals);
            }
            if (msg.arrival) {
                appendSystemMessage(
                    `🏠 ${msg.arrival.name} llegó en puesto #${msg.arrival.position} (+${Number(msg.arrival.elapsed || 0).toFixed(2)}s).`
                );
            }
            if (msg.advanceRound) {
                if (msg.nextGuideId !== undefined) {
                    currentGuideId = msg.nextGuideId;
                }
                resetLocalRoundFlags();
                if (typeof window.setTfmArrivals === "function") {
                    window.setTfmArrivals([]);
                }
                if (msg.reason) {
                    appendSystemMessage(msg.reason);
                }
                const rotation = getActiveRotationMaps(currentRoom);
                const nextIdx =
                    typeof msg.nextMapIndex === "number" && Number.isFinite(msg.nextMapIndex)
                        ? ((msg.nextMapIndex % rotation.length) + rotation.length) % rotation.length
                        : (((currentMapIndex + 1) % rotation.length) + rotation.length) % rotation.length;
                const nextMapObj = rotation[nextIdx] || rotation[0];
                const nextName = nextMapObj ? nextMapObj.name : "Siguiente Mapa";
                loadMap(nextIdx, `${msg.reason || "Nueva ronda"} — ${nextName}`);
                resetLocalRoundFlags();
                if (typeof window.syncServerRoundStart === "function" && msg.roundStartTime) {
                    window.syncServerRoundStart(msg.roundStartTime, nextIdx);
                }
                sendPlayerState();
                renderRoster();
            }
        } else if (msg.type === "round_won") {
            syncApprovedMapsFromMessage(msg);
            const winTimeNum = Number(msg.winTime);

            if (loggedInAccount) {
                if (msg.account && msg.winnerId === mySocketId) {
                    profile.firsts = Number(msg.account.firsts) || 0;
                    profile.rounds = Number(msg.account.rounds) || 0;
                    profile.breads = Number(msg.account.breads) || profile.breads;
                    profile.gems = Number(msg.account.gems) || profile.gems;
                    profile.bestTime =
                        typeof msg.account.bestTime === "number" ? msg.account.bestTime : profile.bestTime;
                }
                saveProfile();
            } else {
                updateHudSummary();
                renderRoster();
            }

            if (msg.winnerId !== mySocketId) {
                const winnerRemote = remotePlayers.get(msg.winnerId);
                if (winnerRemote) {
                    winnerRemote.firsts = (Number(winnerRemote.firsts) || 0) + 1;
                    if (winnerRemote.hasAccount) {
                        winnerRemote.rounds = (Number(winnerRemote.rounds) || 0) + 1;
                        if (
                            Number.isFinite(winTimeNum) &&
                            (winnerRemote.bestTime === null ||
                                typeof winnerRemote.bestTime !== "number" ||
                                winTimeNum < winnerRemote.bestTime)
                        ) {
                            winnerRemote.bestTime = winTimeNum;
                        }
                    }
                }
            }

            if (msg.nextGuideId !== undefined) {
                currentGuideId = msg.nextGuideId;
            }

            appendSystemMessage(`🥇 ¡${msg.winnerName} llegó a la casita y ganó el First en ${msg.winTime}s!`);

            if (msg.advanceRound) {
                resetLocalRoundFlags();
                if (typeof window.setTfmArrivals === "function") {
                    window.setTfmArrivals([]);
                }
                const rotation = getActiveRotationMaps(currentRoom);
                const nextIdx =
                    typeof msg.nextMapIndex === "number" && Number.isFinite(msg.nextMapIndex)
                        ? ((msg.nextMapIndex % rotation.length) + rotation.length) % rotation.length
                        : (((currentMapIndex + 1) % rotation.length) + rotation.length) % rotation.length;

                const nextMapObj = rotation[nextIdx] || rotation[0];
                const nextName = nextMapObj ? nextMapObj.name : "Siguiente Mapa";
                loadMap(
                    nextIdx,
                    `¡FIRST de ${msg.winnerName} (${msg.winTime}s)! Siguiente: ${nextName}`
                );
                resetLocalRoundFlags();
                if (typeof window.syncServerRoundStart === "function" && msg.roundStartTime) {
                    window.syncServerRoundStart(msg.roundStartTime, nextIdx);
                }
                sendPlayerState();
            } else {
                claimedThisRound = true;
                if (typeof window.setTfmArrivals === "function") {
                    window.setTfmArrivals(Array.isArray(msg.arrivals) ? msg.arrivals : []);
                }
            }

            renderRoster();
            if (document.getElementById("clanModal")?.classList.contains("open")) {
                renderClanModal();
            }
        } else if (msg.type === "round_advanced") {
            syncApprovedMapsFromMessage(msg);
            if (msg.nextGuideId !== undefined) {
                currentGuideId = msg.nextGuideId;
            }

            resetLocalRoundFlags();
            if (typeof window.setTfmArrivals === "function") {
                window.setTfmArrivals([]);
            }

            const rotation = getActiveRotationMaps(currentRoom);
            const nextIdx =
                typeof msg.mapIndex === "number" && Number.isFinite(msg.mapIndex)
                    ? ((msg.mapIndex % rotation.length) + rotation.length) % rotation.length
                    : (((currentMapIndex + 1) % rotation.length) + rotation.length) % rotation.length;
            const nextMapObj = rotation[nextIdx] || rotation[0];
            const nextName = nextMapObj ? nextMapObj.name : "Siguiente Mapa";
            loadMap(nextIdx, `${msg.reason || "Nueva ronda"} — ${nextName}`);
            resetLocalRoundFlags();
            if (typeof window.syncServerRoundStart === "function" && msg.roundStartTime) {
                window.syncServerRoundStart(msg.roundStartTime, nextIdx);
            }
            sendPlayerState();
            renderRoster();
        }
    };
} catch (_) {
    netStatus = "Modo local";
}

setInterval(sendPlayerState, 50);