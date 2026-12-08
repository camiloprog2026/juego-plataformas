function populateTitleSelect() {
    if (!titleSelect) return;
    const currentFirsts = Math.max(0, Number(profile.firsts) || 0);
    const highestTitle = getHighestTitleByFirsts(currentFirsts);
    const activeEquipped =
        profile.equippedTitle !== "auto" && isTitleUnlockedForFirsts(profile.equippedTitle, currentFirsts)
            ? profile.equippedTitle
            : "auto";

    titleSelect.innerHTML = "";

    const autoOpt = document.createElement("option");
    autoOpt.value = "auto";
    autoOpt.textContent = `Automático (Más alto: ${highestTitle})`;
    titleSelect.appendChild(autoOpt);

    for (const item of TITLES_CATALOG) {
        if (currentFirsts >= item.firsts) {
            const opt = document.createElement("option");
            opt.value = item.name;
            opt.textContent = `${item.name} (${item.firsts.toLocaleString("es-CO")} F)`;
            titleSelect.appendChild(opt);
        }
    }

    titleSelect.value = activeEquipped;
}

function equipTitleByName(titleOrAuto, notify = true) {
    const currentFirsts = Math.max(0, Number(profile.firsts) || 0);
    if (titleOrAuto === "auto" || isTitleUnlockedForFirsts(titleOrAuto, currentFirsts)) {
        profile.equippedTitle = titleOrAuto;
        player.equippedTitle = profile.equippedTitle;
        saveProfile();
        sendPlayerState();
        if (notify) {
            const shown = resolveEquippedTitle(profile.equippedTitle, profile.firsts);
            appendSystemMessage(`Título equipado bajo tu nombre: «${shown}».`);
        }
        if (titlesModal && titlesModal.classList.contains("open")) {
            renderTitlesModal();
        }
        if (profileModal && profileModal.classList.contains("open")) {
            populateTitleSelect();
            if (statTitle) statTitle.textContent = resolveEquippedTitle(profile.equippedTitle, profile.firsts);
        }
    }
}

function renderTitlesModal() {
    if (!titlesList) return;
    const currentFirsts = Math.max(0, Number(profile.firsts) || 0);
    const highestTitle = getHighestTitleByFirsts(currentFirsts);
    const equippedShown = resolveEquippedTitle(profile.equippedTitle, currentFirsts);
    const nextInfo = getNextTitleInfo(currentFirsts);

    if (titlesProgressSummary) {
        if (nextInfo) {
            titlesProgressSummary.textContent = `Visible: «${equippedShown}»  •  Firsts: ${currentFirsts.toLocaleString("es-CO")}  •  Siguiente: "${nextInfo.nextTitle}" (${nextInfo.remaining.toLocaleString("es-CO")} F)`;
        } else {
            titlesProgressSummary.textContent = `Visible: «${equippedShown}»  •  Firsts: ${currentFirsts.toLocaleString("es-CO")}  •  ¡Título máximo de 40.000 Firsts alcanzado!`;
        }
    }

    titlesList.innerHTML = "";

    const autoRow = document.createElement("div");
    autoRow.className = "title-row unlocked";
    const autoLeft = document.createElement("div");
    const autoStrong = document.createElement("strong");
    autoStrong.textContent = "Automático (Más alto desbloqueado)";
    const autoSub = document.createElement("div");
    autoSub.style.fontSize = "11px";
    autoSub.style.color = "#94a3b8";
    autoSub.textContent = `Actual: ${highestTitle}`;
    autoLeft.appendChild(autoStrong);
    autoLeft.appendChild(autoSub);

    const autoBtn = document.createElement("button");
    autoBtn.type = "button";
    const isAutoSelected = profile.equippedTitle === "auto";
    autoBtn.className = isAutoSelected ? "equip-btn equipped" : "equip-btn";
    autoBtn.textContent = isAutoSelected ? "Equipado" : "Usar auto";
    autoBtn.addEventListener("click", () => equipTitleByName("auto", true));

    autoRow.appendChild(autoLeft);
    autoRow.appendChild(autoBtn);
    titlesList.appendChild(autoRow);

    for (const item of TITLES_CATALOG) {
        const unlocked = currentFirsts >= item.firsts;
        const isEquipped = profile.equippedTitle === item.name && unlocked;
        const isHighest = highestTitle === item.name && unlocked;

        const row = document.createElement("div");
        row.className = [
            "title-row",
            unlocked ? "unlocked" : "",
            isEquipped ? "current" : "",
            item.featured ? "mythic" : ""
        ]
            .filter(Boolean)
            .join(" ");

        const left = document.createElement("div");
        const nameSpan = document.createElement("strong");
        nameSpan.textContent = item.name;
        if (item.featured) {
            nameSpan.style.color = "#fde68a";
        }
        left.appendChild(nameSpan);

        const right = document.createElement("div");
        right.style.display = "flex";
        right.style.alignItems = "center";
        right.style.gap = "8px";

        const req = document.createElement("span");
        req.className = "title-req";
        req.textContent = `${item.firsts.toLocaleString("es-CO")} F`;
        right.appendChild(req);

        if (unlocked) {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = isEquipped ? "equip-btn equipped" : "equip-btn";
            btn.textContent = isEquipped ? "Equipado" : isHighest ? "Elegir (Max)" : "Elegir";
            btn.addEventListener("click", () => {
                if (!isEquipped) {
                    equipTitleByName(item.name, true);
                }
            });
            right.appendChild(btn);
        } else {
            const badge = document.createElement("span");
            badge.className = "title-badge";
            badge.textContent = `Faltan ${(item.firsts - currentFirsts).toLocaleString("es-CO")} F`;
            right.appendChild(badge);
        }

        row.appendChild(left);
        row.appendChild(right);
        titlesList.appendChild(row);
    }
}

if (openTitlesBtn && titlesModal) {
    openTitlesBtn.addEventListener("click", () => {
        renderTitlesModal();
        titlesModal.classList.add("open");
    });
}

if (closeTitlesBtn && titlesModal) {
    closeTitlesBtn.addEventListener("click", () => {
        titlesModal.classList.remove("open");
    });
}

function buildCombinedRanking() {
    const byKey = new Map();

    for (const accEntry of globalLeaderboard) {
        const key = `acc:${accEntry.username}`;
        const accClan = findClanByMember(accEntry.username);
        byKey.set(key, {
            id: null,
            name: accEntry.username,
            color: accEntry.color || "#b46535",
            hat: accEntry.hat || "none",
            equippedAccessory: accEntry.equippedAccessory || "none",
            clanId: accEntry.clanId || (accClan ? accClan.id : null),
            clanTag: normalizeClanTag(accEntry.clanTag || (accClan ? accClan.tag : "")),
            firsts: Number(accEntry.firsts) || 0,
            rounds: Number(accEntry.rounds) || 0,
            bestTime: typeof accEntry.bestTime === "number" ? accEntry.bestTime : null,
            equippedTitle: "auto",
            isGuest: false,
            isMe: Boolean(loggedInAccount && loggedInAccount === accEntry.username)
        });
    }

    for (const remote of remotePlayers.values()) {
        const key = remote.hasAccount && remote.name ? `acc:${remote.name}` : `guest:${remote.id}`;
        const existing = byKey.get(key);
        const remoteFirsts = Number(remote.firsts) || 0;
        const mergedFirsts = existing ? Math.max(existing.firsts, remoteFirsts) : remoteFirsts;

        byKey.set(key, {
            id: remote.id,
            name: remote.name || "Perrito",
            color: remote.color || (existing ? existing.color : "#94a3b8"),
            hat: remote.hat || (existing ? existing.hat : "none"),
            equippedAccessory: remote.equippedAccessory || (existing ? existing.equippedAccessory : "none"),
            clanId: remote.clanId || (existing ? existing.clanId : null),
            clanTag: normalizeClanTag(remote.clanTag || (existing ? existing.clanTag : "")),
            firsts: mergedFirsts,
            rounds: existing ? Math.max(existing.rounds, Number(remote.rounds) || 0) : Number(remote.rounds) || 0,
            bestTime:
                typeof remote.bestTime === "number"
                    ? remote.bestTime
                    : existing
                        ? existing.bestTime
                        : null,
            equippedTitle: remote.equippedTitle || "auto",
            isGuest: !remote.hasAccount,
            isMe: false
        });
    }

    const myKey = loggedInAccount ? `acc:${loggedInAccount}` : `guest:${mySocketId || "local"}`;
    const myFirsts = Number(profile.firsts) || 0;
    const existingMe = byKey.get(myKey);
    byKey.set(myKey, {
        id: mySocketId,
        name: profile.username,
        color: profile.color,
        hat: profile.hat,
        equippedAccessory: profile.equippedAccessory || "none",
        clanId: profile.clanId || null,
        clanTag: normalizeClanTag(profile.clanTag || ""),
        firsts: existingMe ? Math.max(existingMe.firsts, myFirsts) : myFirsts,
        rounds: existingMe ? Math.max(existingMe.rounds, Number(profile.rounds) || 0) : Number(profile.rounds) || 0,
        bestTime:
            typeof profile.bestTime === "number"
                ? profile.bestTime
                : existingMe
                    ? existingMe.bestTime
                    : null,
        equippedTitle: profile.equippedTitle || "auto",
        isGuest: !loggedInAccount,
        isMe: true
    });

    const sorted = Array.from(byKey.values()).sort((a, b) => {
        if (b.firsts !== a.firsts) return b.firsts - a.firsts;
        if (a.bestTime !== null && b.bestTime !== null && a.bestTime !== b.bestTime) {
            return a.bestTime - b.bestTime;
        }
        if (a.bestTime !== null && b.bestTime === null) return -1;
        if (a.bestTime === null && b.bestTime !== null) return 1;
        if (a.isMe && !b.isMe) return -1;
        if (b.isMe && !a.isMe) return 1;
        return b.rounds - a.rounds;
    });

    const myIndex = sorted.findIndex((item) => item.isMe);
    return {
        entries: sorted,
        myRank: myIndex >= 0 ? myIndex + 1 : null,
        myEntry: myIndex >= 0 ? sorted[myIndex] : null,
        aboveEntry: myIndex > 0 ? sorted[myIndex - 1] : null
    };
}

function renderRankingModal() {
    if (!rankingList) return;
    const { entries, myRank, myEntry, aboveEntry } = buildCombinedRanking();

    if (rankingMyPosition) {
        if (myRank !== null) {
            rankingMyPosition.textContent = `Estás en el puesto #${myRank} de ${entries.length}`;
        } else {
            rankingMyPosition.textContent = "Tu posición: --";
        }
    }

    if (rankingGapInfo) {
        if (myRank === 1) {
            rankingGapInfo.textContent = "¡Vas en el #1 del ranking! Sigue sumando Firsts para mantener la cima.";
        } else if (myEntry && aboveEntry) {
            const diffFirsts = Math.max(0, aboveEntry.firsts - myEntry.firsts);
            if (diffFirsts > 0) {
                rankingGapInfo.textContent = `Te faltan ${diffFirsts.toLocaleString("es-CO")} First(s) para alcanzar el puesto #${myRank - 1} (${aboveEntry.name}).`;
            } else {
                rankingGapInfo.textContent = `Empatado en Firsts con ${aboveEntry.name} (puesto #${myRank - 1}) — desempate por mejor tiempo o rondas.`;
            }
        } else {
            rankingGapInfo.textContent = "Inicia sesión con tu cuenta para guardar tus Firsts y competir en el ranking.";
        }
    }

    rankingList.innerHTML = "";
    entries.forEach((item, idx) => {
        const pos = idx + 1;
        const row = document.createElement("div");
        row.className = [
            "ranking-row",
            item.isMe ? "is-me" : "",
            pos === 1 ? "top-1" : ""
        ]
            .filter(Boolean)
            .join(" ");

        const left = document.createElement("div");
        left.className = "ranking-left";

        const rankSpan = document.createElement("span");
        rankSpan.className = [
            "ranking-rank",
            pos === 1 ? "gold" : pos === 2 ? "silver" : pos === 3 ? "bronze" : ""
        ]
            .filter(Boolean)
            .join(" ");
        rankSpan.textContent = pos === 1 ? "🥇 #1" : pos === 2 ? "🥈 #2" : pos === 3 ? "🥉 #3" : `#${pos}`;

        const dot = document.createElement("span");
        dot.className = "color-dot";
        dot.style.background = item.color || "#b46535";

        const levelBadge = typeof createLevelEmblemElement === "function"
            ? createLevelEmblemElement(Number(item.firsts) || 0, 18)
            : null;

        const nameSpan = document.createElement("strong");
        const tagPrefix = item.clanTag ? `[${item.clanTag}] ` : "";
        nameSpan.textContent = item.isMe ? `${tagPrefix}${item.name} (Tú)` : `${tagPrefix}${item.name}`;

        const titleSub = document.createElement("span");
        titleSub.style.fontSize = "11px";
        titleSub.style.color = "#94a3b8";
        titleSub.textContent = `«${resolveEquippedTitle(item.equippedTitle, item.firsts)}»`;

        left.appendChild(rankSpan);
        left.appendChild(dot);
        if (levelBadge) left.appendChild(levelBadge);
        left.appendChild(nameSpan);
        left.appendChild(titleSub);

        const pill = document.createElement("span");
        pill.className = "ranking-firsts-pill";
        pill.textContent = `${Number(item.firsts || 0).toLocaleString("es-CO")} F`;

        row.appendChild(left);
        row.appendChild(pill);

        row.addEventListener("click", () => {
            if (item.isMe) {
                if (openProfileBtn) openProfileBtn.click();
                return;
            }
            openInspectModal(item);
        });

        rankingList.appendChild(row);
    });
}

if (openRankingBtn && rankingModal) {
    openRankingBtn.addEventListener("click", () => {
        renderRankingModal();
        rankingModal.classList.add("open");
    });
}

if (closeRankingBtn && rankingModal) {
    closeRankingBtn.addEventListener("click", () => {
        rankingModal.classList.remove("open");
    });
}

function openInspectModal(targetPlayer) {
    if (!inspectModal || !targetPlayer) return;
    const firstsVal = Number(targetPlayer.firsts) || 0;
    const roundsVal = Number(targetPlayer.rounds) || 0;
    const bestVal = typeof targetPlayer.bestTime === "number" ? targetPlayer.bestTime : null;
    const shownTitle = resolveEquippedTitle(targetPlayer.equippedTitle, firstsVal);
    const clanLabel = targetPlayer.clanTag ? `[${targetPlayer.clanTag}]` : "Sin clan";

    if (typeof syncInspectLevelBanner === "function") {
        syncInspectLevelBanner(firstsVal);
    }

    if (inspectName) {
        inspectName.textContent = `${targetPlayer.name || "Perrito"} (${clanLabel})`;
    }
    if (inspectAccountType) {
        inspectAccountType.textContent = targetPlayer.isGuest ? "Invitado" : "Cuenta";
    }
    if (inspectRankTitle) inspectRankTitle.textContent = shownTitle;
    if (inspectFirsts) inspectFirsts.textContent = firstsVal;
    if (inspectRounds) inspectRounds.textContent = roundsVal;
    if (inspectBest) inspectBest.textContent = bestVal !== null ? `${bestVal.toFixed(2)}s` : "--";
    if (inspectColorLabel) inspectColorLabel.textContent = getColorName(targetPlayer.color);
    if (inspectHatLabel) inspectHatLabel.textContent = getHatName(targetPlayer.hat);

    inspectModal.classList.add("open");
}

if (closeInspectBtn && inspectModal) {
    closeInspectBtn.addEventListener("click", () => {
        inspectModal.classList.remove("open");
    });
}