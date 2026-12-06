// --- Estado del Sistema de Clanes ---
let clansRegistry = [];
let clanChatMessages = [];

function normalizeClanTag(rawTag) {
    return String(rawTag || "")
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, "")
        .slice(0, CLAN_CONFIG.maxTagLength);
}

function getDefaultClansSeed() {
    return [
        {
            id: "clan_hueso_real",
            name: "Hueso Real",
            tag: "HSR",
            leader: "camilo",
            motto: "Primeros en la casita o nada.",
            color: "#f59e0b",
            members: [
                { username: "camilo", role: "leader" }
            ]
        },
        {
            id: "clan_pan_veloz",
            name: "Pan Veloz",
            tag: "PAN",
            leader: "Cris",
            motto: "Salto limpio, wall jump firme y pan en mano.",
            color: "#38bdf8",
            members: [
                { username: "Cris", role: "leader" }
            ]
        }
    ];
}

function loadClansCache() {
    try {
        const raw = localStorage.getItem(CLANS_STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed.clans) && parsed.clans.length > 0) {
                clansRegistry = parsed.clans;
            } else {
                clansRegistry = getDefaultClansSeed();
            }
            if (Array.isArray(parsed.chat)) {
                clanChatMessages = parsed.chat.slice(-60);
            }
        } else {
            clansRegistry = getDefaultClansSeed();
        }
    } catch (_) {
        clansRegistry = getDefaultClansSeed();
    }
}

function saveClansCache() {
    try {
        localStorage.setItem(
            CLANS_STORAGE_KEY,
            JSON.stringify({
                clans: clansRegistry,
                chat: clanChatMessages.slice(-60)
            })
        );
    } catch (_) { }
}

function findClanById(clanId) {
    if (!clanId) return null;
    return clansRegistry.find((c) => c.id === clanId) || null;
}

function findClanByMember(username) {
    if (!username) return null;
    const lower = String(username).toLowerCase();
    return (
        clansRegistry.find((c) =>
            Array.isArray(c.members) &&
            c.members.some((m) => String(m.username || "").toLowerCase() === lower)
        ) || null
    );
}

function getMyClan() {
    if (!loggedInAccount) return null;
    const lowerAcc = String(loggedInAccount).toLowerCase();
    const byId = findClanById(profile.clanId);
    if (
        byId &&
        Array.isArray(byId.members) &&
        byId.members.some((m) => String(m.username || "").toLowerCase() === lowerAcc)
    ) {
        return byId;
    }
    return findClanByMember(loggedInAccount);
}

function getMyClanRole(clanObj = getMyClan()) {
    if (!clanObj || !loggedInAccount) return null;
    const lowerAcc = String(loggedInAccount).toLowerCase();
    const found = (clanObj.members || []).find(
        (m) => String(m.username || "").toLowerCase() === lowerAcc
    );
    return found ? found.role : null;
}

function syncPlayerClanFromRegistry() {
    if (!loggedInAccount) {
        profile.clanId = null;
        profile.clanTag = "";
        player.clanId = null;
        player.clanTag = "";
        return;
    }

    const myClan = findClanByMember(loggedInAccount);
    if (myClan) {
        profile.clanId = myClan.id;
        profile.clanTag = myClan.tag;
        player.clanId = myClan.id;
        player.clanTag = myClan.tag;
    } else {
        profile.clanId = null;
        profile.clanTag = "";
        player.clanId = null;
        player.clanTag = "";
    }
}

function getFirstsMapByUsername() {
    const firstsByUser = new Map();

    for (const acc of globalLeaderboard) {
        if (acc && acc.username) {
            const k = String(acc.username).toLowerCase();
            firstsByUser.set(k, Math.max(firstsByUser.get(k) || 0, Number(acc.firsts) || 0));
        }
    }

    for (const remote of remotePlayers.values()) {
        if (remote && remote.name) {
            const k = String(remote.name).toLowerCase();
            firstsByUser.set(k, Math.max(firstsByUser.get(k) || 0, Number(remote.firsts) || 0));
        }
    }

    if (profile.username) {
        const myK = String(profile.username).toLowerCase();
        firstsByUser.set(myK, Math.max(firstsByUser.get(myK) || 0, Number(profile.firsts) || 0));
    }
    if (loggedInAccount) {
        const accK = String(loggedInAccount).toLowerCase();
        firstsByUser.set(accK, Math.max(firstsByUser.get(accK) || 0, Number(profile.firsts) || 0));
    }

    return firstsByUser;
}

function buildClansRanking() {
    const firstsByUser = getFirstsMapByUsername();

    const ranked = clansRegistry.map((clan) => {
        const members = Array.isArray(clan.members) ? clan.members : [];
        let totalFirsts = 0;
        const memberBreakdown = members.map((m) => {
            const uName = m.username || "Jugador";
            const fCount = firstsByUser.get(String(uName).toLowerCase()) || 0;
            totalFirsts += fCount;
            return { username: uName, role: m.role || "member", firsts: fCount };
        });

        return {
            ...clan,
            tag: normalizeClanTag(clan.tag),
            memberCount: members.length,
            totalFirsts,
            memberBreakdown
        };
    });

    ranked.sort((a, b) => {
        if (b.totalFirsts !== a.totalFirsts) return b.totalFirsts - a.totalFirsts;
        if (b.memberCount !== a.memberCount) return b.memberCount - a.memberCount;
        return String(a.name || "").localeCompare(String(b.name || ""));
    });

    return ranked;
}

function appendClanChatMessage(senderName, tag, text) {
    const cleanText = String(text || "").trim();
    if (!cleanText) return;
    clanChatMessages.push({
        id: `cmsg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        sender: senderName || "Jugador",
        tag: normalizeClanTag(tag),
        text: cleanText,
        at: Date.now()
    });
    if (clanChatMessages.length > 60) {
        clanChatMessages.shift();
    }
    saveClansCache();
    renderClanChatBox();
}

function sendClanChatMessage(rawText) {
    const text = String(rawText || "").trim();
    if (!text) return;

    if (!loggedInAccount) {
        appendSystemMessage("Inicia sesión con tu cuenta para usar el chat de clan.");
        return;
    }

    const myClan = getMyClan();
    if (!myClan) {
        appendSystemMessage("No perteneces a ningún clan todavía. Abre Clanes arriba para crear o unirte a uno.");
        return;
    }

    if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(
            JSON.stringify({
                type: "clan_chat",
                clanId: myClan.id,
                text
            })
        );
    } else {
        appendClanChatMessage(loggedInAccount, myClan.tag, text);
        broadcastMapSync({
            type: "clan_sync",
            clans: clansRegistry,
            clanChat: clanChatMessages.slice(-60)
        });
    }
}

function createClan(nameRaw, tagRaw, mottoRaw) {
    if (!loggedInAccount) {
        return { ok: false, error: "Inicia sesión con tu cuenta para crear un clan." };
    }
    if (getMyClan()) {
        return { ok: false, error: "Ya perteneces a un clan. Sal del actual antes de crear otro." };
    }

    const cleanName = String(nameRaw || "").trim().slice(0, CLAN_CONFIG.maxNameLength);
    const cleanTag = normalizeClanTag(tagRaw);
    const cleanMotto = String(mottoRaw || "").trim().slice(0, 64) || "Siempre adelante.";

    if (cleanName.length < 3) {
        return { ok: false, error: "El nombre del clan debe tener al menos 3 caracteres." };
    }
    if (cleanTag.length < CLAN_CONFIG.minTagLength) {
        return {
            ok: false,
            error: `La etiqueta [TAG] debe tener entre ${CLAN_CONFIG.minTagLength} y ${CLAN_CONFIG.maxTagLength} letras o números.`
        };
    }

    const duplicateTag = clansRegistry.some(
        (c) => String(c.tag || "").toUpperCase() === cleanTag
    );
    if (duplicateTag) {
        return { ok: false, error: `La etiqueta [${cleanTag}] ya está en uso por otro clan.` };
    }

    const cost = CLAN_CONFIG.createCostBreads;
    if ((Number(profile.breads) || 0) < cost) {
        return { ok: false, error: `Necesitas ${cost} 🥖 para fundar un clan.` };
    }

    profile.breads = (Number(profile.breads) || 0) - cost;

    const newClan = {
        id: `clan_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
        name: cleanName,
        tag: cleanTag,
        leader: loggedInAccount,
        motto: cleanMotto,
        color: profile.color || "#38bdf8",
        members: [{ username: loggedInAccount, role: "leader" }]
    };

    clansRegistry.unshift(newClan);
    syncPlayerClanFromRegistry();
    saveProfile();
    saveClansCache();
    sendPlayerState();

    if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(
            JSON.stringify({
                type: "clan_create",
                clan: newClan,
                breads: profile.breads
            })
        );
    }

    broadcastMapSync({
        type: "clan_sync",
        clans: clansRegistry,
        clanChat: clanChatMessages.slice(-60)
    });

    appendSystemMessage(`🛡️ ¡Fundaste el clan "${newClan.name}" [${newClan.tag}]!`);
    return { ok: true, message: `Clan "${newClan.name}" [${newClan.tag}] creado.` };
}

function joinClanById(clanId) {
    if (!loggedInAccount) {
        return { ok: false, error: "Inicia sesión con tu cuenta para unirte a un clan." };
    }
    if (getMyClan()) {
        return { ok: false, error: "Ya estás en un clan. Sal primero para unirte a otro." };
    }

    const target = findClanById(clanId);
    if (!target) {
        return { ok: false, error: "El clan seleccionado ya no existe." };
    }

    target.members = Array.isArray(target.members) ? target.members : [];
    if (target.members.length >= CLAN_CONFIG.maxMembers) {
        return { ok: false, error: "Ese clan ya alcanzó el límite de miembros." };
    }

    const lowerAcc = String(loggedInAccount).toLowerCase();
    if (!target.members.some((m) => String(m.username || "").toLowerCase() === lowerAcc)) {
        target.members.push({ username: loggedInAccount, role: "member" });
    }

    syncPlayerClanFromRegistry();
    saveProfile();
    saveClansCache();
    sendPlayerState();

    if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({ type: "clan_join", clanId: target.id }));
    }

    broadcastMapSync({
        type: "clan_sync",
        clans: clansRegistry,
        clanChat: clanChatMessages.slice(-60)
    });

    appendSystemMessage(`🛡️ Te uniste al clan "${target.name}" [${target.tag}].`);
    return { ok: true, message: `Ahora formas parte de [${target.tag}] ${target.name}.` };
}

function leaveOrDisbandClan() {
    if (!loggedInAccount) {
        return { ok: false, error: "Inicia sesión con tu cuenta." };
    }

    const myClan = getMyClan();
    if (!myClan) {
        return { ok: false, error: "No perteneces a ningún clan." };
    }

    const idx = clansRegistry.findIndex((c) => c.id === myClan.id);
    if (idx < 0) return { ok: false, error: "Clan no encontrado." };

    const lowerAcc = String(loggedInAccount).toLowerCase();
    const isLeader = String(myClan.leader || "").toLowerCase() === lowerAcc;
    const otherMembers = (myClan.members || []).filter(
        (m) => String(m.username || "").toLowerCase() !== lowerAcc
    );

    if (isLeader && otherMembers.length === 0) {
        clansRegistry.splice(idx, 1);
        appendSystemMessage(`🛡️ Disolviste el clan "${myClan.name}" [${myClan.tag}].`);
    } else if (isLeader) {
        const nextOfficer = otherMembers.find((m) => m.role === "officer") || otherMembers[0];
        nextOfficer.role = "leader";
        myClan.leader = nextOfficer.username;
        myClan.members = otherMembers;
        appendSystemMessage(
            `🛡️ Saliste de "${myClan.name}" [${myClan.tag}]. Nuevo líder: ${nextOfficer.username}.`
        );
    } else {
        myClan.members = otherMembers;
        appendSystemMessage(`🛡️ Saliste del clan "${myClan.name}" [${myClan.tag}].`);
    }

    syncPlayerClanFromRegistry();
    saveProfile();
    saveClansCache();
    sendPlayerState();

    if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({ type: "clan_leave", clanId: myClan.id }));
    }

    broadcastMapSync({
        type: "clan_sync",
        clans: clansRegistry,
        clanChat: clanChatMessages.slice(-60)
    });

    return { ok: true, message: "Actualizaste tu estado de clan." };
}

function toggleClanMemberRole(targetUsername) {
    const myClan = getMyClan();
    if (!myClan || !loggedInAccount) return;

    const lowerAcc = String(loggedInAccount).toLowerCase();
    const lowerTarget = String(targetUsername || "").trim().toLowerCase();
    if (!lowerTarget || lowerTarget === lowerAcc) return;
    if (String(myClan.leader || "").toLowerCase() !== lowerAcc) return;

    const member = (myClan.members || []).find(
        (m) => String(m.username || "").toLowerCase() === lowerTarget
    );
    if (!member) return;

    member.role = member.role === "officer" ? "member" : "officer";
    saveClansCache();
    renderClanModal();

    if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(
            JSON.stringify({
                type: "clan_toggle_role",
                clanId: myClan.id,
                targetUsername: member.username
            })
        );
    }

    broadcastMapSync({
        type: "clan_sync",
        clans: clansRegistry,
        clanChat: clanChatMessages.slice(-60)
    });
}

function kickClanMember(targetUsername) {
    const myClan = getMyClan();
    if (!myClan || !loggedInAccount) return;

    const lowerAcc = String(loggedInAccount).toLowerCase();
    const lowerTarget = String(targetUsername || "").trim().toLowerCase();
    if (!lowerTarget || lowerTarget === lowerAcc) return;

    const myRole = getMyClanRole(myClan);
    const targetMember = (myClan.members || []).find(
        (m) => String(m.username || "").toLowerCase() === lowerTarget
    );
    if (!targetMember) return;

    const canKick =
        myRole === "leader" || (myRole === "officer" && targetMember.role === "member");
    if (!canKick) return;

    myClan.members = (myClan.members || []).filter(
        (m) => String(m.username || "").toLowerCase() !== lowerTarget
    );
    saveClansCache();
    renderClanModal();

    if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(
            JSON.stringify({
                type: "clan_kick",
                clanId: myClan.id,
                targetUsername: targetMember.username
            })
        );
    }

    broadcastMapSync({
        type: "clan_sync",
        clans: clansRegistry,
        clanChat: clanChatMessages.slice(-60)
    });
}