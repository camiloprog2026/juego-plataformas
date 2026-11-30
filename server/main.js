const canvas = document.getElementById("game");
const ctx = canvas ? canvas.getContext("2d") : null;

const STORAGE_KEY = "plataformas_profile_v1";
const CUSTOM_MAPS_STORAGE_KEY = "plataformas_custom_maps_v1";
const CLANS_STORAGE_KEY = "plataformas_clans_v1";
const MAP_CHANNEL_NAME = "plataformas_map_sync_v1";
const ADMIN_USERNAME = "camilo";

const CLAN_CONFIG = {
    createCostBreads: 5,
    maxTagLength: 5,
    minTagLength: 2,
    maxNameLength: 24,
    maxMembers: 25
};

const NEQUI_CONFIG = {
    phone: "313 275 7335",
    holder: "Cristian Velásquez",
    checkoutUrl: "https://checkout.nequi.wompi.co/l/4UxzTP"
};

const GEM_PACKAGES = {
    pkg_10: { id: "pkg_10", gems: 10, cop: 2000, label: "$2.000 COP → 10 💎" },
    pkg_25: { id: "pkg_25", gems: 25, cop: 4500, label: "$4.500 COP → 25 💎" },
    pkg_60: { id: "pkg_60", gems: 60, cop: 9500, label: "$9.500 COP → 60 💎" },
    pkg_120: { id: "pkg_120", gems: 120, cop: 17000, label: "$17.000 COP → 120 💎" }
};

const TITLES_CATALOG = [
    { firsts: 0, name: "Novato" },
    { firsts: 1, name: "Primerizo" },
    { firsts: 5, name: "Corredor Ágil" },
    { firsts: 15, name: "Saltador Constante" },
    { firsts: 35, name: "Cazador de Panes" },
    { firsts: 75, name: "Velocista de Sala" },
    { firsts: 150, name: "Escalador Experto" },
    { firsts: 300, name: "Acróbata de Muros" },
    { firsts: 500, name: "As del Impulso" },
    { firsts: 800, name: "Veterano de Plataformas" },
    { firsts: 1200, name: "Maestro de Péndulos" },
    { firsts: 1800, name: "Fantasma de la Casita" },
    { firsts: 2500, name: "Campeón de Sprint" },
    { firsts: 3500, name: "Guardián de Puentes" },
    { firsts: 5000, name: "Prodigio del Salto" },
    { firsts: 7500, name: "Cronómetro Viviente" },
    { firsts: 10000, name: "Escalador Maestro" },
    { firsts: 14000, name: "Dominador de Torres" },
    { firsts: 18000, name: "Soberano del Vacío" },
    { firsts: 24000, name: "Leyenda Veloz" },
    { firsts: 30000, name: "Ícono de la Arena" },
    { firsts: 35000, name: "Semidiós del First" },
    { firsts: 40000, name: "★ Maestro de los 40.000 Firsts ★", featured: true }
];

const BASE_COLORS = [
    { value: "#b46535", label: "Canela (Perrito)" },
    { value: "#4cc9f0", label: "Celeste" },
    { value: "#facc15", label: "Dorado" },
    { value: "#06d6a0", label: "Esmeralda" },
    { value: "#f472b6", label: "Rosa" },
    { value: "#a78bfa", label: "Violeta" },
    { value: "#fb923c", label: "Naranja" }
];

const BASE_HATS = [
    { value: "none", label: "Ninguno" },
    { value: "crown", label: "Corona" },
    { value: "cap", label: "Gorra" },
    { value: "antenna", label: "Antena" }
];

const BASE_ACCESSORIES = [
    { value: "none", label: "Ninguna" }
];

const SHOP_CATALOG = [
    {
        id: "color_neon_cyan",
        tab: "breads",
        currency: "breads",
        price: 2,
        kind: "color",
        value: "#00f5d4",
        name: "Cian Eléctrico",
        desc: "Color de pelaje pagado con Panes (🥖). No gasta Firsts."
    },
    {
        id: "color_crimson_rose",
        tab: "breads",
        currency: "breads",
        price: 4,
        kind: "color",
        value: "#ff2a6d",
        name: "Carmesí",
        desc: "Pelaje rojo intenso pagado con Panes (🥖)."
    },
    {
        id: "hat_visor",
        tab: "breads",
        currency: "breads",
        price: 6,
        kind: "hat",
        value: "visor",
        name: "Visor Cibernético",
        desc: "Accesorio de cabeza pagado con Panes (🥖)."
    },
    {
        id: "acc_aura_gold",
        tab: "breads",
        currency: "breads",
        price: 8,
        kind: "accessory",
        value: "aura_gold",
        name: "Aura Dorada",
        desc: "Resplandor dorado alrededor del perrito pagado con Panes (🥖)."
    },
    {
        id: "color_galaxy_pink",
        tab: "accessories",
        currency: "gems",
        price: 10,
        kind: "color",
        value: "#ff4ecd",
        name: "Neón Fucsia",
        desc: "Color especial pagado con Gemas (💎 recargables por Nequi)."
    },
    {
        id: "color_lime_volt",
        tab: "accessories",
        currency: "gems",
        price: 15,
        kind: "color",
        value: "#a3e635",
        name: "Lima Voltaje",
        desc: "Color brillante pagado con Gemas (💎 recargables por Nequi)."
    },
    {
        id: "hat_halo",
        tab: "accessories",
        currency: "gems",
        price: 20,
        kind: "hat",
        value: "halo",
        name: "Halo Celestial",
        desc: "Aro luminoso flotante pagado con Gemas (💎 recargables por Nequi)."
    },
    {
        id: "acc_aura_frost",
        tab: "accessories",
        currency: "gems",
        price: 25,
        kind: "accessory",
        value: "aura_frost",
        name: "Aura Escarcha",
        desc: "Resplandor celeste glacial pagado con Gemas (💎 recargables por Nequi)."
    }
];

const MAP_MATERIALS = {
    wood: {
        id: "wood",
        label: "Madera",
        category: "solid",
        defaultW: 80,
        defaultH: 20,
        friction: 0.3,
        restitution: 0.2,
        wallStick: true,
        canWallJump: true,
        wallSlideMaxSpeed: 135,
        wallGravityMult: 0.55,
        wallJumpVx: 138,
        wallJumpVy: 445
    },
    bone: {
        id: "bone",
        label: "Hueso 🦴",
        category: "solid",
        defaultW: 90,
        defaultH: 20,
        friction: 0.3,
        restitution: 0.0,
        wallStick: true,
        canWallJump: true,
        wallSlideMaxSpeed: 130,
        wallGravityMult: 0.52,
        wallJumpVx: 140,
        wallJumpVy: 450
    },
    chocolate: {
        id: "chocolate",
        label: "Chocolate 🍫",
        category: "solid",
        defaultW: 80,
        defaultH: 22,
        friction: 20,
        restitution: 0.2,
        wallStick: true,
        canWallJump: true,
        wallSlideMaxSpeed: 22,
        wallGravityMult: 0.14,
        wallJumpVx: 128,
        wallJumpVy: 435
    },
    ice: {
        id: "ice",
        label: "Hielo 🧊",
        category: "solid",
        defaultW: 80,
        defaultH: 18,
        friction: 0,
        restitution: 0.2,
        wallStick: false,
        canWallJump: false,
        wallSlideMaxSpeed: 260,
        wallGravityMult: 1.0,
        wallJumpVx: 0,
        wallJumpVy: 0
    },
    bounce: {
        id: "bounce",
        label: "Trampolín 🐾",
        category: "bounce",
        defaultW: 54,
        defaultH: 14,
        friction: 0,
        restitution: 1.2,
        bounceForce: 760
    },
    lava: {
        id: "lava",
        label: "Lava 🔥",
        category: "hazard",
        defaultW: 70,
        defaultH: 14,
        friction: 0,
        restitution: 20
    },
    spawn: {
        id: "spawn",
        label: "Inicio 🐕",
        category: "marker",
        defaultW: 28,
        defaultH: 28
    },
    bread: {
        id: "bread",
        label: "Pan 🥖",
        category: "marker",
        defaultW: 28,
        defaultH: 20
    },
    goal: {
        id: "goal",
        label: "Casita 🏠",
        category: "marker",
        defaultW: 42,
        defaultH: 54
    }
};

const GAME_MODES = {
    clasico: {
        id: "clasico",
        label: "Clásico",
        roundLimit: null,
        playerSpeed: 240,
        jumpForce: 520,
        infiniteStamina: false,
        platformSpeedMult: 1
    },
    sprint: {
        id: "sprint",
        label: "Sprint ⚡",
        roundLimit: 25,
        playerSpeed: 300,
        jumpForce: 560,
        infiniteStamina: true,
        platformSpeedMult: 1.25
    },
    guia: {
        id: "guia",
        label: "Guía 🛡️",
        roundLimit: 45,
        playerSpeed: 245,
        jumpForce: 530,
        infiniteStamina: true,
        platformSpeedMult: 1
    }
};

let currentMode = GAME_MODES.clasico;

function cloneMapSnapshot(mapObj) {
    return {
        ...mapObj,
        spawn: { ...(mapObj.spawn || { x: 80, y: 340 }) },
        goal: { ...(mapObj.goal || { x: 706, y: 326, width: 42, height: 54 }) },
        gem: { ...(mapObj.gem || { x: 400, y: 210, width: 28, height: 20 }) },
        solids: (mapObj.solids || []).map((s) => ({ ...s })),
        hazards: (mapObj.hazards || []).map((h) => ({ ...h })),
        springs: (mapObj.springs || []).map((sp) => ({ ...sp }))
    };
}

function resolveModeForRoom(roomName) {
    const normalized = String(roomName || "").toLowerCase();
    if (normalized.includes("sprint") || normalized === "sala-2") {
        return GAME_MODES.sprint;
    }
    if (normalized.includes("guia") || normalized.includes("chaman") || normalized === "sala-3") {
        return GAME_MODES.guia;
    }
    return GAME_MODES.clasico;
}

function createCleanGuestProfile(socketId = null) {
    return {
        username: socketId ? `Perrito_${socketId}` : "Invitado",
        color: "#b46535",
        hat: "none",
        equippedAccessory: "none",
        unlockedItems: [],
        firsts: 0,
        rounds: 0,
        breads: 0,
        gems: 0,
        bestTime: null,
        equippedTitle: "auto",
        clanId: null,
        clanTag: ""
    };
}

function getHighestTitleByFirsts(firsts) {
    const count = Math.max(0, Number(firsts) || 0);
    let current = TITLES_CATALOG[0];
    for (const entry of TITLES_CATALOG) {
        if (count >= entry.firsts) {
            current = entry;
        } else {
            break;
        }
    }
    return current.name;
}

function isTitleUnlockedForFirsts(titleName, firsts) {
    const count = Math.max(0, Number(firsts) || 0);
    const found = TITLES_CATALOG.find((t) => t.name === titleName);
    return Boolean(found && count >= found.firsts);
}

function resolveEquippedTitle(equippedTitle, firsts) {
    if (equippedTitle && equippedTitle !== "auto" && isTitleUnlockedForFirsts(equippedTitle, firsts)) {
        return equippedTitle;
    }
    return getHighestTitleByFirsts(firsts);
}

function isMythicTitle(titleName) {
    const found = TITLES_CATALOG.find((t) => t.name === titleName);
    return Boolean(found && found.featured);
}

function getNextTitleInfo(firsts) {
    const count = Math.max(0, Number(firsts) || 0);
    for (const entry of TITLES_CATALOG) {
        if (count < entry.firsts) {
            return {
                nextTitle: entry.name,
                requiredFirsts: entry.firsts,
                remaining: entry.firsts - count
            };
        }
    }
    return null;
}

function getColorName(hex) {
    const base = BASE_COLORS.find((c) => c.value === hex);
    if (base) return base.label;
    const shop = SHOP_CATALOG.find((s) => s.kind === "color" && s.value === hex);
    if (shop) return shop.name;
    return hex || "Canela";
}

function getHatName(hat) {
    const base = BASE_HATS.find((h) => h.value === hat);
    if (base) return base.label;
    const shop = SHOP_CATALOG.find((s) => s.kind === "hat" && s.value === hat);
    if (shop) return shop.name;
    return "Ninguno";
}

let mySocketId = null;
let loggedInAccount = null;
let globalLeaderboard = [];
let activeShopTab = "breads";
let currentNequiRef = "";
const profile = createCleanGuestProfile(null);

function isCamiloAdmin() {
    return Boolean(loggedInAccount && String(loggedInAccount).trim().toLowerCase() === ADMIN_USERNAME);
}

function generateNequiReference() {
    const userTag = (loggedInAccount || "INV")
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, "")
        .slice(0, 6)
        .padEnd(3, "X");
    const randCode = Math.floor(100000 + Math.random() * 900000);
    return `NEQUI-${userTag}-${randCode}`;
}

function saveProfile() {
    profile.equippedTitle =
        profile.equippedTitle === "auto" || isTitleUnlockedForFirsts(profile.equippedTitle, profile.firsts)
            ? profile.equippedTitle
            : "auto";

    if (loggedInAccount) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...profile, account: loggedInAccount }));
        } catch (_) { }
    } else {
        try {
            localStorage.removeItem(STORAGE_KEY);
        } catch (_) { }
    }
    updateHudSummary();
    renderRoster();
    syncAdminAndEditorUi();
    renderClanModal();
}

const hudSummary = document.getElementById("hudSummary");
const roomSelect = document.getElementById("roomSelect");
const roomCustomInput = document.getElementById("roomCustomInput");
const joinRoomBtn = document.getElementById("joinRoomBtn");
const rosterTitle = document.getElementById("rosterTitle");
const rosterList = document.getElementById("rosterList");
const chatMessages = document.getElementById("chatMessages");
const chatForm = document.getElementById("chatForm");
const chatInput = document.getElementById("chatInput");

const canvasStage = document.getElementById("canvasStage");
const fullscreenBtn = document.getElementById("fullscreenBtn");
const fullscreenIconExpand = document.getElementById("fullscreenIconExpand");
const fullscreenIconExit = document.getElementById("fullscreenIconExit");

const authModal = document.getElementById("authModal");
const openAccountBtn = document.getElementById("openAccountBtn");
const logoutTopBtn = document.getElementById("logoutTopBtn");
const authUsername = document.getElementById("authUsername");
const authPassword = document.getElementById("authPassword");
const authError = document.getElementById("authError");
const loginBtn = document.getElementById("loginBtn");
const registerBtn = document.getElementById("registerBtn");
const guestBtn = document.getElementById("guestBtn");

const profileModal = document.getElementById("profileModal");
const openProfileBtn = document.getElementById("openProfileBtn");
const closeProfileBtn = document.getElementById("closeProfileBtn");
const logoutBtn = document.getElementById("logoutBtn");
const saveProfileBtn = document.getElementById("saveProfileBtn");
const usernameInput = document.getElementById("usernameInput");
const titleSelect = document.getElementById("titleSelect");
const colorSelect = document.getElementById("colorSelect");
const hatSelect = document.getElementById("hatSelect");
const accessorySelect = document.getElementById("accessorySelect");
const statTitle = document.getElementById("statTitle");
const statBreads = document.getElementById("statBreads");
const statGems = document.getElementById("statGems");
const statFirsts = document.getElementById("statFirsts");
const statRounds = document.getElementById("statRounds");
const statBest = document.getElementById("statBest");

const shopModal = document.getElementById("shopModal");
const openShopBtn = document.getElementById("openShopBtn");
const closeShopBtn = document.getElementById("closeShopBtn");
const shopTabBreadsBtn = document.getElementById("shopTabBreadsBtn");
const shopTabAccessoriesBtn = document.getElementById("shopTabAccessoriesBtn");
const shopBreadsBalance = document.getElementById("shopBreadsBalance");
const shopGemsBalance = document.getElementById("shopGemsBalance");
const shopFirstsBalance = document.getElementById("shopFirstsBalance");
const toggleNequiBtn = document.getElementById("toggleNequiBtn");
const nequiPanel = document.getElementById("nequiPanel");
const nequiPackageSelect = document.getElementById("nequiPackageSelect");
const nequiPackagePriceLabel = document.getElementById("nequiPackagePriceLabel");
const nequiTargetPhone = document.getElementById("nequiTargetPhone");
const nequiTargetHolder = document.getElementById("nequiTargetHolder");
const nequiCheckoutLink = document.getElementById("nequiCheckoutLink");
const nequiOrderRef = document.getElementById("nequiOrderRef");
const nequiReceiptInput = document.getElementById("nequiReceiptInput");
const confirmNequiPaymentBtn = document.getElementById("confirmNequiPaymentBtn");
const shopNotice = document.getElementById("shopNotice");
const shopList = document.getElementById("shopList");

const inspectModal = document.getElementById("inspectModal");
const closeInspectBtn = document.getElementById("closeInspectBtn");
const inspectName = document.getElementById("inspectName");
const inspectAccountType = document.getElementById("inspectAccountType");
const inspectRankTitle = document.getElementById("inspectRankTitle");
const inspectFirsts = document.getElementById("inspectFirsts");
const inspectRounds = document.getElementById("inspectRounds");
const inspectBest = document.getElementById("inspectBest");
const inspectColorLabel = document.getElementById("inspectColorLabel");
const inspectHatLabel = document.getElementById("inspectHatLabel");

const titlesModal = document.getElementById("titlesModal");
const openTitlesBtn = document.getElementById("openTitlesBtn");
const closeTitlesBtn = document.getElementById("closeTitlesBtn");
const titlesList = document.getElementById("titlesList");
const titlesProgressSummary = document.getElementById("titlesProgressSummary");

const rankingModal = document.getElementById("rankingModal");
const openRankingBtn = document.getElementById("openRankingBtn");
const closeRankingBtn = document.getElementById("closeRankingBtn");
const rankingMyPosition = document.getElementById("rankingMyPosition");
const rankingGapInfo = document.getElementById("rankingGapInfo");
const rankingList = document.getElementById("rankingList");

const openNequiAdminBtn = document.getElementById("openNequiAdminBtn");
const nequiAdminModal = document.getElementById("nequiAdminModal");
const nequiAdminList = document.getElementById("nequiAdminList");
const nequiAdminNotice = document.getElementById("nequiAdminNotice");
const refreshNequiAdminBtn = document.getElementById("refreshNequiAdminBtn");
const closeNequiAdminBtn = document.getElementById("closeNequiAdminBtn");

let pendingNequiOrdersState = [];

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
    syncPlayerClanFromRegistry();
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
    const byId = findClanById(profile.clanId);
    if (byId && byId.members.some((m) => m.username === loggedInAccount)) {
        return byId;
    }
    return findClanByMember(loggedInAccount);
}

function getMyClanRole(clanObj = getMyClan()) {
    if (!clanObj || !loggedInAccount) return null;
    const found = (clanObj.members || []).find((m) => m.username === loggedInAccount);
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

    if (!target.members.some((m) => m.username === loggedInAccount)) {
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

    const isLeader = myClan.leader === loggedInAccount;
    const otherMembers = (myClan.members || []).filter((m) => m.username !== loggedInAccount);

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
    if (!myClan || myClan.leader !== loggedInAccount) return;
    if (!targetUsername || targetUsername === loggedInAccount) return;

    const member = (myClan.members || []).find((m) => m.username === targetUsername);
    if (!member) return;

    member.role = member.role === "officer" ? "member" : "officer";
    saveClansCache();
    renderClanModal();
    broadcastMapSync({
        type: "clan_sync",
        clans: clansRegistry,
        clanChat: clanChatMessages.slice(-60)
    });
}

function kickClanMember(targetUsername) {
    const myClan = getMyClan();
    if (!myClan || !targetUsername || targetUsername === loggedInAccount) return;

    const myRole = getMyClanRole(myClan);
    const targetMember = (myClan.members || []).find((m) => m.username === targetUsername);
    if (!targetMember) return;

    const canKick =
        myRole === "leader" || (myRole === "officer" && targetMember.role === "member");
    if (!canKick) return;

    myClan.members = (myClan.members || []).filter((m) => m.username !== targetUsername);
    saveClansCache();
    renderClanModal();
    broadcastMapSync({
        type: "clan_sync",
        clans: clansRegistry,
        clanChat: clanChatMessages.slice(-60)
    });
}

function renderPendingNequiOrders(orders = null) {
    if (Array.isArray(orders)) {
        pendingNequiOrdersState = isCamiloAdmin() ? orders : [];
    } else if (!isCamiloAdmin()) {
        pendingNequiOrdersState = [];
    }

    if (openNequiAdminBtn) {
        const showBtn = isCamiloAdmin();
        openNequiAdminBtn.style.display = showBtn ? "inline-block" : "none";
        openNequiAdminBtn.textContent = `Pagos Nequi (${pendingNequiOrdersState.length})`;
    }

    if (!nequiAdminList) return;
    nequiAdminList.innerHTML = "";

    if (!isCamiloAdmin()) {
        nequiAdminList.innerHTML =
            '<div style="color:#f87171;font-size:13px;padding:8px;">Solo la cuenta "camilo" puede validar pagos Nequi.</div>';
        return;
    }

    if (pendingNequiOrdersState.length === 0) {
        nequiAdminList.innerHTML =
            '<div style="color:#94a3b8;font-size:13px;padding:8px;">No hay pagos Nequi pendientes por revisar.</div>';
        return;
    }

    for (const order of pendingNequiOrdersState) {
        const card = document.createElement("div");
        card.className = "admin-order-card";
        card.innerHTML = `
            <div class="admin-order-top">
                <span>Jugador: <strong style="color:#38bdf8;">${order.username}</strong></span>
                <span style="color:#facc15;">$${Number(order.cop || 0).toLocaleString("es-CO")} COP → ${order.gems} 💎</span>
            </div>
            <div>Comprobante: <strong>${order.receiptCode}</strong> • Ref: <span>${order.orderId}</span></div>
            <div style="color:#94a3b8;font-size:11px;">${order.createdAt ? new Date(order.createdAt).toLocaleString("es-CO") : ""}</div>
            <div class="admin-order-actions">
                <button type="button" class="reject-btn" data-action="reject">Rechazar</button>
                <button type="button" class="approve-btn" data-action="approve">Aprobar (+${order.gems} 💎)</button>
            </div>
        `;

        card.querySelector('[data-action="approve"]').addEventListener("click", () => {
            if (socket && socket.readyState === WebSocket.OPEN) {
                socket.send(
                    JSON.stringify({
                        type: "moderate_nequi_order",
                        orderKey: order.orderKey,
                        decision: "approve"
                    })
                );
            }
        });

        card.querySelector('[data-action="reject"]').addEventListener("click", () => {
            if (socket && socket.readyState === WebSocket.OPEN) {
                socket.send(
                    JSON.stringify({
                        type: "moderate_nequi_order",
                        orderKey: order.orderKey,
                        decision: "reject"
                    })
                );
            }
        });

        nequiAdminList.appendChild(card);
    }
}

if (openNequiAdminBtn) {
    openNequiAdminBtn.addEventListener("click", () => {
        if (!isCamiloAdmin()) return;
        if (socket && socket.readyState === WebSocket.OPEN) {
            socket.send(JSON.stringify({ type: "get_pending_nequi_orders" }));
        }
        renderPendingNequiOrders();
        if (nequiAdminModal) nequiAdminModal.classList.add("open");
    });
}

if (refreshNequiAdminBtn) {
    refreshNequiAdminBtn.addEventListener("click", () => {
        if (socket && socket.readyState === WebSocket.OPEN) {
            socket.send(JSON.stringify({ type: "get_pending_nequi_orders" }));
        }
    });
}

if (closeNequiAdminBtn) {
    closeNequiAdminBtn.addEventListener("click", () => {
        if (nequiAdminModal) nequiAdminModal.classList.remove("open");
    });
}

let currentRoom = "sala-1";
let currentGuideId = null;
let netStatus = "Conectando...";
let socket = null;
let pseudoFullscreenActive = false;

let mapSyncChannel = null;
try {
    if (typeof BroadcastChannel !== "undefined") {
        mapSyncChannel = new BroadcastChannel(MAP_CHANNEL_NAME);
    }
} catch (_) { }

// --- Estado del Editor, Mis Mapas y Moderación por Sala ---
let editorActive = false;
let activeTool = "bone";
let editorDraft = null;
let myCreatedMaps = [];
let pendingMapsQueue = [];
let approvedCustomMaps = [];
let isDraggingEditor = false;
let dragStartWorld = null;
let dragCurrentWorld = null;

function ensureFullscreenStyles() {
    if (document.getElementById("cleanFullscreenAndStudioStyle")) return;
    const style = document.createElement("style");
    style.id = "cleanFullscreenAndStudioStyle";
    style.textContent = `
    #canvasStage {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #141b26;
      border-radius: 10px;
      overflow: hidden;
    }
    #canvasStage #game {
      display: block;
      width: 100%;
      max-width: 100%;
      height: auto;
      aspect-ratio: 800 / 450;
    }
    #canvasStage:fullscreen,
    #canvasStage.pseudo-fullscreen {
      position: fixed;
      inset: 0;
      width: 100vw;
      height: 100vh;
      max-width: none;
      border-radius: 0;
      z-index: 9999;
      background: #0b1018;
    }
    #canvasStage:fullscreen #game,
    #canvasStage.pseudo-fullscreen #game {
      width: min(100vw, calc(100vh * (800 / 450)));
      height: min(100vh, calc(100vw * (450 / 800)));
      max-width: 100vw;
      max-height: 100vh;
    }
    body.is-game-fullscreen #mapStudioBar,
    body.is-game-fullscreen #rightColumn {
      display: none !important;
    }
    #mapStudioBar {
      margin-top: 0;
      padding: 10px 12px;
      background: #111827;
      border: 1px solid #263248;
      border-radius: 8px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      color: #e2e8f0;
      font-size: 12px;
    }
    .studio-top-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .studio-controls-group {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
    }
    .studio-btn {
      padding: 6px 10px;
      border-radius: 7px;
      border: 1px solid #334155;
      background: #1e293b;
      color: #f8fafc;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.15s ease, border-color 0.15s ease;
    }
    .studio-btn:hover {
      background: #283548;
      border-color: #475569;
    }
    .studio-btn.primary {
      background: #0284c7;
      border-color: #38bdf8;
      color: #ffffff;
    }
    .studio-btn.admin {
      background: #451a03;
      border-color: #f59e0b;
      color: #fde68a;
    }
    .studio-btn.success {
      background: #065f46;
      border-color: #10b981;
      color: #ecfdf5;
    }
    .studio-btn.warn {
      background: #854d0e;
      border-color: #eab308;
      color: #fef9c3;
    }
    .studio-select, .studio-input {
      padding: 6px 9px;
      border-radius: 7px;
      border: 1px solid #334155;
      background: #1e293b;
      color: #f8fafc;
      font-size: 12px;
    }
    .studio-tools-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
      padding-top: 8px;
      border-top: 1px solid #1e293b;
    }
    .tool-chip {
      padding: 5px 9px;
      border-radius: 6px;
      border: 1px solid #334155;
      background: #1e293b;
      color: #e2e8f0;
      font-size: 11px;
      font-weight: 600;
      cursor: pointer;
    }
    .tool-chip.active {
      background: #0284c7;
      border-color: #7dd3fc;
      color: #ffffff;
    }
    .studio-mod-box, .studio-subpanel {
      display: none;
      flex-direction: column;
      gap: 6px;
      padding-top: 8px;
      border-top: 1px dashed #d97706;
    }
    .studio-subpanel {
      border-top: 1px solid #263248;
    }
    .studio-mod-box.open, .studio-subpanel.open {
      display: flex;
    }
    .pending-map-card, .my-map-card {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
      padding: 7px 10px;
      border-radius: 7px;
      background: #1e293b;
      border: 1px solid #334155;
    }
    .map-status-badge {
      padding: 2px 7px;
      border-radius: 999px;
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
    }
    .map-status-pending { background: #78350f; color: #fde68a; }
    .map-status-approved { background: #064e3b; color: #6ee7b7; }
    .map-status-rejected { background: #7f1d1d; color: #fca5a5; }
    .map-status-draft { background: #1e3a8a; color: #93c5fd; }
  `;
    document.head.appendChild(style);
}

function dockRosterBelowMapStudio(studioBar) {
    const rightCol = document.getElementById("rightColumn");
    const rosterPanel =
        document.getElementById("rosterPanel") ||
        (document.getElementById("rosterList") && document.getElementById("rosterList").closest("aside, div"));

    if (!rightCol || !studioBar) return;

    studioBar.style.marginTop = "0";
    rightCol.prepend(studioBar);

    if (rosterPanel) {
        rosterPanel.style.marginTop = "0";
        studioBar.insertAdjacentElement("afterend", rosterPanel);
    }
}

function getAvailableRoomTargets() {
    const baseRooms = [
        { value: "all", label: "🌐 Todas las salas" },
        { value: "sala-1", label: "sala-1 (Clásico)" },
        { value: "sala-2", label: "sala-2 (Sprint ⚡)" },
        { value: "sala-3", label: "sala-3 (Guía 🛡️)" },
        { value: "sala-4", label: "sala-4 (Clásico)" }
    ];

    if (currentRoom && !baseRooms.some((r) => r.value === currentRoom)) {
        baseRooms.push({ value: currentRoom, label: `${currentRoom} (Sala actual)` });
    }
    return baseRooms;
}

function getRoomTargetLabel(targetRoom) {
    if (!targetRoom || targetRoom === "all") return "Todas las salas";
    const found = getAvailableRoomTargets().find((r) => r.value === targetRoom);
    return found ? found.label : targetRoom;
}

function isMapAllowedInRoom(mapObj, roomName) {
    if (!mapObj) return false;
    const target = mapObj.targetRoom || "all";
    return target === "all" || target === roomName;
}

function loadCustomMapsCache() {
    try {
        const raw = localStorage.getItem(CUSTOM_MAPS_STORAGE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.pending)) {
            pendingMapsQueue = parsed.pending;
        }
        if (Array.isArray(parsed.approved)) {
            approvedCustomMaps = parsed.approved;
        }
        if (Array.isArray(parsed.mine)) {
            myCreatedMaps = parsed.mine;
        }
    } catch (_) { }
}

function saveCustomMapsCache() {
    try {
        localStorage.setItem(
            CUSTOM_MAPS_STORAGE_KEY,
            JSON.stringify({
                pending: pendingMapsQueue,
                approved: approvedCustomMaps,
                mine: myCreatedMaps
            })
        );
    } catch (_) { }
}

function broadcastMapSync(payload) {
    saveCustomMapsCache();
    if (mapSyncChannel) {
        try {
            mapSyncChannel.postMessage(payload);
        } catch (_) { }
    }
}

function getCurrentPlayerIdentity() {
    return loggedInAccount || profile.username || "Invitado";
}

function upsertMyCreatedMap(mapObj) {
    if (!mapObj || !mapObj.id) return;
    const idx = myCreatedMaps.findIndex((m) => m.id === mapObj.id);
    const copy = cloneMapSnapshot({
        ...mapObj,
        author: mapObj.author || getCurrentPlayerIdentity()
    });
    if (idx >= 0) {
        myCreatedMaps[idx] = copy;
    } else {
        myCreatedMaps.unshift(copy);
    }
    saveCustomMapsCache();
    renderMyMapsList();
}

function createEmptyDraftMap(title = "Mapa de Perrito") {
    return {
        id: `map_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        name: title,
        author: getCurrentPlayerIdentity(),
        status: "draft",
        targetRoom: currentRoom || "sala-1",
        spawn: { x: 80, y: 340 },
        goal: { x: 706, y: 326, width: 42, height: 54 },
        gem: { x: 400, y: 210, width: 28, height: 20 },
        solids: [
            { x: 0, y: 380, width: 800, height: 70, material: "wood" },
            { x: 250, y: 260, width: 110, height: 20, material: "bone" },
            { x: 460, y: 230, width: 100, height: 22, material: "chocolate" },
            { x: 580, y: 310, width: 90, height: 18, material: "ice" }
        ],
        hazards: [
            { x: 375, y: 368, width: 70, height: 12, material: "lava" }
        ],
        springs: [
            { x: 170, y: 366, width: 54, height: 14, material: "bounce", bounceForce: 760 }
        ]
    };
}

function ensureEditorBarUi() {
    ensureFullscreenStyles();
    if (document.getElementById("mapStudioBar")) return;

    const bar = document.createElement("div");
    bar.id = "mapStudioBar";

    const topRow = document.createElement("div");
    topRow.className = "studio-top-row";

    const leftGroup = document.createElement("div");
    leftGroup.className = "studio-controls-group";

    const toggleEditorBtn = document.createElement("button");
    toggleEditorBtn.type = "button";
    toggleEditorBtn.id = "toggleEditorBtn";
    toggleEditorBtn.className = "studio-btn";
    toggleEditorBtn.textContent = "🗺️ Crear Mapa";

    const myMapsBtn = document.createElement("button");
    myMapsBtn.type = "button";
    myMapsBtn.id = "openMyMapsBtn";
    myMapsBtn.className = "studio-btn";
    myMapsBtn.textContent = "📂 Mis Mapas";

    const reviewBtn = document.createElement("button");
    reviewBtn.type = "button";
    reviewBtn.id = "openReviewMapsBtn";
    reviewBtn.className = "studio-btn admin";
    reviewBtn.textContent = "🛡️ Aprobar Mapas (Camilo)";
    reviewBtn.style.display = "none";

    const mapSelector = document.createElement("select");
    mapSelector.id = "customMapPlaySelect";
    mapSelector.className = "studio-select";

    const playSelectedMapBtn = document.createElement("button");
    playSelectedMapBtn.type = "button";
    playSelectedMapBtn.id = "playSelectedMapBtn";
    playSelectedMapBtn.className = "studio-btn primary";
    playSelectedMapBtn.textContent = "▶ Cargar Mapa";

    leftGroup.appendChild(toggleEditorBtn);
    leftGroup.appendChild(myMapsBtn);
    leftGroup.appendChild(reviewBtn);
    leftGroup.appendChild(mapSelector);
    leftGroup.appendChild(playSelectedMapBtn);

    const statusSpan = document.createElement("span");
    statusSpan.id = "mapStudioStatus";
    statusSpan.style.cssText = "color:#94a3b8;font-size:11px;";
    statusSpan.textContent = "Wall jump estilo Transformice • Chocolate • Hielo.";

    topRow.appendChild(leftGroup);
    topRow.appendChild(statusSpan);
    bar.appendChild(topRow);

    const myMapsPanel = document.createElement("div");
    myMapsPanel.id = "myMapsPanel";
    myMapsPanel.className = "studio-subpanel";

    const myMapsHeader = document.createElement("div");
    myMapsHeader.style.cssText = "display:flex;justify-content:space-between;align-items:center;";
    const myMapsTitle = document.createElement("strong");
    myMapsTitle.style.cssText = "color:#38bdf8;font-size:12px;";
    myMapsTitle.textContent = "Mis Mapas Creados";

    const closeMyMapsBtn = document.createElement("button");
    closeMyMapsBtn.type = "button";
    closeMyMapsBtn.className = "studio-btn";
    closeMyMapsBtn.textContent = "Cerrar";
    closeMyMapsBtn.addEventListener("click", () => {
        myMapsPanel.classList.remove("open");
    });

    myMapsHeader.appendChild(myMapsTitle);
    myMapsHeader.appendChild(closeMyMapsBtn);
    myMapsPanel.appendChild(myMapsHeader);

    const myMapsListEl = document.createElement("div");
    myMapsListEl.id = "myMapsList";
    myMapsListEl.style.cssText = "display:flex;flex-direction:column;gap:6px;max-height:170px;overflow-y:auto;";
    myMapsPanel.appendChild(myMapsListEl);
    bar.appendChild(myMapsPanel);

    const toolsPanel = document.createElement("div");
    toolsPanel.id = "editorToolsPanel";
    toolsPanel.className = "studio-tools-row";
    toolsPanel.style.display = "none";

    const nameInput = document.createElement("input");
    nameInput.type = "text";
    nameInput.id = "editorMapNameInput";
    nameInput.className = "studio-input";
    nameInput.placeholder = "Nombre de tu mapa...";
    nameInput.maxLength = 32;
    nameInput.style.width = "160px";

    const toolButtonsRow = document.createElement("div");
    toolButtonsRow.className = "studio-controls-group";

    const toolsOrder = [
        { id: "wood", text: "🪵 Madera" },
        { id: "bone", text: "🦴 Hueso" },
        { id: "chocolate", text: "🍫 Chocolate" },
        { id: "ice", text: "🧊 Hielo" },
        { id: "bounce", text: "🐾 Trampolín" },
        { id: "lava", text: "🔥 Lava" },
        { id: "spawn", text: "🐕 Inicio" },
        { id: "bread", text: "🥖 Pan" },
        { id: "goal", text: "🏠 Casita" },
        { id: "erase", text: "🧹 Borrar" }
    ];

    for (const t of toolsOrder) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "tool-chip";
        btn.dataset.tool = t.id;
        btn.textContent = t.text;
        btn.addEventListener("click", () => {
            activeTool = t.id;
            highlightActiveToolButton();
        });
        toolButtonsRow.appendChild(btn);
    }

    const saveDraftBtn = document.createElement("button");
    saveDraftBtn.type = "button";
    saveDraftBtn.id = "editorSaveDraftBtn";
    saveDraftBtn.className = "studio-btn";
    saveDraftBtn.textContent = "💾 Guardar en Mis Mapas";

    const testPlayBtn = document.createElement("button");
    testPlayBtn.type = "button";
    testPlayBtn.id = "editorTestBtn";
    testPlayBtn.className = "studio-btn success";
    testPlayBtn.textContent = "🧪 Probar";

    const submitMapBtn = document.createElement("button");
    submitMapBtn.type = "button";
    submitMapBtn.id = "editorSubmitBtn";
    submitMapBtn.className = "studio-btn warn";
    submitMapBtn.textContent = "📨 Enviar a Camilo";

    const clearDraftBtn = document.createElement("button");
    clearDraftBtn.type = "button";
    clearDraftBtn.id = "editorResetBtn";
    clearDraftBtn.className = "studio-btn";
    clearDraftBtn.textContent = "↺ Reiniciar";

    toolsPanel.appendChild(nameInput);
    toolsPanel.appendChild(toolButtonsRow);
    toolsPanel.appendChild(saveDraftBtn);
    toolsPanel.appendChild(testPlayBtn);
    toolsPanel.appendChild(submitMapBtn);
    toolsPanel.appendChild(clearDraftBtn);
    bar.appendChild(toolsPanel);

    const moderationPanel = document.createElement("div");
    moderationPanel.id = "camiloModerationPanel";
    moderationPanel.className = "studio-mod-box";

    const modHeader = document.createElement("div");
    modHeader.style.cssText = "display:flex;justify-content:space-between;align-items:center;";
    const modTitle = document.createElement("strong");
    modTitle.style.cssText = "color:#fbbf24;font-size:12px;";
    modTitle.textContent = "Moderación de Mapas — Elige la sala destino (Solo Camilo)";

    const closeModBtn = document.createElement("button");
    closeModBtn.type = "button";
    closeModBtn.className = "studio-btn";
    closeModBtn.textContent = "Cerrar";
    closeModBtn.addEventListener("click", () => {
        moderationPanel.classList.remove("open");
    });

    modHeader.appendChild(modTitle);
    modHeader.appendChild(closeModBtn);
    moderationPanel.appendChild(modHeader);

    const pendingListEl = document.createElement("div");
    pendingListEl.id = "pendingMapsList";
    pendingListEl.style.cssText = "display:flex;flex-direction:column;gap:6px;max-height:190px;overflow-y:auto;";
    moderationPanel.appendChild(pendingListEl);

    bar.appendChild(moderationPanel);

    const rightCol = document.getElementById("rightColumn");
    if (rightCol) {
        rightCol.prepend(bar);
    } else if (canvasStage && canvasStage.parentNode) {
        canvasStage.parentNode.insertBefore(bar, canvasStage.nextSibling);
    }
    dockRosterBelowMapStudio(bar);

    toggleEditorBtn.addEventListener("click", () => {
        setEditorMode(!editorActive);
    });

    myMapsBtn.addEventListener("click", () => {
        myMapsPanel.classList.toggle("open");
        renderMyMapsList();
    });

    reviewBtn.addEventListener("click", () => {
        if (!isCamiloAdmin()) {
            updateStudioStatus("Solo la cuenta 'camilo' puede aprobar o rechazar mapas.");
            return;
        }
        moderationPanel.classList.toggle("open");
        renderPendingMapsForCamilo();
    });

    playSelectedMapBtn.addEventListener("click", () => {
        const val = mapSelector.value;
        if (!val || val === "__base__") {
            loadMap(0);
            return;
        }
        const rotation = getActiveRotationMaps(currentRoom);
        const foundIdx = rotation.findIndex((m) => m.id === val);
        if (foundIdx >= 0) {
            setEditorMode(false);
            currentMapIndex = foundIdx;
            applyWorldData(rotation[foundIdx], `Mapa aprobado: ${rotation[foundIdx].name}`);
            return;
        }
        const anyApproved = approvedCustomMaps.find((m) => m.id === val);
        if (anyApproved) {
            setEditorMode(false);
            loadCustomMapData(anyApproved, `Vista previa: ${anyApproved.name} (${getRoomTargetLabel(anyApproved.targetRoom)})`);
        }
    });

    saveDraftBtn.addEventListener("click", () => {
        if (!editorDraft) return;
        editorDraft.name = ((nameInput.value || "").trim() || editorDraft.name || "Mapa sin título").slice(0, 32);
        editorDraft.author = getCurrentPlayerIdentity();
        editorDraft.status = editorDraft.status === "approved" ? "approved" : "draft";
        upsertMyCreatedMap(editorDraft);
        updateStudioStatus(`"${editorDraft.name}" guardado en Mis Mapas.`);
    });

    testPlayBtn.addEventListener("click", () => {
        if (!editorDraft) return;
        editorDraft.name = (nameInput.value || "").trim() || editorDraft.name || "Mapa de Prueba";
        editorDraft.author = getCurrentPlayerIdentity();
        upsertMyCreatedMap({ ...editorDraft, status: editorDraft.status || "draft" });
        setEditorMode(false);
        loadCustomMapData(editorDraft, `Probando mapa: ${editorDraft.name}`);
    });

    submitMapBtn.addEventListener("click", () => {
        submitDraftMapForApproval();
    });

    clearDraftBtn.addEventListener("click", () => {
        editorDraft = createEmptyDraftMap("Nuevo Mapa");
        nameInput.value = editorDraft.name;
        updateStudioStatus("Plantilla reiniciada.");
    });

    if (mapSyncChannel) {
        mapSyncChannel.onmessage = (ev) => {
            const data = ev.data;
            if (!data || typeof data !== "object") return;

            if (data.type === "clan_sync") {
                if (Array.isArray(data.clans)) {
                    clansRegistry = data.clans;
                }
                if (Array.isArray(data.clanChat)) {
                    clanChatMessages = data.clanChat.slice(-60);
                }
                syncPlayerClanFromRegistry();
                saveClansCache();
                updateHudSummary();
                renderRoster();
                renderClanModal();
                return;
            }

            loadCustomMapsCache();

            if (data.type === "map_moderated" && data.decision === "approve" && data.map) {
                const exists = approvedCustomMaps.some((m) => m.id === data.map.id);
                if (!exists) {
                    approvedCustomMaps.push(data.map);
                } else {
                    approvedCustomMaps = approvedCustomMaps.map((m) => (m.id === data.map.id ? data.map : m));
                }
                saveCustomMapsCache();
            }

            refreshApprovedMapSelector();
            renderMyMapsList();
            if (isCamiloAdmin()) {
                renderPendingMapsForCamilo();
            }

            if (data.type === "map_submitted" && isCamiloAdmin()) {
                updateStudioStatus(`Nuevo mapa "${data.mapName}" enviado por ${data.author} listo para revisar.`);
            } else if (data.type === "map_moderated") {
                const roomLabel = getRoomTargetLabel(data.targetRoom);
                updateStudioStatus(
                    data.decision === "approve"
                        ? `Mapa "${data.mapName}" aprobado y enviado a ${roomLabel}.`
                        : `Mapa "${data.mapName}" rechazado.`
                );

                if (data.decision === "approve" && data.map && isMapAllowedInRoom(data.map, currentRoom)) {
                    const rotation = getActiveRotationMaps(currentRoom);
                    const newIdx = rotation.findIndex((m) => m.id === data.map.id);
                    if (newIdx >= 0) {
                        setEditorMode(false);
                        currentMapIndex = newIdx;
                        applyWorldData(rotation[newIdx], `¡Camilo envió "${data.mapName}" a ${currentRoom}!`);
                    }
                }
            }
        };
    }

    highlightActiveToolButton();
    refreshApprovedMapSelector();
    renderMyMapsList();
    syncAdminAndEditorUi();
}

// --- Botón "Clanes" en la barra superior (junto a Ranking / Salir) + Modal y Ranking de Clanes ---
function ensureTopClansButton() {
    if (document.getElementById("openClansBtn")) return;

    const clanBtn = document.createElement("button");
    clanBtn.type = "button";
    clanBtn.id = "openClansBtn";
    clanBtn.textContent = "Clanes";

    if (openRankingBtn && openRankingBtn.parentNode) {
        if (logoutTopBtn && logoutTopBtn.parentNode === openRankingBtn.parentNode) {
            openRankingBtn.parentNode.insertBefore(clanBtn, logoutTopBtn);
        } else {
            openRankingBtn.insertAdjacentElement("afterend", clanBtn);
        }
    } else {
        const rightGroup = document.querySelector("#mapStudioBar .studio-controls-group");
        if (rightGroup) {
            rightGroup.appendChild(clanBtn);
        }
    }

    clanBtn.addEventListener("click", () => {
        openClanModal();
    });
}

function ensureClanModalUi() {
    if (!document.getElementById("clanSystemStyle")) {
        const style = document.createElement("style");
        style.id = "clanSystemStyle";
        style.textContent = `
          #clanModal {
            display: none;
            position: fixed;
            inset: 0;
            background: rgba(2, 6, 23, 0.82);
            z-index: 10001;
            align-items: center;
            justify-content: center;
            padding: 16px;
          }
          #clanModal.open {
            display: flex;
          }
          .clan-modal-card {
            width: min(680px, 96vw);
            max-height: 88vh;
            overflow-y: auto;
            background: #0f172a;
            border: 1px solid #334155;
            border-radius: 12px;
            padding: 16px;
            color: #f8fafc;
            display: flex;
            flex-direction: column;
            gap: 12px;
            box-shadow: 0 24px 60px rgba(0, 0, 0, 0.6);
          }
          .clan-modal-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 10px;
            padding-bottom: 10px;
            border-bottom: 1px solid #1e293b;
          }
          .clan-badge {
            display: inline-block;
            padding: 2px 7px;
            border-radius: 6px;
            font-size: 11px;
            font-weight: 800;
            background: rgba(56, 189, 248, 0.16);
            color: #7dd3fc;
            border: 1px solid rgba(56, 189, 248, 0.45);
          }
          .clan-box {
            background: #1e293b;
            border: 1px solid #334155;
            border-radius: 9px;
            padding: 12px;
            display: flex;
            flex-direction: column;
            gap: 8px;
          }
          .clan-form-grid {
            display: grid;
            grid-template-columns: 1fr 110px;
            gap: 8px;
          }
          .clan-member-row, .clan-dir-row, .clan-rank-row {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
            flex-wrap: wrap;
            padding: 8px 10px;
            border-radius: 7px;
            background: #0f172a;
            border: 1px solid #263248;
            font-size: 12px;
          }
          .clan-rank-row.top-1 {
            border-color: #eab308;
            background: rgba(234, 179, 8, 0.08);
          }
          .clan-firsts-pill {
            padding: 3px 9px;
            border-radius: 999px;
            font-weight: 800;
            font-size: 12px;
            background: rgba(250, 204, 21, 0.16);
            color: #fde047;
            border: 1px solid rgba(250, 204, 21, 0.45);
          }
          .clan-chat-feed {
            max-height: 150px;
            overflow-y: auto;
            display: flex;
            flex-direction: column;
            gap: 4px;
            padding: 8px;
            border-radius: 7px;
            background: #0b1120;
            border: 1px solid #1e293b;
            font-size: 12px;
          }
          .clan-chat-form {
            display: flex;
            gap: 6px;
          }
          .clan-feedback {
            font-size: 12px;
            min-height: 16px;
            color: #38bdf8;
          }
        `;
        document.head.appendChild(style);
    }

    if (document.getElementById("clanModal")) return;

    const modal = document.createElement("div");
    modal.id = "clanModal";
    modal.innerHTML = `
      <div class="clan-modal-card">
        <div class="clan-modal-header">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <strong style="font-size:15px;">🛡️ Clanes y Ranking de Clanes</strong>
            <span id="clanModalStatusBadge" class="clan-badge">Sin clan</span>
          </div>
          <button type="button" id="closeClanModalBtn" class="studio-btn">Cerrar</button>
        </div>
        <div id="clanFeedbackText" class="clan-feedback"></div>
        <div id="clanRankingSection" class="clan-box"></div>
        <div id="clanMySection" class="clan-box"></div>
        <div id="clanCreateOrJoinSection" class="clan-box"></div>
        <div class="clan-box">
          <strong style="font-size:13px;color:#38bdf8;">💬 Chat del Clan (o escribe /c mensaje en el chat)</strong>
          <div id="clanChatFeed" class="clan-chat-feed"></div>
          <form id="clanChatForm" class="clan-chat-form">
            <input type="text" id="clanChatInput" class="studio-input" style="flex:1;" maxlength="180" placeholder="Escribe un mensaje a tu clan..." />
            <button type="submit" class="studio-btn primary">Enviar</button>
          </form>
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    modal.addEventListener("click", (e) => {
        if (e.target === modal) modal.classList.remove("open");
    });

    document.getElementById("closeClanModalBtn").addEventListener("click", () => {
        modal.classList.remove("open");
    });

    document.getElementById("clanChatForm").addEventListener("submit", (e) => {
        e.preventDefault();
        const input = document.getElementById("clanChatInput");
        const val = input ? input.value.trim() : "";
        if (!val) return;
        sendClanChatMessage(val);
        if (input) input.value = "";
        renderClanModal();
    });
}

function setClanFeedback(msg, isError = false) {
    const el = document.getElementById("clanFeedbackText");
    if (!el) return;
    el.textContent = msg || "";
    el.style.color = isError ? "#f87171" : "#38bdf8";
}

function renderClanChatBox() {
    const feed = document.getElementById("clanChatFeed");
    if (!feed) return;
    feed.innerHTML = "";

    const myClan = getMyClan();
    if (!loggedInAccount || !myClan) {
        feed.innerHTML = '<div style="color:#94a3b8;">Únete o crea un clan con tu cuenta para chatear con tus compañeros.</div>';
        return;
    }

    const filtered = clanChatMessages.filter(
        (m) => !m.tag || m.tag.toUpperCase() === String(myClan.tag || "").toUpperCase()
    );

    if (!filtered.length) {
        feed.innerHTML = `<div style="color:#94a3b8;">Aún no hay mensajes en [${myClan.tag}]. ¡Saluda a tu clan!</div>`;
        return;
    }

    for (const msg of filtered) {
        const line = document.createElement("div");
        line.innerHTML = `<span class="clan-badge">[${msg.tag || myClan.tag}]</span> <strong>${msg.sender}:</strong> <span>${msg.text}</span>`;
        feed.appendChild(line);
    }
    feed.scrollTop = feed.scrollHeight;
}

function renderClanRankingSection(rankSection, myClan) {
    if (!rankSection) return;
    rankSection.innerHTML = "";

    const titleEl = document.createElement("div");
    titleEl.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;";
    titleEl.innerHTML = `
      <strong style="font-size:13px;color:#fde047;">🏆 Ranking de Clanes (por suma de Firsts de sus miembros)</strong>
      <span style="font-size:11px;color:#94a3b8;">Ordenado de mayor a menor Firsts</span>
    `;
    rankSection.appendChild(titleEl);

    const ranked = buildClansRanking();
    if (!ranked.length) {
        const empty = document.createElement("div");
        empty.style.cssText = "font-size:12px;color:#94a3b8;";
        empty.textContent = "Aún no hay clanes en el ranking.";
        rankSection.appendChild(empty);
        return;
    }

    ranked.forEach((c, idx) => {
        const pos = idx + 1;
        const isMyClan = Boolean(myClan && myClan.id === c.id);
        const row = document.createElement("div");
        row.className = `clan-rank-row${pos === 1 ? " top-1" : ""}`;
        if (isMyClan) {
            row.style.boxShadow = "inset 0 0 0 1px rgba(56, 189, 248, 0.55)";
        }

        const medal = pos === 1 ? "🥇 #1" : pos === 2 ? "🥈 #2" : pos === 3 ? "🥉 #3" : `#${pos}`;
        const membersSummary = (c.memberBreakdown || [])
            .map((m) => `${m.username} (${m.firsts} F)`)
            .join(", ");

        const left = document.createElement("div");
        left.innerHTML = `
          <strong style="color:#f8fafc;">${medal}</strong>
          <span class="clan-badge">[${c.tag}]</span>
          <strong>${c.name}</strong>
          ${isMyClan ? '<span style="color:#38bdf8;font-size:11px;font-weight:700;">(Tu clan)</span>' : ""}
          <div style="font-size:11px;color:#94a3b8;margin-top:2px;">
            ${c.memberCount} miembro(s) • Líder: <strong>${c.leader}</strong>${membersSummary ? ` • ${membersSummary}` : ""}
          </div>
        `;

        const pill = document.createElement("span");
        pill.className = "clan-firsts-pill";
        pill.textContent = `${Number(c.totalFirsts || 0).toLocaleString("es-CO")} Firsts`;

        row.appendChild(left);
        row.appendChild(pill);
        rankSection.appendChild(row);
    });
}

function renderClanModal() {
    ensureClanModalUi();
    const modal = document.getElementById("clanModal");
    if (!modal) return;

    const badge = document.getElementById("clanModalStatusBadge");
    const rankSection = document.getElementById("clanRankingSection");
    const mySection = document.getElementById("clanMySection");
    const dirSection = document.getElementById("clanCreateOrJoinSection");
    if (!mySection || !dirSection) return;

    const myClan = getMyClan();
    const myRole = getMyClanRole(myClan);

    if (badge) {
        badge.textContent = myClan ? `[${myClan.tag}] ${myClan.name}` : "Sin clan";
    }

    renderClanRankingSection(rankSection, myClan);

    mySection.innerHTML = "";
    dirSection.innerHTML = "";

    if (!loggedInAccount) {
        mySection.innerHTML = `
          <div style="font-size:13px;color:#cbd5e1;">
            Estás jugando como <strong>Invitado</strong>. Inicia sesión con tu cuenta para crear un clan, unirte a uno y sumar Firsts a tu clan.
          </div>
        `;
    } else if (myClan) {
        const roleLabelMap = { leader: "Líder 👑", officer: "Oficial ⭐", member: "Miembro" };
        const headerDiv = document.createElement("div");
        headerDiv.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;";
        headerDiv.innerHTML = `
          <div>
            <strong style="font-size:14px;color:#f8fafc;">[${myClan.tag}] ${myClan.name}</strong>
            <div style="font-size:11px;color:#94a3b8;">"${myClan.motto}" • Líder: <strong>${myClan.leader}</strong> • Tu rol: <strong>${roleLabelMap[myRole] || "Miembro"}</strong></div>
          </div>
        `;

        const leaveBtn = document.createElement("button");
        leaveBtn.type = "button";
        leaveBtn.className = "studio-btn";
        leaveBtn.style.cssText = "background:#7f1d1d;border-color:#ef4444;color:#fef2f2;";
        leaveBtn.textContent =
            myRole === "leader" && (myClan.members || []).length === 1
                ? "Disolver Clan"
                : "Salir del Clan";
        leaveBtn.addEventListener("click", () => {
            const res = leaveOrDisbandClan();
            setClanFeedback(res.message || res.error, !res.ok);
            renderClanModal();
        });

        headerDiv.appendChild(leaveBtn);
        mySection.appendChild(headerDiv);

        const membersTitle = document.createElement("strong");
        membersTitle.style.cssText = "font-size:12px;color:#cbd5e1;margin-top:4px;";
        membersTitle.textContent = `Miembros (${(myClan.members || []).length}/${CLAN_CONFIG.maxMembers})`;
        mySection.appendChild(membersTitle);

        for (const m of myClan.members || []) {
            const row = document.createElement("div");
            row.className = "clan-member-row";

            const left = document.createElement("span");
            left.innerHTML = `<strong>${m.username}</strong> <span style="color:#94a3b8;">(${roleLabelMap[m.role] || "Miembro"})</span>`;
            row.appendChild(left);

            const actions = document.createElement("div");
            actions.className = "studio-controls-group";

            if (myRole === "leader" && m.username !== loggedInAccount) {
                const promoteBtn = document.createElement("button");
                promoteBtn.type = "button";
                promoteBtn.className = "studio-btn";
                promoteBtn.textContent = m.role === "officer" ? "Quitar Oficial" : "Hacer Oficial";
                promoteBtn.addEventListener("click", () => toggleClanMemberRole(m.username));
                actions.appendChild(promoteBtn);
            }

            const canKickThis =
                m.username !== loggedInAccount &&
                (myRole === "leader" || (myRole === "officer" && m.role === "member"));

            if (canKickThis) {
                const kickBtn = document.createElement("button");
                kickBtn.type = "button";
                kickBtn.className = "studio-btn";
                kickBtn.textContent = "Expulsar";
                kickBtn.addEventListener("click", () => kickClanMember(m.username));
                actions.appendChild(kickBtn);
            }

            row.appendChild(actions);
            mySection.appendChild(row);
        }
    } else {
        mySection.innerHTML = `
          <div style="font-size:12px;color:#cbd5e1;">
            No estás en ningún clan. Funda uno nuevo por <strong>${CLAN_CONFIG.createCostBreads} 🥖</strong> (tienes <strong>${Number(profile.breads || 0)} 🥖</strong>) o únete a un clan existente abajo.
          </div>
          <div class="clan-form-grid">
            <input type="text" id="newClanNameInput" class="studio-input" maxlength="${CLAN_CONFIG.maxNameLength}" placeholder="Nombre del clan (ej. Perritos Pro)" />
            <input type="text" id="newClanTagInput" class="studio-input" maxlength="${CLAN_CONFIG.maxTagLength}" placeholder="TAG (2-5)" />
          </div>
          <input type="text" id="newClanMottoInput" class="studio-input" maxlength="64" placeholder="Lema o descripción del clan (opcional)" />
          <div>
            <button type="button" id="createClanSubmitBtn" class="studio-btn primary">🛡️ Fundar Clan (${CLAN_CONFIG.createCostBreads} 🥖)</button>
          </div>
        `;

        const createBtn = mySection.querySelector("#createClanSubmitBtn");
        createBtn.addEventListener("click", () => {
            const cName = mySection.querySelector("#newClanNameInput")?.value || "";
            const cTag = mySection.querySelector("#newClanTagInput")?.value || "";
            const cMotto = mySection.querySelector("#newClanMottoInput")?.value || "";
            const res = createClan(cName, cTag, cMotto);
            setClanFeedback(res.message || res.error, !res.ok);
            renderClanModal();
        });
    }

    const dirHeader = document.createElement("strong");
    dirHeader.style.cssText = "font-size:13px;color:#fbbf24;";
    dirHeader.textContent = `Clanes Disponibles (${clansRegistry.length})`;
    dirSection.appendChild(dirHeader);

    if (!clansRegistry.length) {
        const empty = document.createElement("div");
        empty.style.cssText = "font-size:12px;color:#94a3b8;";
        empty.textContent = "Aún no hay clanes creados.";
        dirSection.appendChild(empty);
    } else {
        for (const c of clansRegistry) {
            const row = document.createElement("div");
            row.className = "clan-dir-row";

            const info = document.createElement("div");
            info.innerHTML = `<span class="clan-badge">[${c.tag}]</span> <strong>${c.name}</strong> <span style="color:#94a3b8;">(${(c.members || []).length} miembros • Líder: ${c.leader})</span><div style="font-size:11px;color:#cbd5e1;">${c.motto || ""}</div>`;
            row.appendChild(info);

            const isInThisClan = Boolean(myClan && myClan.id === c.id);
            const actionBtn = document.createElement("button");
            actionBtn.type = "button";
            actionBtn.className = isInThisClan ? "studio-btn success" : "studio-btn primary";
            actionBtn.textContent = isInThisClan ? "Tu Clan" : "Unirse";
            actionBtn.disabled = !loggedInAccount || Boolean(myClan);
            if (!loggedInAccount || Boolean(myClan)) {
                actionBtn.style.opacity = isInThisClan ? "0.85" : "0.55";
            }
            actionBtn.addEventListener("click", () => {
                const res = joinClanById(c.id);
                setClanFeedback(res.message || res.error, !res.ok);
                renderClanModal();
            });
            row.appendChild(actionBtn);

            dirSection.appendChild(row);
        }
    }

    renderClanChatBox();
}

function openClanModal() {
    ensureClanModalUi();
    setClanFeedback("");
    renderClanModal();
    const modal = document.getElementById("clanModal");
    if (modal) modal.classList.add("open");
}

function renderMyMapsList() {
    const listEl = document.getElementById("myMapsList");
    if (!listEl) return;
    listEl.innerHTML = "";

    const currentAuthor = getCurrentPlayerIdentity();
    const mine = myCreatedMaps.filter(
        (m) => !m.author || m.author === currentAuthor || m.author === profile.username || m.author === loggedInAccount
    );

    if (!mine.length) {
        const empty = document.createElement("div");
        empty.style.color = "#94a3b8";
        empty.textContent = "Aún no tienes mapas guardados. Usa 'Crear Mapa' y 'Guardar en Mis Mapas' o 'Enviar a Camilo'.";
        listEl.appendChild(empty);
        return;
    }

    const statusLabels = {
        draft: { text: "Borrador", cls: "map-status-draft" },
        pending: { text: "Pendiente", cls: "map-status-pending" },
        approved: { text: "Aprobado", cls: "map-status-approved" },
        rejected: { text: "Rechazado", cls: "map-status-rejected" }
    };

    for (const m of mine) {
        const row = document.createElement("div");
        row.className = "my-map-card";

        const st = statusLabels[m.status] || statusLabels.draft;

        const info = document.createElement("div");
        info.style.cssText = "display:flex;align-items:center;gap:8px;flex-wrap:wrap;";
        const titleEl = document.createElement("strong");
        titleEl.textContent = m.name;
        const badge = document.createElement("span");
        badge.className = `map-status-badge ${st.cls}`;
        badge.textContent = st.text;
        info.appendChild(titleEl);
        info.appendChild(badge);

        if (m.status === "approved" && m.targetRoom) {
            const roomSpan = document.createElement("span");
            roomSpan.style.cssText = "font-size:11px;color:#38bdf8;";
            roomSpan.textContent = `→ ${getRoomTargetLabel(m.targetRoom)}`;
            info.appendChild(roomSpan);
        }

        const btns = document.createElement("div");
        btns.className = "studio-controls-group";

        const playBtn = document.createElement("button");
        playBtn.type = "button";
        playBtn.className = "studio-btn success";
        playBtn.textContent = "Probar";
        playBtn.addEventListener("click", () => {
            setEditorMode(false);
            loadCustomMapData(m, `Probando tu mapa: ${m.name}`);
        });

        const editBtn = document.createElement("button");
        editBtn.type = "button";
        editBtn.className = "studio-btn";
        editBtn.textContent = "Editar";
        editBtn.addEventListener("click", () => {
            editorDraft = cloneMapSnapshot(m);
            setEditorMode(true);
            const nameInput = document.getElementById("editorMapNameInput");
            if (nameInput) nameInput.value = editorDraft.name;
            updateStudioStatus(`Editando "${editorDraft.name}".`);
        });

        const resendBtn = document.createElement("button");
        resendBtn.type = "button";
        resendBtn.className = "studio-btn warn";
        resendBtn.textContent = "Enviar";
        resendBtn.addEventListener("click", () => {
            editorDraft = cloneMapSnapshot(m);
            submitDraftMapForApproval();
        });

        btns.appendChild(playBtn);
        btns.appendChild(editBtn);
        btns.appendChild(resendBtn);
        row.appendChild(info);
        row.appendChild(btns);
        listEl.appendChild(row);
    }
}

function highlightActiveToolButton() {
    const buttons = document.querySelectorAll("#editorToolsPanel .tool-chip[data-tool]");
    buttons.forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.tool === activeTool);
    });
}

function updateStudioStatus(text) {
    const el = document.getElementById("mapStudioStatus");
    if (el) el.textContent = text;
}

function syncAdminAndEditorUi() {
    const reviewBtn = document.getElementById("openReviewMapsBtn");
    const modPanel = document.getElementById("camiloModerationPanel");
    const canModerate = isCamiloAdmin();

    if (reviewBtn) {
        reviewBtn.style.display = canModerate ? "inline-block" : "none";
    }
    if (modPanel) {
        if (!canModerate) {
            modPanel.classList.remove("open");
        } else if (modPanel.classList.contains("open")) {
            renderPendingMapsForCamilo();
        }
    }
    renderMyMapsList();
    renderPendingNequiOrders();
}

function refreshApprovedMapSelector() {
    const sel = document.getElementById("customMapPlaySelect");
    if (!sel) return;
    const prev = sel.value;
    sel.innerHTML = "";

    const baseOpt = document.createElement("option");
    baseOpt.value = "__base__";
    baseOpt.textContent = `Rotación (${currentRoom})`;
    sel.appendChild(baseOpt);

    for (const m of approvedCustomMaps) {
        const opt = document.createElement("option");
        opt.value = m.id;
        const roomTag = m.targetRoom && m.targetRoom !== "all" ? ` [${m.targetRoom}]` : " [Todas]";
        opt.textContent = `★ ${m.name}${roomTag}`;
        sel.appendChild(opt);
    }

    if (Array.from(sel.options).some((o) => o.value === prev)) {
        sel.value = prev;
    }
}

function setEditorMode(enabled) {
    editorActive = Boolean(enabled);
    isDraggingEditor = false;
    dragStartWorld = null;
    dragCurrentWorld = null;

    const toolsPanel = document.getElementById("editorToolsPanel");
    const nameInput = document.getElementById("editorMapNameInput");
    const toggleBtn = document.getElementById("toggleEditorBtn");

    if (editorActive && !editorDraft) {
        editorDraft = createEmptyDraftMap("Mapa de Perrito");
    }
    if (nameInput && editorDraft) {
        nameInput.value = editorDraft.name || "";
    }
    if (toolsPanel) {
        toolsPanel.style.display = editorActive ? "flex" : "none";
    }
    if (toggleBtn) {
        toggleBtn.classList.toggle("primary", editorActive);
    }

    updateStudioStatus(
        editorActive
            ? "Editor activo: arrastra para crear bloques/zonas o clic para ubicar Inicio/Pan/Casita."
            : "Wall jump estilo Transformice • Chocolate • Hielo."
    );
}

function submitDraftMapForApproval() {
    if (!editorDraft) return;
    const nameInput = document.getElementById("editorMapNameInput");
    const cleanName = ((nameInput ? nameInput.value : "") || editorDraft.name || "Mapa sin título")
        .trim()
        .slice(0, 32);

    if (!editorDraft.goal || !editorDraft.gem || !editorDraft.spawn) {
        updateStudioStatus("El mapa debe tener Inicio 🐕, Pan 🥖 y Casita 🏠.");
        return;
    }

    const authorName = getCurrentPlayerIdentity();
    const submission = {
        id: editorDraft.id && String(editorDraft.id).startsWith("custom_")
            ? editorDraft.id
            : `custom_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
        name: cleanName,
        author: authorName,
        authorAccount: loggedInAccount || null,
        status: "pending",
        targetRoom: editorDraft.targetRoom || currentRoom || "sala-1",
        submittedAt: new Date().toISOString(),
        spawn: { ...editorDraft.spawn },
        goal: { ...editorDraft.goal },
        gem: { ...editorDraft.gem },
        solids: (editorDraft.solids || []).map((s) => ({ ...s })),
        hazards: (editorDraft.hazards || []).map((h) => ({ ...h })),
        springs: (editorDraft.springs || []).map((sp) => ({ ...sp }))
    };

    editorDraft.id = submission.id;
    editorDraft.name = cleanName;
    editorDraft.status = "pending";

    upsertMyCreatedMap(submission);

    const existingPendingIdx = pendingMapsQueue.findIndex((m) => m.id === submission.id);
    if (existingPendingIdx >= 0) {
        pendingMapsQueue[existingPendingIdx] = submission;
    } else {
        pendingMapsQueue.push(submission);
    }

    broadcastMapSync({
        type: "map_submitted",
        mapId: submission.id,
        mapName: cleanName,
        author: authorName
    });

    if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({ type: "submit_custom_map", map: submission }));
    }

    updateStudioStatus(`Mapa "${cleanName}" enviado. Esperando aprobación de Camilo.`);
    appendSystemMessage(`🗺️ Mapa "${cleanName}" enviado a revisión de Camilo.`);

    if (isCamiloAdmin()) {
        renderPendingMapsForCamilo();
    }
}

function approveMapById(mapId, targetRoom = "all") {
    if (!isCamiloAdmin()) {
        updateStudioStatus("Acción denegada: solo la cuenta 'camilo' puede aprobar mapas.");
        return;
    }

    const chosenRoom = String(targetRoom || "all").trim() || "all";

    if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(
            JSON.stringify({
                type: "moderate_custom_map",
                mapId,
                decision: "approve",
                targetRoom: chosenRoom
            })
        );
    }

    const idx = pendingMapsQueue.findIndex((m) => m.id === mapId);
    if (idx >= 0) {
        const [approved] = pendingMapsQueue.splice(idx, 1);
        approved.status = "approved";
        approved.approvedBy = ADMIN_USERNAME;
        approved.targetRoom = chosenRoom;

        const appIdx = approvedCustomMaps.findIndex((m) => m.id === approved.id);
        if (appIdx >= 0) {
            approvedCustomMaps[appIdx] = approved;
        } else {
            approvedCustomMaps.push(approved);
        }

        const mineIdx = myCreatedMaps.findIndex((m) => m.id === approved.id);
        if (mineIdx >= 0) {
            myCreatedMaps[mineIdx].status = "approved";
            myCreatedMaps[mineIdx].targetRoom = chosenRoom;
        }

        const roomLabel = getRoomTargetLabel(chosenRoom);

        broadcastMapSync({
            type: "map_moderated",
            mapId: approved.id,
            mapName: approved.name,
            decision: "approve",
            targetRoom: chosenRoom,
            map: approved
        });

        refreshApprovedMapSelector();
        renderPendingMapsForCamilo();
        renderMyMapsList();
        updateStudioStatus(`Mapa "${approved.name}" aprobado y enviado a ${roomLabel}.`);
        appendSystemMessage(`✅ Camilo aprobó "${approved.name}" y lo envió a ${roomLabel}.`);

        if (isMapAllowedInRoom(approved, currentRoom)) {
            const rotation = getActiveRotationMaps(currentRoom);
            const newIdx = rotation.findIndex((m) => m.id === approved.id);
            if (newIdx >= 0) {
                setEditorMode(false);
                currentMapIndex = newIdx;
                applyWorldData(rotation[newIdx], `¡Camilo envió "${approved.name}" a ${currentRoom}!`);
            }
        }
    }
}

function rejectMapById(mapId) {
    if (!isCamiloAdmin()) {
        updateStudioStatus("Acción denegada: solo la cuenta 'camilo' puede rechazar mapas.");
        return;
    }

    if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({ type: "moderate_custom_map", mapId, decision: "reject" }));
    }

    const idx = pendingMapsQueue.findIndex((m) => m.id === mapId);
    if (idx >= 0) {
        const [rejected] = pendingMapsQueue.splice(idx, 1);

        const mineIdx = myCreatedMaps.findIndex((m) => m.id === rejected.id);
        if (mineIdx >= 0) {
            myCreatedMaps[mineIdx].status = "rejected";
        }

        broadcastMapSync({
            type: "map_moderated",
            mapId: rejected.id,
            mapName: rejected.name,
            decision: "reject"
        });

        renderPendingMapsForCamilo();
        renderMyMapsList();
        updateStudioStatus(`Mapa "${rejected.name}" rechazado por Camilo.`);
        appendSystemMessage(`❌ Camilo rechazó el mapa "${rejected.name}".`);
    }
}

function renderPendingMapsForCamilo() {
    const listEl = document.getElementById("pendingMapsList");
    if (!listEl) return;
    listEl.innerHTML = "";

    if (!isCamiloAdmin()) {
        const deny = document.createElement("div");
        deny.style.color = "#f87171";
        deny.textContent = "Solo la cuenta 'camilo' puede ver y moderar mapas pendientes.";
        listEl.appendChild(deny);
        return;
    }

    if (!pendingMapsQueue.length) {
        const empty = document.createElement("div");
        empty.style.color = "#94a3b8";
        empty.textContent = "No hay mapas pendientes de aprobación en este momento.";
        listEl.appendChild(empty);
        return;
    }

    const roomOptions = getAvailableRoomTargets();

    for (const m of pendingMapsQueue) {
        const row = document.createElement("div");
        row.className = "pending-map-card";

        const info = document.createElement("div");
        info.innerHTML = `<strong>${m.name}</strong> <span style="color:#94a3b8;font-size:11px;">por ${m.author}</span>`;

        const controls = document.createElement("div");
        controls.className = "studio-controls-group";

        const targetSelect = document.createElement("select");
        targetSelect.className = "studio-select";
        targetSelect.title = "Selecciona a qué sala enviar este mapa";

        for (const rOpt of roomOptions) {
            const opt = document.createElement("option");
            opt.value = rOpt.value;
            opt.textContent = rOpt.label;
            targetSelect.appendChild(opt);
        }
        targetSelect.value = m.targetRoom || currentRoom || "sala-1";

        const previewBtn = document.createElement("button");
        previewBtn.type = "button";
        previewBtn.className = "studio-btn";
        previewBtn.textContent = "Ver";
        previewBtn.addEventListener("click", () => {
            loadCustomMapData(m, `Revisando mapa: ${m.name} (de ${m.author})`);
        });

        const okBtn = document.createElement("button");
        okBtn.type = "button";
        okBtn.className = "studio-btn success";
        okBtn.textContent = "Aprobar y Enviar";
        okBtn.addEventListener("click", () => {
            approveMapById(m.id, targetSelect.value);
        });

        const noBtn = document.createElement("button");
        noBtn.type = "button";
        noBtn.className = "studio-btn";
        noBtn.style.cssText = "background:#7f1d1d;border-color:#ef4444;color:#fef2f2;";
        noBtn.textContent = "Rechazar";
        noBtn.addEventListener("click", () => rejectMapById(m.id));

        controls.appendChild(targetSelect);
        controls.appendChild(previewBtn);
        controls.appendChild(okBtn);
        controls.appendChild(noBtn);

        row.appendChild(info);
        row.appendChild(controls);
        listEl.appendChild(row);
    }
}

function getCanvasWorldCoords(e) {
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return { x: 0, y: 0 };
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
        x: Math.round((e.clientX - rect.left) * scaleX),
        y: Math.round((e.clientY - rect.top) * scaleY)
    };
}

function eraseAtWorldPoint(wx, wy) {
    if (!editorDraft) return;
    const hit = (box) =>
        box && wx >= box.x - 4 && wx <= box.x + box.width + 4 && wy >= box.y - 4 && wy <= box.y + box.height + 4;

    const sIdx = editorDraft.solids.findIndex(hit);
    if (sIdx >= 0) {
        editorDraft.solids.splice(sIdx, 1);
        return;
    }
    const hIdx = editorDraft.hazards.findIndex(hit);
    if (hIdx >= 0) {
        editorDraft.hazards.splice(hIdx, 1);
        return;
    }
    const spIdx = editorDraft.springs.findIndex(hit);
    if (spIdx >= 0) {
        editorDraft.springs.splice(spIdx, 1);
    }
}

function applyEditorPlacement(startPt, endPt) {
    if (!editorDraft || !canvas) return;
    const mat = MAP_MATERIALS[activeTool];

    if (activeTool === "erase") {
        eraseAtWorldPoint(endPt.x, endPt.y);
        return;
    }

    if (activeTool === "spawn") {
        const w = 28;
        const h = 28;
        editorDraft.spawn = {
            x: Math.max(0, Math.min(canvas.width - w, endPt.x - w / 2)),
            y: Math.max(36, Math.min(canvas.height - h - 10, endPt.y - h / 2))
        };
        return;
    }

    if (activeTool === "bread") {
        const w = 28;
        const h = 20;
        editorDraft.gem = {
            x: Math.max(0, Math.min(canvas.width - w, endPt.x - w / 2)),
            y: Math.max(36, Math.min(canvas.height - h - 10, endPt.y - h / 2)),
            width: w,
            height: h
        };
        return;
    }

    if (activeTool === "goal") {
        const w = 42;
        const h = 54;
        editorDraft.goal = {
            x: Math.max(0, Math.min(canvas.width - w, endPt.x - w / 2)),
            y: Math.max(36, Math.min(canvas.height - h - 10, endPt.y - h / 2)),
            width: w,
            height: h
        };
        return;
    }

    if (!mat) return;

    const rawW = Math.abs(endPt.x - startPt.x);
    const rawH = Math.abs(endPt.y - startPt.y);
    const width = rawW >= 18 ? rawW : mat.defaultW;
    const height = rawH >= 10 ? rawH : mat.defaultH;
    const x = rawW >= 18 ? Math.min(startPt.x, endPt.x) : Math.max(0, Math.min(canvas.width - width, endPt.x - width / 2));
    const y = rawH >= 10 ? Math.min(startPt.y, endPt.y) : Math.max(38, Math.min(canvas.height - height - 6, endPt.y - height / 2));

    if (mat.category === "solid") {
        editorDraft.solids.push({
            x,
            y,
            width,
            height,
            material: mat.id,
            friction: mat.friction,
            restitution: mat.restitution
        });
    } else if (mat.category === "hazard") {
        editorDraft.hazards.push({
            x,
            y,
            width,
            height,
            material: mat.id,
            friction: mat.friction,
            restitution: mat.restitution
        });
    } else if (mat.category === "bounce") {
        editorDraft.springs.push({
            x,
            y,
            width,
            height,
            material: mat.id,
            friction: mat.friction,
            restitution: mat.restitution,
            bounceForce: mat.bounceForce || 760
        });
    }
}

function syncNequiPanelUi() {
    if (nequiTargetPhone) nequiTargetPhone.textContent = NEQUI_CONFIG.phone;
    if (nequiTargetHolder) nequiTargetHolder.textContent = NEQUI_CONFIG.holder;
    if (nequiCheckoutLink) nequiCheckoutLink.href = NEQUI_CONFIG.checkoutUrl;

    const selectedPkgId = nequiPackageSelect ? nequiPackageSelect.value : "pkg_10";
    const pkg = GEM_PACKAGES[selectedPkgId] || GEM_PACKAGES.pkg_10;
    if (nequiPackagePriceLabel) {
        nequiPackagePriceLabel.textContent = pkg.label;
    }

    if (!currentNequiRef) {
        currentNequiRef = generateNequiReference();
    }
    if (nequiOrderRef) {
        nequiOrderRef.textContent = currentNequiRef;
    }
}

function isFullscreenMode() {
    return Boolean(document.fullscreenElement === canvasStage || pseudoFullscreenActive);
}

function syncFullscreenUi() {
    ensureFullscreenStyles();
    const active = isFullscreenMode();
    document.body.classList.toggle("is-game-fullscreen", active);
    if (canvasStage) {
        canvasStage.classList.toggle("pseudo-fullscreen", pseudoFullscreenActive);
    }
    if (fullscreenIconExpand) {
        fullscreenIconExpand.style.display = active ? "none" : "block";
    }
    if (fullscreenIconExit) {
        fullscreenIconExit.style.display = active ? "block" : "none";
    }
    if (fullscreenBtn) {
        const label = active ? "Salir de pantalla completa" : "Pantalla completa";
        fullscreenBtn.title = label;
        fullscreenBtn.setAttribute("aria-label", label);
    }
}

async function enterGameFullscreen() {
    if (!canvasStage) return;
    try {
        if (document.fullscreenElement !== canvasStage && canvasStage.requestFullscreen) {
            await canvasStage.requestFullscreen();
            pseudoFullscreenActive = false;
        } else {
            pseudoFullscreenActive = true;
        }
    } catch (_) {
        pseudoFullscreenActive = true;
    }
    syncFullscreenUi();
}

async function exitGameFullscreen() {
    pseudoFullscreenActive = false;
    try {
        if (document.fullscreenElement && document.exitFullscreen) {
            await document.exitFullscreen();
        }
    } catch (_) { }
    syncFullscreenUi();
}

function toggleGameFullscreen() {
    if (isFullscreenMode()) {
        exitGameFullscreen();
    } else {
        enterGameFullscreen();
    }
}

if (fullscreenBtn) {
    fullscreenBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        toggleGameFullscreen();
    });
}

document.addEventListener("fullscreenchange", () => {
    if (document.fullscreenElement !== canvasStage) {
        pseudoFullscreenActive = false;
    }
    syncFullscreenUi();
});

syncFullscreenUi();

function syncSessionButtons() {
    const isLogged = Boolean(loggedInAccount);
    if (logoutBtn) logoutBtn.style.display = isLogged ? "inline-block" : "none";
    if (logoutTopBtn) logoutTopBtn.style.display = isLogged ? "inline-block" : "none";
    if (usernameInput) usernameInput.disabled = isLogged;
    syncAdminAndEditorUi();
}

function anyModalOpen() {
    const authOpen = authModal && authModal.classList.contains("open");
    const profOpen = profileModal && profileModal.classList.contains("open");
    const inspOpen = inspectModal && inspectModal.classList.contains("open");
    const titlesOpen = titlesModal && titlesModal.classList.contains("open");
    const rankOpen = rankingModal && rankingModal.classList.contains("open");
    const shopOpen = shopModal && shopModal.classList.contains("open");
    const nequiAdminOpen = nequiAdminModal && nequiAdminModal.classList.contains("open");
    const clanOpen = document.getElementById("clanModal")?.classList.contains("open");
    const cmdOpen = document.getElementById("commandsTabModal")?.classList.contains("open");
    return Boolean(authOpen || profOpen || inspOpen || titlesOpen || rankOpen || shopOpen || nequiAdminOpen || clanOpen || cmdOpen);
}

function isShopItemEquipped(item) {
    if (!item) return false;
    if (item.kind === "color") return profile.color === item.value;
    if (item.kind === "hat") return profile.hat === item.value;
    if (item.kind === "accessory") return profile.equippedAccessory === item.value;
    return false;
}

function populateCustomizationSelects() {
    const unlockedSet = new Set(Array.isArray(profile.unlockedItems) ? profile.unlockedItems : []);

    if (colorSelect) {
        colorSelect.innerHTML = "";
        const options = [
            ...BASE_COLORS,
            ...SHOP_CATALOG
                .filter((i) => i.kind === "color" && unlockedSet.has(i.id))
                .map((i) => ({ value: i.value, label: `${i.name} (Tienda)` }))
        ];
        for (const optData of options) {
            const opt = document.createElement("option");
            opt.value = optData.value;
            opt.textContent = optData.label;
            colorSelect.appendChild(opt);
        }
        colorSelect.value = profile.color;
    }

    if (hatSelect) {
        hatSelect.innerHTML = "";
        const options = [
            ...BASE_HATS,
            ...SHOP_CATALOG
                .filter((i) => i.kind === "hat" && unlockedSet.has(i.id))
                .map((i) => ({ value: i.value, label: `${i.name} (Tienda)` }))
        ];
        for (const optData of options) {
            const opt = document.createElement("option");
            opt.value = optData.value;
            opt.textContent = optData.label;
            hatSelect.appendChild(opt);
        }
        hatSelect.value = profile.hat;
    }

    if (accessorySelect) {
        accessorySelect.innerHTML = "";
        const options = [
            ...BASE_ACCESSORIES,
            ...SHOP_CATALOG
                .filter((i) => i.kind === "accessory" && unlockedSet.has(i.id))
                .map((i) => ({ value: i.value, label: `${i.name} (Tienda)` }))
        ];
        for (const optData of options) {
            const opt = document.createElement("option");
            opt.value = optData.value;
            opt.textContent = optData.label;
            accessorySelect.appendChild(opt);
        }
        accessorySelect.value = profile.equippedAccessory || "none";
    }
}

function renderShopModal(noticeOverride = null) {
    if (!shopList) return;

    if (shopBreadsBalance) {
        shopBreadsBalance.textContent = Number(profile.breads || 0).toLocaleString("es-CO");
    }
    if (shopGemsBalance) {
        shopGemsBalance.textContent = Number(profile.gems || 0).toLocaleString("es-CO");
    }
    if (shopFirstsBalance) {
        shopFirstsBalance.textContent = Number(profile.firsts || 0).toLocaleString("es-CO");
    }

    syncNequiPanelUi();

    if (shopTabBreadsBtn && shopTabAccessoriesBtn) {
        shopTabBreadsBtn.className =
            activeShopTab === "breads" ? "shop-tab active" : "shop-tab secondary";
        shopTabAccessoriesBtn.className =
            activeShopTab === "accessories" ? "shop-tab active" : "shop-tab secondary";
    }

    if (shopNotice) {
        if (noticeOverride) {
            shopNotice.textContent = noticeOverride;
        } else if (!loggedInAccount) {
            shopNotice.textContent = "Inicia sesión con tu cuenta para guardar tus Panes (🥖), Gemas (💎) y compras.";
        } else if (activeShopTab === "breads") {
            shopNotice.textContent = "Paga con los Panes (🥖) que recoges en el mapa. ¡Tus Firsts nunca se gastan!";
        } else {
            shopNotice.textContent = "Compra accesorios especiales con Gemas (💎) o recarga saldo mediante Nequi.";
        }
    }

    const unlockedSet = new Set(Array.isArray(profile.unlockedItems) ? profile.unlockedItems : []);
    const items = SHOP_CATALOG.filter((item) => item.tab === activeShopTab);

    shopList.innerHTML = "";

    for (const item of items) {
        const owned = unlockedSet.has(item.id);
        const equipped = isShopItemEquipped(item);

        const row = document.createElement("div");
        row.className = [
            "shop-item",
            owned ? "owned" : "",
            equipped ? "equipped" : ""
        ]
            .filter(Boolean)
            .join(" ");

        const info = document.createElement("div");
        info.className = "shop-item-info";

        const swatch = document.createElement("div");
        swatch.className = "shop-swatch";
        if (item.kind === "color") {
            swatch.style.background = item.value;
        } else if (item.kind === "hat") {
            swatch.style.background = "#1e293b";
            swatch.textContent = item.value === "halo" ? "😇" : "🕶️";
        } else {
            swatch.style.background = "#1e293b";
            swatch.textContent = item.value === "aura_frost" ? "❄️" : "✨";
        }

        const textBox = document.createElement("div");
        const titleEl = document.createElement("strong");
        titleEl.textContent = item.name;
        const descEl = document.createElement("div");
        descEl.className = "shop-item-desc";
        descEl.textContent = item.desc;

        textBox.appendChild(titleEl);
        textBox.appendChild(descEl);

        info.appendChild(swatch);
        info.appendChild(textBox);

        const actions = document.createElement("div");
        actions.className = "shop-item-actions";

        if (owned) {
            const equipBtn = document.createElement("button");
            equipBtn.type = "button";
            equipBtn.className = equipped ? "equip-btn equipped" : "equip-btn";
            equipBtn.textContent = equipped ? "Equipado" : "Equipar";
            equipBtn.addEventListener("click", () => {
                if (equipped) return;
                if (item.kind === "color") profile.color = item.value;
                if (item.kind === "hat") profile.hat = item.value;
                if (item.kind === "accessory") profile.equippedAccessory = item.value;

                player.color = profile.color;
                player.hat = profile.hat;
                player.equippedAccessory = profile.equippedAccessory;
                saveProfile();
                sendPlayerState();

                if (socket && socket.readyState === WebSocket.OPEN && loggedInAccount) {
                    socket.send(JSON.stringify({ type: "shop_equip", itemId: item.id }));
                }
                renderShopModal(`Equipaste "${item.name}".`);
            });
            actions.appendChild(equipBtn);
        } else {
            const priceLabel =
                item.currency === "gems" ? `${item.price} 💎` : `${item.price} 🥖`;
            const canAfford =
                item.currency === "gems"
                    ? Number(profile.gems || 0) >= item.price
                    : Number(profile.breads || 0) >= item.price;

            const buyBtn = document.createElement("button");
            buyBtn.type = "button";
            buyBtn.textContent = `Comprar (${priceLabel})`;
            buyBtn.disabled = !loggedInAccount || !canAfford;
            if (!loggedInAccount || !canAfford) {
                buyBtn.style.opacity = "0.55";
            }

            buyBtn.addEventListener("click", () => {
                if (!loggedInAccount) {
                    renderShopModal("Inicia sesión con tu cuenta para comprar en la tienda.");
                    return;
                }
                if (!canAfford) {
                    renderShopModal(
                        item.currency === "gems"
                            ? `Necesitas ${item.price} 💎 para comprar "${item.name}". Usa "Recargar 💎 por Nequi".`
                            : `Necesitas ${item.price} 🥖 (panes) para comprar "${item.name}".`
                    );
                    return;
                }

                if (socket && socket.readyState === WebSocket.OPEN) {
                    socket.send(JSON.stringify({ type: "shop_buy", itemId: item.id }));
                } else {
                    if (item.currency === "gems") {
                        profile.gems -= item.price;
                    } else {
                        profile.breads -= item.price;
                    }
                    if (!profile.unlockedItems.includes(item.id)) {
                        profile.unlockedItems.push(item.id);
                    }
                    saveProfile();
                    renderShopModal(`¡Compraste "${item.name}"!`);
                }
            });

            actions.appendChild(buyBtn);
        }

        row.appendChild(info);
        row.appendChild(actions);
        shopList.appendChild(row);
    }
}

if (openShopBtn && shopModal) {
    openShopBtn.addEventListener("click", () => {
        currentNequiRef = generateNequiReference();
        renderShopModal();
        shopModal.classList.add("open");
    });
}

if (closeShopBtn && shopModal) {
    closeShopBtn.addEventListener("click", () => {
        shopModal.classList.remove("open");
    });
}

if (toggleNequiBtn && nequiPanel) {
    toggleNequiBtn.addEventListener("click", () => {
        const isHidden = nequiPanel.style.display === "none";
        if (isHidden) {
            currentNequiRef = generateNequiReference();
        }
        nequiPanel.style.display = isHidden ? "flex" : "none";
        syncNequiPanelUi();
    });
}

if (nequiPackageSelect) {
    nequiPackageSelect.addEventListener("change", () => {
        syncNequiPanelUi();
    });
}

if (confirmNequiPaymentBtn) {
    confirmNequiPaymentBtn.addEventListener("click", () => {
        if (!loggedInAccount) {
            renderShopModal("Inicia sesión con tu cuenta antes de registrar un pago por Nequi.");
            return;
        }

        const receiptCode = nequiReceiptInput ? nequiReceiptInput.value.trim() : "";
        if (receiptCode.length < 4) {
            renderShopModal("Ingresa el código o comprobante del pago Nequi (mínimo 4 caracteres).");
            return;
        }

        const packageId = nequiPackageSelect ? nequiPackageSelect.value : "pkg_10";
        if (!currentNequiRef) {
            currentNequiRef = generateNequiReference();
        }

        if (socket && socket.readyState === WebSocket.OPEN) {
            socket.send(
                JSON.stringify({
                    type: "nequi_payment_submit",
                    packageId,
                    reference: currentNequiRef,
                    receiptCode
                })
            );
            if (nequiReceiptInput) nequiReceiptInput.value = "";
            currentNequiRef = generateNequiReference();
            syncNequiPanelUi();
        } else {
            renderShopModal("No hay conexión activa con el servidor para validar el pago Nequi.");
        }
    });
}

if (shopTabBreadsBtn) {
    shopTabBreadsBtn.addEventListener("click", () => {
        activeShopTab = "breads";
        renderShopModal();
    });
}

if (shopTabAccessoriesBtn) {
    shopTabAccessoriesBtn.addEventListener("click", () => {
        activeShopTab = "accessories";
        renderShopModal();
    });
}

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

        const nameSpan = document.createElement("strong");
        const tagPrefix = item.clanTag ? `[${item.clanTag}] ` : "";
        nameSpan.textContent = item.isMe ? `${tagPrefix}${item.name} (Tú)` : `${tagPrefix}${item.name}`;

        const titleSub = document.createElement("span");
        titleSub.style.fontSize = "11px";
        titleSub.style.color = "#94a3b8";
        titleSub.textContent = `«${resolveEquippedTitle(item.equippedTitle, item.firsts)}»`;

        left.appendChild(rankSpan);
        left.appendChild(dot);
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

function appendSystemMessage(text) {
    if (!chatMessages) return;
    const line = document.createElement("div");
    line.className = "chat-line chat-system";
    line.textContent = text;
    chatMessages.appendChild(line);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function appendChatMessage(senderName, senderColor, text) {
    if (!chatMessages) return;
    const line = document.createElement("div");
    line.className = "chat-line";

    const author = document.createElement("strong");
    author.textContent = `${senderName}: `;
    author.style.color = senderColor || "#b46535";

    const body = document.createElement("span");
    body.textContent = text;

    line.appendChild(author);
    line.appendChild(body);
    chatMessages.appendChild(line);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function setPlayerBubble(senderId, text, duration = 4) {
    const shortText = text.length > 42 ? `${text.slice(0, 39)}...` : text;
    if (senderId === mySocketId) {
        player.bubbleText = shortText;
        player.bubbleTimer = duration;
        return;
    }
    const remote = remotePlayers.get(senderId);
    if (remote) {
        remote.bubbleText = shortText;
        remote.bubbleTimer = duration;
    }
}

function updateHudSummary() {
    if (!hudSummary) return;
    const title = resolveEquippedTitle(profile.equippedTitle, profile.firsts);
    const clanBadge = profile.clanTag ? ` [${profile.clanTag}]` : "";
    const badge = loggedInAccount ? ` [Cuenta: ${loggedInAccount}]` : " [Invitado]";
    hudSummary.textContent = `${clanBadge ? `${clanBadge} ` : ""}${profile.username} «${title}»${badge}  |  Firsts: ${profile.firsts}  |  🥖 ${profile.breads || 0}  |  💎 ${profile.gems || 0}`;
    syncSessionButtons();
}

function applyAccountToProfile(acc) {
    if (!acc) return;
    loggedInAccount = acc.username;
    profile.username = acc.username;
    profile.color = acc.color || "#b46535";
    profile.hat = acc.hat || "none";
    profile.equippedAccessory = acc.equippedAccessory || "none";
    profile.unlockedItems = Array.isArray(acc.unlockedItems) ? acc.unlockedItems : [];
    profile.firsts = Number(acc.firsts) || 0;
    profile.rounds = Number(acc.rounds) || 0;
    profile.breads = Number(acc.breads) || 0;
    profile.gems = Number(acc.gems) || 0;
    profile.bestTime = typeof acc.bestTime === "number" ? acc.bestTime : null;

    try {
        const savedRaw = localStorage.getItem(STORAGE_KEY);
        if (savedRaw) {
            const savedParsed = JSON.parse(savedRaw);
            if (savedParsed && savedParsed.account === acc.username && savedParsed.equippedTitle) {
                profile.equippedTitle = isTitleUnlockedForFirsts(savedParsed.equippedTitle, profile.firsts)
                    ? savedParsed.equippedTitle
                    : "auto";
            }
        }
    } catch (_) { }

    syncPlayerClanFromRegistry();

    player.name = profile.username;
    player.color = profile.color;
    player.hat = profile.hat;
    player.equippedAccessory = profile.equippedAccessory;
    player.firsts = profile.firsts;
    player.equippedTitle = profile.equippedTitle;
    player.clanId = profile.clanId;
    player.clanTag = profile.clanTag;

    currentNequiRef = generateNequiReference();
    saveProfile();
    sendPlayerState();
}

function resetToCleanGuest(notifyServer = false, systemMsg = null) {
    loggedInAccount = null;
    const clean = createCleanGuestProfile(mySocketId);
    profile.username = clean.username;
    profile.color = clean.color;
    profile.hat = clean.hat;
    profile.equippedAccessory = clean.equippedAccessory;
    profile.unlockedItems = clean.unlockedItems;
    profile.firsts = clean.firsts;
    profile.rounds = clean.rounds;
    profile.breads = clean.breads;
    profile.gems = clean.gems;
    profile.bestTime = clean.bestTime;
    profile.equippedTitle = clean.equippedTitle;
    profile.clanId = null;
    profile.clanTag = "";

    player.name = profile.username;
    player.color = profile.color;
    player.hat = profile.hat;
    player.equippedAccessory = "none";
    player.firsts = 0;
    player.equippedTitle = "auto";
    player.clanId = null;
    player.clanTag = "";

    currentNequiRef = generateNequiReference();

    try {
        localStorage.removeItem(STORAGE_KEY);
    } catch (_) { }

    renderPendingNequiOrders([]);
    updateHudSummary();
    renderRoster();
    syncAdminAndEditorUi();
    renderClanModal();

    if (notifyServer && socket && socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({ type: "logout" }));
    } else {
        sendPlayerState();
    }

    if (systemMsg) {
        appendSystemMessage(systemMsg);
    }
}

function sendAuthRequest(type) {
    if (!authError) return;
    const username = authUsername ? authUsername.value.trim() : "";
    const password = authPassword ? authPassword.value : "";

    if (!username || !password) {
        authError.textContent = "Completa usuario y contraseña.";
        return;
    }

    if (!socket || socket.readyState !== WebSocket.OPEN) {
        authError.textContent = "No hay conexión con el servidor WebSocket.";
        return;
    }

    authError.textContent = "Conectando con cuenta...";
    socket.send(
        JSON.stringify({
            type,
            username,
            password
        })
    );
}

if (loginBtn) {
    loginBtn.addEventListener("click", () => sendAuthRequest("login"));
}

if (registerBtn) {
    registerBtn.addEventListener("click", () => sendAuthRequest("register"));
}

if (guestBtn && authModal) {
    guestBtn.addEventListener("click", () => {
        resetToCleanGuest(
            Boolean(loggedInAccount),
            "Entraste como invitado. No se abrió ninguna cuenta ni se guardará progreso en cuentas."
        );
        if (authError) authError.textContent = "";
        authModal.classList.remove("open");
    });
}

if (openAccountBtn && authModal) {
    openAccountBtn.addEventListener("click", () => {
        if (authError) authError.textContent = "";
        if (authUsername) authUsername.value = loggedInAccount || "";
        if (authPassword) authPassword.value = "";
        authModal.classList.add("open");
    });
}

function performLogout() {
    resetToCleanGuest(true, "Cerraste sesión de tu cuenta.");
    if (profileModal) profileModal.classList.remove("open");
    if (authUsername) authUsername.value = "";
    if (authPassword) authPassword.value = "";
    if (authError) authError.textContent = "";
    if (authModal) authModal.classList.add("open");
}

if (logoutBtn) {
    logoutBtn.addEventListener("click", performLogout);
}

if (logoutTopBtn) {
    logoutTopBtn.addEventListener("click", performLogout);
}

function resetRoomStateForSwitch(nextRoom, guideId = null) {
    currentRoom = nextRoom || "sala-1";
    currentMode = resolveModeForRoom(currentRoom);
    currentGuideId = guideId;

    remotePlayers.clear();
    guidePlanks = [];
    particles = [];
    claimedThisRound = false;
    breadCollectedThisRound = false;
    roundDeaths = 0;
    roundTime = 0;
    statusMessage = "";

    if (roomSelect) {
        const knownOption = Array.from(roomSelect.options).some((opt) => opt.value === currentRoom);
        if (knownOption) {
            roomSelect.value = currentRoom;
        }
    }

    refreshApprovedMapSelector();
    updateHudSummary();
    renderRoster();
}

function requestJoinRoom(targetRoom) {
    const cleaned = String(targetRoom || "sala-1")
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9_-]/g, "")
        .slice(0, 16);
    const finalRoom = cleaned || "sala-1";

    if (finalRoom === currentRoom && socket && socket.readyState === WebSocket.OPEN) {
        return;
    }

    if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({ type: "join_room", room: finalRoom }));
    } else {
        resetRoomStateForSwitch(finalRoom, resolveModeForRoom(finalRoom).id === "guia" ? mySocketId : null);
        loadMap(0);
    }
}

if (joinRoomBtn) {
    joinRoomBtn.addEventListener("click", () => {
        const typed = roomCustomInput ? roomCustomInput.value.trim() : "";
        const chosen = typed || (roomSelect ? roomSelect.value : "sala-1");
        if (roomCustomInput) roomCustomInput.value = "";
        requestJoinRoom(chosen);
    });
}

if (roomSelect) {
    roomSelect.addEventListener("change", () => {
        if (!roomCustomInput || !roomCustomInput.value.trim()) {
            requestJoinRoom(roomSelect.value);
        }
    });
}

if (openProfileBtn && profileModal) {
    openProfileBtn.addEventListener("click", () => {
        if (usernameInput) usernameInput.value = profile.username;
        populateTitleSelect();
        populateCustomizationSelects();
        if (statTitle) statTitle.textContent = resolveEquippedTitle(profile.equippedTitle, profile.firsts);
        if (statBreads) statBreads.textContent = `${profile.breads || 0} 🥖`;
        if (statGems) statGems.textContent = `${profile.gems || 0} 💎`;
        if (statFirsts) statFirsts.textContent = profile.firsts;
        if (statRounds) statRounds.textContent = profile.rounds;
        if (statBest) statBest.textContent = profile.bestTime ? `${profile.bestTime.toFixed(2)}s` : "--";
        syncSessionButtons();
        profileModal.classList.add("open");
    });
}

if (closeProfileBtn && profileModal) {
    closeProfileBtn.addEventListener("click", () => {
        profileModal.classList.remove("open");
    });
}

if (saveProfileBtn && profileModal) {
    saveProfileBtn.addEventListener("click", () => {
        const cleanName = usernameInput ? usernameInput.value.trim() : "";
        if (cleanName && !loggedInAccount) {
            profile.username = cleanName.slice(0, 16);
        }
        if (titleSelect) {
            profile.equippedTitle =
                titleSelect.value === "auto" || isTitleUnlockedForFirsts(titleSelect.value, profile.firsts)
                    ? titleSelect.value
                    : "auto";
        }
        if (colorSelect) profile.color = colorSelect.value;
        if (hatSelect) profile.hat = hatSelect.value;
        if (accessorySelect) profile.equippedAccessory = accessorySelect.value;
        player.equippedTitle = profile.equippedTitle;
        player.equippedAccessory = profile.equippedAccessory;
        saveProfile();
        sendPlayerState();
        profileModal.classList.remove("open");
    });
}

if (chatForm && chatInput) {
    chatForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const cleanText = chatInput.value.trim();
        if (!cleanText) return;

        if (cleanText.toLowerCase().startsWith("/c ")) {
            sendClanChatMessage(cleanText.slice(3));
            chatInput.value = "";
            chatInput.blur();
            return;
        }

        if (socket && socket.readyState === WebSocket.OPEN) {
            socket.send(
                JSON.stringify({
                    type: "chat",
                    text: cleanText
                })
            );
        } else {
            appendChatMessage(profile.username, profile.color, cleanText);
            setPlayerBubble(mySocketId, cleanText, 4);
        }

        chatInput.value = "";
        chatInput.blur();
    });
}

const MAPS = [
    {
        name: "Mapa 1: El Muro de Hueso y Pan",
        spawn: { x: 110, y: 340 },
        goal: { x: 42, y: 326, width: 42, height: 54 },
        gem: { x: 526, y: 238, width: 28, height: 20 },
        solids: [
            { x: 0, y: 380, width: 800, height: 70, material: "wood" },
            { x: 260, y: 240, width: 45, height: 140, material: "chocolate" },
            { x: 460, y: 270, width: 160, height: 24, material: "bone" }
        ],
        hazards: [
            { x: 355, y: 368, width: 70, height: 12, material: "lava" }
        ],
        springs: [
            { x: 175, y: 366, width: 54, height: 14, material: "bounce", bounceForce: 740 }
        ],
        movingPlatforms: [
            {
                x: 315,
                y: 318,
                width: 85,
                height: 18,
                axis: "x",
                min: 305,
                max: 455,
                speed: 120,
                dir: 1,
                dx: 0,
                dy: 0,
                material: "ice"
            }
        ]
    },
    {
        name: "Mapa 2: Torres de Chocolate y Hielo",
        spawn: { x: 60, y: 340 },
        goal: { x: 706, y: 326, width: 42, height: 54 },
        gem: { x: 386, y: 126, width: 28, height: 20 },
        solids: [
            { x: 0, y: 380, width: 800, height: 70, material: "wood" },
            { x: 220, y: 230, width: 40, height: 150, material: "chocolate" },
            { x: 350, y: 156, width: 100, height: 22, material: "ice" },
            { x: 540, y: 230, width: 40, height: 150, material: "chocolate" }
        ],
        hazards: [
            { x: 275, y: 368, width: 60, height: 12, material: "lava" },
            { x: 465, y: 368, width: 60, height: 12, material: "lava" }
        ],
        springs: [],
        movingPlatforms: [
            {
                x: 270,
                y: 250,
                width: 70,
                height: 18,
                axis: "y",
                min: 165,
                max: 325,
                speed: 110,
                dir: -1,
                dx: 0,
                dy: 0,
                material: "bone"
            }
        ]
    },
    {
        name: "Mapa 3: Escalada en Cascada",
        spawn: { x: 70, y: 340 },
        goal: { x: 66, y: 86, width: 42, height: 54 },
        gem: { x: 698, y: 155, width: 28, height: 20 },
        solids: [
            { x: 0, y: 380, width: 800, height: 70, material: "wood" },
            { x: 300, y: 260, width: 40, height: 120, material: "chocolate" },
            { x: 490, y: 180, width: 40, height: 200, material: "chocolate" },
            { x: 650, y: 185, width: 110, height: 22, material: "bone" },
            { x: 40, y: 140, width: 140, height: 22, material: "ice" }
        ],
        hazards: [
            { x: 360, y: 368, width: 110, height: 12, material: "lava" },
            { x: 550, y: 368, width: 110, height: 12, material: "lava" }
        ],
        springs: [
            { x: 210, y: 366, width: 54, height: 14, material: "bounce", bounceForce: 780 }
        ],
        movingPlatforms: [
            {
                x: 345,
                y: 230,
                width: 90,
                height: 18,
                axis: "x",
                min: 340,
                max: 485,
                speed: 125,
                dir: 1,
                dx: 0,
                dy: 0,
                material: "wood"
            }
        ]
    },
    {
        name: "Mapa 4: Cruce de Huesos y Lava",
        spawn: { x: 60, y: 340 },
        goal: { x: 710, y: 86, width: 42, height: 54 },
        gem: { x: 386, y: 102, width: 28, height: 20 },
        solids: [
            { x: 0, y: 380, width: 800, height: 70, material: "wood" },
            { x: 190, y: 270, width: 36, height: 110, material: "chocolate" },
            { x: 350, y: 148, width: 100, height: 22, material: "ice" },
            { x: 374, y: 128, width: 52, height: 8, material: "bone" },
            { x: 575, y: 210, width: 36, height: 170, material: "chocolate" },
            { x: 675, y: 140, width: 105, height: 22, material: "bone" }
        ],
        hazards: [
            { x: 240, y: 368, width: 95, height: 12, material: "lava" },
            { x: 455, y: 368, width: 105, height: 12, material: "lava" },
            { x: 375, y: 136, width: 50, height: 12, material: "lava" }
        ],
        springs: [],
        movingPlatforms: [
            {
                x: 235,
                y: 235,
                width: 80,
                height: 18,
                axis: "x",
                min: 226,
                max: 345,
                speed: 115,
                dir: 1,
                dx: 0,
                dy: 0,
                material: "bone"
            },
            {
                x: 470,
                y: 250,
                width: 75,
                height: 18,
                axis: "y",
                min: 170,
                max: 325,
                speed: 110,
                dir: -1,
                dx: 0,
                dy: 0,
                material: "ice"
            }
        ]
    }
];

let currentMapIndex = 0;
let solids = [];
let hazards = [];
let springs = [];
let movingPlatforms = [];
let guidePlanks = [];
const MAX_GUIDE_PLANKS = 4;
let goal = { x: 0, y: 0, width: 42, height: 54 };
let gem = { x: 0, y: 0, width: 28, height: 20 };
let particles = [];

function getBlockMaterialSpec(block) {
    const base = MAP_MATERIALS[(block && block.material) || "wood"] || MAP_MATERIALS.wood;
    const friction = typeof block?.friction === "number" ? block.friction : base.friction;
    const restitution = typeof block?.restitution === "number" ? block.restitution : base.restitution;
    const wallStick =
        typeof block?.wallStick === "boolean"
            ? block.wallStick
            : base.id === "ice"
                ? friction > 0.04
                : base.wallStick;
    const canWallJump =
        typeof block?.canWallJump === "boolean"
            ? block.canWallJump
            : base.id === "ice"
                ? friction > 0.04
                : base.canWallJump;

    return {
        ...base,
        friction,
        restitution,
        wallStick,
        canWallJump
    };
}

function isLocalPlayerGuide() {
    if (currentMode.id !== "guia") return false;
    if (!mySocketId || !currentGuideId) return true;
    return mySocketId === currentGuideId;
}

function addGuidePlankToWorld(plank) {
    guidePlanks.push({
        x: plank.x,
        y: plank.y,
        width: plank.width || 110,
        height: plank.height || 16,
        life: Number(plank.life) || 14,
        maxLife: Number(plank.maxLife) || 14,
        material: "wood"
    });

    if (guidePlanks.length > MAX_GUIDE_PLANKS) {
        guidePlanks.shift();
    }

    spawnParticles(
        plank.x + (plank.width || 110) / 2,
        plank.y + (plank.height || 16) / 2,
        12,
        {
            color: "#38bdf8",
            minSpeed: 40,
            maxSpeed: 130,
            life: 0.35,
            gravity: 160
        }
    );
}

function placeGuidePlank(worldX, worldY) {
    if (!isLocalPlayerGuide() || !canvas) return;

    const width = 110;
    const height = 16;
    const clampedX = Math.max(0, Math.min(canvas.width - width, worldX - width / 2));
    const clampedY = Math.max(40, Math.min(canvas.height - height - 10, worldY - height / 2));

    const plank = {
        x: Math.round(clampedX),
        y: Math.round(clampedY),
        width,
        height,
        life: 14,
        maxLife: 14
    };

    addGuidePlankToWorld(plank);

    if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(
            JSON.stringify({
                type: "place_plank",
                plank
            })
        );
    }
}

function spawnParticles(x, y, count, options = {}) {
    const {
        color = "#e2e8f0",
        minSpeed = 40,
        maxSpeed = 160,
        minSize = 3,
        maxSize = 6,
        life = 0.35,
        gravity = 320,
        spreadAngle = Math.PI * 2,
        baseAngle = -Math.PI / 2
    } = options;

    for (let i = 0; i < count; i++) {
        const angle = baseAngle + (Math.random() - 0.5) * spreadAngle;
        const speed = minSpeed + Math.random() * (maxSpeed - minSpeed);
        const pLife = life * (0.75 + Math.random() * 0.5);

        particles.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            size: minSize + Math.random() * (maxSize - minSize),
            color,
            life: pLife,
            maxLife: pLife,
            gravity
        });
    }
}

function createRunner(name, color, hat, speed) {
    return {
        id: null,
        name,
        color,
        hat,
        equippedAccessory: "none",
        clanId: null,
        clanTag: "",
        facing: 1,
        x: 110,
        y: 340,
        width: 28,
        height: 28,
        speed,
        vx: 0,
        vy: 0,
        gravity: 1300,
        jumpForce: 520,
        climbSpeed: 165,
        wallJumpLock: 0,
        wallJumpCooldown: 0,
        lastWallSide: 0,
        wallCoyoteTimer: 0,
        wallTouchReady: false,
        coyoteTimer: 0,
        fallJumpWindow: 0,
        jumpBufferTimer: 0,
        climbSeqStep: 0,
        climbSeqDir: 0,
        climbSeqTimer: 0,
        maxStamina: 100,
        stamina: 100,
        onGround: false,
        standingPlatform: null,
        touchingWall: 0,
        wallMaterial: "wood",
        wallBlockSpec: null,
        contactMaterial: "wood",
        contactBlockSpec: null,
        isClimbing: false,
        hasGem: false,
        firsts: 0,
        rounds: 0,
        bestTime: null,
        equippedTitle: "auto",
        hasAccount: false,
        bubbleText: "",
        bubbleTimer: 0,
        runCycle: 0,
        runSpeedFactor: 0,
        idleCycle: Math.random() * Math.PI * 2
    };
}

const player = createRunner(profile.username, profile.color, profile.hat, 240);
player.firsts = profile.firsts;
player.equippedTitle = profile.equippedTitle;
player.equippedAccessory = profile.equippedAccessory;
player.clanId = profile.clanId;
player.clanTag = profile.clanTag;
const remotePlayers = new Map();

if (canvas) {
    canvas.addEventListener("mousedown", (e) => {
        if (!editorActive || anyModalOpen()) return;
        const pt = getCanvasWorldCoords(e);
        isDraggingEditor = true;
        dragStartWorld = pt;
        dragCurrentWorld = pt;
        if (activeTool === "erase" || activeTool === "spawn" || activeTool === "bread" || activeTool === "goal") {
            applyEditorPlacement(pt, pt);
        }
    });

    canvas.addEventListener("mousemove", (e) => {
        if (!editorActive || !isDraggingEditor) return;
        dragCurrentWorld = getCanvasWorldCoords(e);
        if (activeTool === "erase") {
            eraseAtWorldPoint(dragCurrentWorld.x, dragCurrentWorld.y);
        }
    });

    window.addEventListener("mouseup", (e) => {
        if (!editorActive || !isDraggingEditor) return;
        const endPt = getCanvasWorldCoords(e);
        if (activeTool !== "erase" && activeTool !== "spawn" && activeTool !== "bread" && activeTool !== "goal") {
            applyEditorPlacement(dragStartWorld || endPt, endPt);
        }
        isDraggingEditor = false;
        dragStartWorld = null;
        dragCurrentWorld = null;
    });

    canvas.addEventListener("click", (e) => {
        if (editorActive || anyModalOpen()) return;
        const { x, y } = getCanvasWorldCoords(e);

        if (!isLocalPlayerGuide()) {
            for (const remote of remotePlayers.values()) {
                const hitBox = {
                    x: remote.x - 6,
                    y: remote.y - 36,
                    width: (remote.width || 28) + 12,
                    height: (remote.height || 28) + 40
                };
                if (x >= hitBox.x && x <= hitBox.x + hitBox.width && y >= hitBox.y && y <= hitBox.y + hitBox.height) {
                    openInspectModal({
                        name: remote.name,
                        color: remote.color,
                        hat: remote.hat,
                        clanId: remote.clanId,
                        clanTag: remote.clanTag,
                        firsts: remote.firsts,
                        rounds: remote.rounds,
                        bestTime: remote.bestTime,
                        equippedTitle: remote.equippedTitle,
                        isGuest: !remote.hasAccount
                    });
                    return;
                }
            }
        }

        placeGuidePlank(x, y);
    });
}

function upsertRemotePlayer(p) {
    const prev = remotePlayers.get(p.id);
    const nextX = Number(p.x) || 0;
    const nextY = Number(p.y) || 0;
    const resolvedClanTag = normalizeClanTag(p.clanTag || (prev ? prev.clanTag : ""));

    if (!prev) {
        remotePlayers.set(p.id, {
            ...p,
            equippedTitle: p.equippedTitle || "auto",
            equippedAccessory: p.equippedAccessory || "none",
            clanId: p.clanId || null,
            clanTag: resolvedClanTag,
            width: 28,
            height: 28,
            x: nextX,
            y: nextY,
            targetX: nextX,
            targetY: nextY,
            bubbleText: "",
            bubbleTimer: 0,
            runCycle: 0,
            runSpeedFactor: 0,
            idleCycle: Math.random() * Math.PI * 2
        });
        return;
    }

    remotePlayers.set(p.id, {
        ...prev,
        ...p,
        equippedTitle: p.equippedTitle || prev.equippedTitle || "auto",
        equippedAccessory: p.equippedAccessory || prev.equippedAccessory || "none",
        clanId: p.clanId !== undefined ? p.clanId : prev.clanId || null,
        clanTag: p.clanTag !== undefined ? normalizeClanTag(p.clanTag) : prev.clanTag || "",
        targetX: Number.isFinite(Number(p.x)) ? Number(p.x) : prev.targetX,
        targetY: Number.isFinite(Number(p.y)) ? Number(p.y) : prev.targetY
    });
}

function renderRoster() {
    const all = [
        {
            id: mySocketId,
            name: profile.username,
            color: profile.color,
            hat: profile.hat,
            clanId: profile.clanId,
            clanTag: profile.clanTag,
            firsts: profile.firsts,
            rounds: profile.rounds,
            bestTime: profile.bestTime,
            equippedTitle: profile.equippedTitle,
            isGuest: !loggedInAccount,
            isMe: true
        }
    ];

    for (const remote of remotePlayers.values()) {
        all.push({
            id: remote.id,
            name: remote.name || "Perrito",
            color: remote.color || "#94a3b8",
            hat: remote.hat || "none",
            clanId: remote.clanId || null,
            clanTag: remote.clanTag || "",
            firsts: Number(remote.firsts) || 0,
            rounds: Number(remote.rounds) || 0,
            bestTime: typeof remote.bestTime === "number" ? remote.bestTime : null,
            equippedTitle: remote.equippedTitle || "auto",
            isGuest: !remote.hasAccount,
            isMe: false
        });
    }

    all.sort((a, b) => b.firsts - a.firsts);

    if (rosterTitle) {
        rosterTitle.textContent = `${currentRoom} (${all.length})`;
    }
    if (!rosterList) return;
    rosterList.innerHTML = "";

    for (const entry of all) {
        const li = document.createElement("li");
        li.className = "roster-item";

        const nameBox = document.createElement("span");
        nameBox.className = "roster-name";

        const dot = document.createElement("span");
        dot.className = "color-dot";
        dot.style.background = entry.color;

        const guideTag =
            currentMode.id === "guia" && entry.id && entry.id === currentGuideId ? " 🛡️" : "";
        const clanPrefix = entry.clanTag ? `[${entry.clanTag}] ` : "";
        const label = document.createElement("span");
        label.textContent = entry.isMe
            ? `${clanPrefix}${entry.name}${guideTag} (Tú)`
            : `${clanPrefix}${entry.name}${guideTag}`;

        const firstsSpan = document.createElement("span");
        firstsSpan.className = "roster-firsts";
        firstsSpan.textContent = `${entry.firsts} F`;

        nameBox.appendChild(dot);
        nameBox.appendChild(label);
        li.appendChild(nameBox);
        li.appendChild(firstsSpan);

        li.addEventListener("click", () => {
            if (entry.isMe) {
                if (openProfileBtn) openProfileBtn.click();
                return;
            }
            openInspectModal(entry);
        });

        rosterList.appendChild(li);
    }
}

let roundTime = 0;
let roundDeaths = 0;
let statusMessage = "";
let claimedThisRound = false;
let breadCollectedThisRound = false;
let activeSpawnPoint = { x: 110, y: 340 };

function computePlatformOffset(plat, elapsedSeconds) {
    const minVal = Math.min(plat.min, plat.max);
    const maxVal = Math.max(plat.min, plat.max);
    const travel = maxVal - minVal;
    const effectiveSpeed = plat.speed * currentMode.platformSpeedMult;
    if (travel <= 0 || effectiveSpeed <= 0) {
        return plat.axis === "y" ? plat.y : plat.x;
    }

    const cycleLength = travel * 2;
    const rawDist = (elapsedSeconds * effectiveSpeed) % cycleLength;
    const forwardDist = rawDist <= travel ? rawDist : cycleLength - rawDist;

    return plat.dir >= 0 ? minVal + forwardDist : maxVal - forwardDist;
}

function updateMovingPlatforms() {
    for (const plat of movingPlatforms) {
        const prevX = plat.x;
        const prevY = plat.y;
        const nextCoord = computePlatformOffset(plat, roundTime);

        if (plat.axis === "y") {
            plat.y = nextCoord;
        } else {
            plat.x = nextCoord;
        }

        plat.dx = plat.x - prevX;
        plat.dy = plat.y - prevY;
    }
}

function respawnPlayer(reason = "¡Golpe en zona de peligro! Volviste al inicio.") {
    roundDeaths += 1;
    player.x = activeSpawnPoint.x;
    player.y = activeSpawnPoint.y;
    player.vx = 0;
    player.vy = 0;
    player.wallJumpLock = 0;
    player.wallJumpCooldown = 0;
    player.lastWallSide = 0;
    player.wallCoyoteTimer = 0;
    player.wallTouchReady = false;
    player.coyoteTimer = 0;
    player.fallJumpWindow = 0;
    player.jumpBufferTimer = 0;
    player.climbSeqStep = 0;
    player.climbSeqDir = 0;
    player.climbSeqTimer = 0;
    player.onGround = false;
    player.standingPlatform = null;
    player.touchingWall = 0;
    player.wallMaterial = "wood";
    player.wallBlockSpec = null;
    player.isClimbing = false;
    player.hasGem = false;
    player.stamina = player.maxStamina;
    statusMessage = reason;
}

function applyWorldData(mapData, customMessage = null) {
    currentMode = resolveModeForRoom(currentRoom);
    activeSpawnPoint = { ...(mapData.spawn || { x: 80, y: 340 }) };

    solids = (mapData.solids || []).map((b) => ({ ...b, material: b.material || "wood" }));
    hazards = (mapData.hazards || []).map((h) => ({ ...h, material: h.material || "lava" }));
    springs = (mapData.springs || []).map((sp) => ({ ...sp, material: "bounce", bounceForce: sp.bounceForce || 760 }));
    movingPlatforms = (mapData.movingPlatforms || []).map((p) => ({
        ...p,
        dx: 0,
        dy: 0,
        material: p.material || "ice"
    }));
    guidePlanks = [];
    goal = { ...(mapData.goal || { x: 706, y: 326, width: 42, height: 54 }) };
    gem = { ...(mapData.gem || { x: 400, y: 210, width: 28, height: 20 }) };
    particles = [];

    player.id = mySocketId;
    player.speed = currentMode.playerSpeed;
    player.jumpForce = currentMode.jumpForce;
    player.x = activeSpawnPoint.x;
    player.y = activeSpawnPoint.y;
    player.vx = 0;
    player.vy = 0;
    player.wallJumpLock = 0;
    player.wallJumpCooldown = 0;
    player.lastWallSide = 0;
    player.wallCoyoteTimer = 0;
    player.wallTouchReady = false;
    player.coyoteTimer = 0;
    player.fallJumpWindow = 0;
    player.jumpBufferTimer = 0;
    player.climbSeqStep = 0;
    player.climbSeqDir = 0;
    player.climbSeqTimer = 0;
    player.onGround = false;
    player.standingPlatform = null;
    player.touchingWall = 0;
    player.wallMaterial = "wood";
    player.wallBlockSpec = null;
    player.isClimbing = false;
    player.hasGem = false;
    player.stamina = player.maxStamina;

    for (const remote of remotePlayers.values()) {
        remote.hasGem = false;
        remote.x = activeSpawnPoint.x;
        remote.y = activeSpawnPoint.y;
        remote.targetX = activeSpawnPoint.x;
        remote.targetY = activeSpawnPoint.y;
    }

    claimedThisRound = false;
    breadCollectedThisRound = false;
    roundDeaths = 0;
    roundTime = 0;
    updateMovingPlatforms();

    if (customMessage) {
        statusMessage = customMessage;
    } else if (isLocalPlayerGuide()) {
        statusMessage = `${mapData.name} — ¡Eres el GUÍA 🛡️! Clic o [Q] para crear puentes`;
    } else {
        statusMessage = `${mapData.name} — ¡Recoge el pan 🥖 y ve a la casita!`;
    }
}

function getActiveRotationMaps(roomName = currentRoom) {
    const customForRoom = (approvedCustomMaps || [])
        .filter((m) => isMapAllowedInRoom(m, roomName))
        .map((m) => ({
            ...m,
            name: `★ ${m.name} (${m.author || "Jugador"})`,
            movingPlatforms: Array.isArray(m.movingPlatforms) ? m.movingPlatforms : []
        }));

    return [...MAPS, ...customForRoom];
}

function loadMap(index, customMessage = null) {
    const rotation = getActiveRotationMaps(currentRoom);
    if (!rotation.length) return;
    const safeIndex = ((index % rotation.length) + rotation.length) % rotation.length;
    currentMapIndex = safeIndex;
    applyWorldData(rotation[safeIndex], customMessage);
}

function loadCustomMapData(customMap, customMessage = null) {
    const rotation = getActiveRotationMaps(currentRoom);
    const foundIdx = rotation.findIndex((m) => m.id && customMap && m.id === customMap.id);
    if (foundIdx >= 0) {
        currentMapIndex = foundIdx;
    }
    applyWorldData(customMap, customMessage || `Mapa personalizado: ${customMap.name}`);
}

loadClansCache();
loadCustomMapsCache();
ensureEditorBarUi();
ensureTopClansButton();
ensureClanModalUi();
updateHudSummary();
renderRoster();
renderClanModal();
loadMap(0);
appendSystemMessage("Bienvenido a la sala. ¡Recoge el pan 🥖 y llega a la casita de perros!");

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
            hasGem: player.hasGem,
            stamina: player.stamina,
            maxStamina: player.maxStamina,
            firsts: loggedInAccount ? profile.firsts : 0,
            rounds: loggedInAccount ? profile.rounds : 0,
            bestTime: loggedInAccount ? profile.bestTime : null
        })
    );
}

try {
    const wsProtocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${wsProtocol}//${window.location.host}`;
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

        if (msg.type === "clan_chat_message" && msg.message) {
            appendClanChatMessage(msg.message.sender, msg.message.tag, msg.message.text);
            return;
        }

        if (Array.isArray(msg.approvedCustomMaps)) {
            approvedCustomMaps = msg.approvedCustomMaps;
            saveCustomMapsCache();
            refreshApprovedMapSelector();
        }

        if (Array.isArray(msg.pendingCustomMaps)) {
            pendingMapsQueue = isCamiloAdmin() ? msg.pendingCustomMaps : [];
            saveCustomMapsCache();
            renderPendingMapsForCamilo();
        }

        if (msg.type === "custom_map_status") {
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

        if (msg.type === "auth_result") {
            if (!msg.ok) {
                if (authError) authError.textContent = msg.error || "No se pudo autenticar.";
                return;
            }
            applyAccountToProfile(msg.account);
            renderPendingNequiOrders(msg.pendingNequiOrders || []);
            renderClanModal();
            if (authError) authError.textContent = "";
            if (authModal) authModal.classList.remove("open");
            appendSystemMessage(
                msg.mode === "register"
                    ? `Cuenta "${msg.account.username}" creada y conectada.`
                    : `Sesión iniciada como "${msg.account.username}".`
            );
            return;
        }

        if (msg.type === "welcome") {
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

            if (Array.isArray(msg.planks)) {
                for (const plank of msg.planks) {
                    addGuidePlankToWorld(plank);
                }
            }

            roundTime = Number(msg.roundElapsed) || 0;
            updateMovingPlatforms();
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
        } else if (msg.type === "round_won") {
            if (loggedInAccount) {
                if (msg.account && msg.winnerId === mySocketId) {
                    profile.firsts = Number(msg.account.firsts) || 0;
                    profile.rounds = Number(msg.account.rounds) || 0;
                    profile.breads = Number(msg.account.breads) || profile.breads;
                    profile.gems = Number(msg.account.gems) || profile.gems;
                    profile.bestTime =
                        typeof msg.account.bestTime === "number" ? msg.account.bestTime : profile.bestTime;
                } else {
                    profile.rounds += 1;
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
                            typeof msg.winTime === "number" &&
                            (winnerRemote.bestTime === null ||
                                typeof winnerRemote.bestTime !== "number" ||
                                msg.winTime < winnerRemote.bestTime)
                        ) {
                            winnerRemote.bestTime = msg.winTime;
                        }
                    }
                }
            }

            if (msg.nextGuideId !== undefined) {
                currentGuideId = msg.nextGuideId;
            }

            appendSystemMessage(`¡${msg.winnerName} llegó a la casita y ganó el First en ${msg.winTime}s!`);

            const rotation = getActiveRotationMaps(currentRoom);
            let nextIdx;
            if (typeof msg.nextMapIndex === "number" && msg.nextMapIndex >= MAPS.length) {
                nextIdx = ((msg.nextMapIndex % rotation.length) + rotation.length) % rotation.length;
            } else {
                nextIdx = (((currentMapIndex + 1) % rotation.length) + rotation.length) % rotation.length;
            }
            const nextMapObj = rotation[nextIdx] || rotation[0];
            const nextName = nextMapObj ? nextMapObj.name : "Siguiente Mapa";
            loadMap(
                nextIdx,
                `¡FIRST de ${msg.winnerName} (${msg.winTime}s)! Siguiente: ${nextName}`
            );
            renderRoster();
            if (document.getElementById("clanModal")?.classList.contains("open")) {
                renderClanModal();
            }
        }
    };
} catch (_) {
    netStatus = "Modo local";
}

setInterval(sendPlayerState, 50);

const keys = {
    left: false,
    right: false,
    up: false,
    spaceJump: false
};

let jumpJustPressed = false;

function isTypingInInput() {
    const active = document.activeElement;
    return active && (active.tagName === "INPUT" || active.tagName === "SELECT" || active.tagName === "TEXTAREA");
}

window.addEventListener("keydown", (e) => {
    if (anyModalOpen()) return;
    if (isTypingInInput()) return;

    const key = e.key.toLowerCase();
    if (e.key === "ArrowLeft" || key === "a") keys.left = true;
    if (e.key === "ArrowRight" || key === "d") keys.right = true;

    if (e.key === "ArrowUp" || key === "w") {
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

    if (key === "q" && !e.repeat && !editorActive) {
        placeGuidePlank(
            player.x + player.width / 2 + player.facing * 55,
            player.y + player.height + 6
        );
    }
    if (key === "f" && !e.repeat) {
        toggleGameFullscreen();
    }
    if (key === "r" && !editorActive) loadMap(currentMapIndex);
});

window.addEventListener("keyup", (e) => {
    const key = e.key.toLowerCase();
    if (e.key === "ArrowLeft" || key === "a") keys.left = false;
    if (e.key === "ArrowRight" || key === "d") keys.right = false;
    if (e.key === "ArrowUp" || key === "w") keys.up = false;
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

function stepRunner(runner, controls, dt) {
    if (!canvas) return;

    const breadInertiaMult = runner.hasGem ? 0.92 : 1.0;

    if (runner.onGround) {
        runner.coyoteTimer = 0.1;
        runner.wallTouchReady = false;
        runner.lastWallSide = 0;
        runner.wallCoyoteTimer = 0;
    } else {
        runner.coyoteTimer = Math.max(0, runner.coyoteTimer - dt);
        if (runner.wallCoyoteTimer > 0) {
            runner.wallCoyoteTimer = Math.max(0, runner.wallCoyoteTimer - dt);
        }
    }

    if (controls.jumpPressed) {
        runner.jumpBufferTimer = 0.14;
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

    if (runner.wallJumpLock === 0) {
        const moveSpeed = runner.speed * breadInertiaMult * (isChocolateGround ? 0.92 : 1.0);

        if (runner.onGround && isIceGround && controls.dir === 0) {
            runner.vx *= Math.pow(0.08, dt);
            if (Math.abs(runner.vx) < 3) runner.vx = 0;
        } else if (runner.onGround && isIceGround) {
            const targetVx = controls.dir * moveSpeed;
            runner.vx += (targetVx - runner.vx) * Math.min(1, 5.5 * dt);
        } else if (controls.dir !== 0) {
            const targetVx = controls.dir * moveSpeed;
            const accelRate = runner.onGround ? 28 : 15;
            runner.vx += (targetVx - runner.vx) * Math.min(1, accelRate * dt);
        } else if (runner.onGround) {
            runner.vx *= Math.pow(0.001, dt);
            if (Math.abs(runner.vx) < 4) runner.vx = 0;
        } else {
            runner.vx *= Math.pow(0.14, dt);
            if (Math.abs(runner.vx) < 5) runner.vx = 0;
        }
    }

    if (controls.dir !== 0 && runner.wallJumpLock === 0) {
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
            const verticalOverlap =
                runner.y + runner.height > block.y + 2 && runner.y < block.y + block.height - 2;
            if (!verticalOverlap) continue;

            const spec = getBlockMaterialSpec(block);

            if (Math.abs((runner.x + runner.width) - block.x) <= 10) {
                runner.touchingWall = 1;
                runner.wallMaterial = spec.id;
                runner.wallBlockSpec = spec;
                break;
            }
            if (Math.abs(runner.x - (block.x + block.width)) <= 10) {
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
        runner.wallCoyoteTimer = 0.35;
        runner.wallTouchReady = true;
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

    if (runner.jumpBufferTimer > 0 && runner.coyoteTimer > 0) {
        runner.vy = -runner.jumpForce;
        runner.onGround = false;
        runner.standingPlatform = null;
        runner.coyoteTimer = 0;
        runner.jumpBufferTimer = 0;
        runner.wallTouchReady = false;
        runner.wallCoyoteTimer = 0;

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
    } else if (
        runner.jumpBufferTimer > 0 &&
        !runner.onGround &&
        !isIceWallNoClimb &&
        wallSpec.canWallJump !== false &&
        activeWallSide !== 0 &&
        (runner.wallTouchReady || runner.wallCoyoteTimer > 0) &&
        runner.vy >= -20 &&
        (runner.wallJumpCooldown || 0) <= 0
    ) {
        const kickDir = controls.dir !== 0 ? controls.dir : -activeWallSide;
        const jumpVy = isChocolateWall ? 430 : (wallSpec.wallJumpVy || 455) * breadInertiaMult;
        const jumpVx = pushingAwayFromWall || kickDir === -activeWallSide ? 210 : 165;

        runner.vy = -jumpVy;
        runner.vx = kickDir * jumpVx;
        runner.facing = kickDir;
        runner.x += kickDir * 4;
        runner.wallJumpLock = 0.12;
        runner.wallJumpCooldown = 0.08;
        runner.wallTouchReady = false;
        runner.wallCoyoteTimer = 0;
        runner.jumpBufferTimer = 0;
        runner.standingPlatform = null;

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
    }

    const touchingClimbableWall =
        !runner.onGround &&
        runner.touchingWall !== 0 &&
        !isIceWallNoClimb &&
        wallSpec.wallStick;

    if (isChocolateWall && !runner.onGround && runner.touchingWall !== 0 && runner.vy > 0) {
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
    runner.onGround = false;
    runner.standingPlatform = null;

    for (const block of allColliders) {
        if (overlaps(runner, block)) {
            const spec = getBlockMaterialSpec(block);
            if (runner.vy >= 0) {
                runner.y = block.y - runner.height;
                if (spec.restitution > 0.25 && runner.vy > 180) {
                    runner.vy = -runner.vy * Math.min(1.2, spec.restitution);
                    runner.onGround = false;
                } else {
                    runner.vy = 0;
                    runner.onGround = true;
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

    for (const sp of springs) {
        if (overlaps(runner, sp)) {
            const bounceVel = sp.bounceForce || 760;
            runner.y = sp.y - runner.height;
            runner.vy = -bounceVel;
            runner.onGround = false;
            runner.standingPlatform = null;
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
            if (overlaps(player, h)) {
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

let lastTime = performance.now();

function update(dt) {
    if (anyModalOpen() || editorActive) return;

    roundTime += dt;

    if (currentMode.roundLimit !== null && roundTime >= currentMode.roundLimit && !claimedThisRound) {
        claimedThisRound = true;
        appendSystemMessage(`⏱️ ¡Tiempo agotado en modo ${currentMode.label}! Siguiente mapa.`);
        loadMap(currentMapIndex + 1);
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

    if (!claimedThisRound && player.hasGem && overlaps(player, goal)) {
        claimedThisRound = true;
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
        sendPlayerState();
        if (socket && socket.readyState === WebSocket.OPEN) {
            socket.send(JSON.stringify({ type: "claim_first" }));
        } else {
            loadMap(currentMapIndex + 1, "¡Llegaste a la casita! Siguiente mapa.");
        }
    }
}

function drawMaterialBlock(block) {
    if (!ctx) return;
    const mat = block.material || "wood";
    const { x, y, width: w, height: h } = block;

    ctx.save();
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

function drawHatOnContext(targetCtx, hat, headCenterX, headCenterY, dir) {
    if (!targetCtx) return;
    if (hat === "crown") {
        targetCtx.fillStyle = "#facc15";
        targetCtx.fillRect(headCenterX - 8, headCenterY - 14, 16, 5);
        targetCtx.fillRect(headCenterX - 8, headCenterY - 18, 3, 4);
        targetCtx.fillRect(headCenterX - 1.5, headCenterY - 19, 3, 5);
        targetCtx.fillRect(headCenterX + 5, headCenterY - 18, 3, 4);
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
    if (runner.equippedAccessory === "aura_gold") {
        targetCtx.strokeStyle = "#fbbf24";
        targetCtx.lineWidth = 2.2;
        targetCtx.strokeRect(runner.x - 5, baseY - 5, runner.width + 10, runner.height + 10);
    } else if (runner.equippedAccessory === "aura_frost") {
        targetCtx.strokeStyle = "#38bdf8";
        targetCtx.lineWidth = 2.2;
        targetCtx.strokeRect(runner.x - 5, baseY - 5, runner.width + 10, runner.height + 10);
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

function renderDogSpriteOnContext(targetCtx, runner, options = {}) {
    if (!targetCtx) return;
    const {
        showLabels = true,
        showGuideOutline = true,
        isGuide = false
    } = options;

    const furColor = runner.isClimbing ? "#f4a261" : runner.color;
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

    drawDogPawOnContext(targetCtx, backHipX - dir * 1, hipY, backNearAngle, 7, 4.6, furColor, "#f8fafc");
    drawDogPawOnContext(targetCtx, frontHipX - dir * 1, hipY, frontNearAngle, 7, 4.6, furColor, "#f8fafc");

    const collarX = dir === 1 ? bodyLeft + bodyW - 4 : bodyLeft + 4;
    targetCtx.strokeStyle = "#ef4444";
    targetCtx.lineWidth = 2.6;
    targetCtx.beginPath();
    targetCtx.moveTo(collarX, bodyTop + 1);
    targetCtx.lineTo(collarX, bodyTop + bodyH - 1);
    targetCtx.stroke();

    targetCtx.fillStyle = furColor;
    targetCtx.beginPath();
    targetCtx.arc(headX, headY, 7.5, 0, Math.PI * 2);
    targetCtx.fill();

    const snoutX = headX + dir * 6.5;
    const snoutY = headY + 2;
    targetCtx.fillStyle = "#fef3c7";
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
    targetCtx.fillStyle = "#0f172a";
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
    targetCtx.fillStyle = furColor;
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

    targetCtx.textAlign = "center";

    targetCtx.fillStyle = isGuide ? "#7dd3fc" : "#f8fafc";
    targetCtx.font = "bold 12px sans-serif";
    const clanTagPrefix = runner.clanTag ? `[${runner.clanTag}] ` : "";
    const displayName = isGuide ? `🛡️ ${clanTagPrefix}${runner.name}` : `${clanTagPrefix}${runner.name}`;
    targetCtx.fillText(displayName, cx, nameY);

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

            ctx.globalAlpha = 0.65;
            if (mat.category === "solid") {
                drawMaterialBlock({ x, y, width: w, height: h, material: mat.id });
            } else if (mat.category === "hazard") {
                drawHazardZone({ x, y, width: w, height: h, material: mat.id });
            } else {
                drawSpringPad({ x, y, width: w, height: h });
            }
        }
    }
    ctx.restore();
}

function draw() {
    if (!ctx || !canvas) return;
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
        drawDogRunner(remote);
    }
    drawDogRunner(player);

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
}

// --- Sistema de 7 Comandos + Pestaña "Comandos" junto a Enviar ---
const GAME_COMMANDS = [
    {
        cmd: "/fps",
        usage: "/fps",
        desc: "Muestra u oculta el contador de FPS en la esquina superior derecha del juego."
    },
    {
        cmd: "/ver",
        usage: "/ver [jugador]",
        desc: "Resalta a un jugador y vuelve semitransparentes a los demás. Sin nombre, quita el filtro."
    },
    {
        cmd: "/jugadores",
        usage: "/jugadores <on|off>",
        desc: "Activa (on) u oculta (off) a los demás jugadores en el mapa para saltar sin estorbos."
    },
    {
        cmd: "/sala",
        usage: "/sala <nombre>",
        desc: "Cambia de sala al instante desde el chat (ej. /sala sala-1 o /sala sala-2)."
    },
    {
        cmd: "/reiniciar",
        usage: "/reiniciar",
        desc: "Reinicia tu posición al inicio de la ronda actual."
    },
    {
        cmd: "/limpiar",
        usage: "/limpiar",
        desc: "Limpia tu ventana local de mensajes del chat."
    },
    {
        cmd: "/ayuda",
        usage: "/ayuda",
        desc: "Lista los comandos en el chat o abre la pestaña de Comandos."
    }
];

const commandState = {
    showFps: false,
    hideOthers: false,
    watchTarget: ""
};

let fpsFrameCount = 0;
let currentFpsValue = 60;

function executeSlashCommand(rawInput) {
    const trimmed = String(rawInput || "").trim();
    const parts = trimmed.slice(1).trim().split(/\s+/);
    const name = (parts[0] || "").toLowerCase();
    const arg = parts.slice(1).join(" ").trim();

    if (name === "fps") {
        commandState.showFps = !commandState.showFps;
        appendSystemMessage(
            commandState.showFps ? "📊 Contador de FPS activado (/fps)." : "📊 Contador de FPS ocultado."
        );
        return true;
    }

    if (name === "ver") {
        if (!arg) {
            commandState.watchTarget = "";
            appendSystemMessage("👁️ Modo /ver desactivado: todos los jugadores vuelven a verse normal.");
            return true;
        }
        commandState.watchTarget = arg.toLowerCase();
        commandState.hideOthers = false;
        appendSystemMessage(
            `👁️ Enfocado en "${arg}": los demás jugadores se ven semitransparentes para facilitar la lectura.`
        );
        return true;
    }

    if (name === "jugadores") {
        const mode = arg.toLowerCase();
        if (mode === "off" || mode === "ocultar" || mode === "no") {
            commandState.hideOthers = true;
            appendSystemMessage("👻 Otros jugadores ocultos (/jugadores off).");
        } else if (mode === "on" || mode === "mostrar" || mode === "si") {
            commandState.hideOthers = false;
            appendSystemMessage("👥 Otros jugadores visibles (/jugadores on).");
        } else {
            commandState.hideOthers = !commandState.hideOthers;
            appendSystemMessage(
                commandState.hideOthers
                    ? "👻 Otros jugadores ocultos (/jugadores off)."
                    : "👥 Otros jugadores visibles (/jugadores on)."
            );
        }
        return true;
    }

    if (name === "sala") {
        if (!arg) {
            appendSystemMessage("Uso: /sala <nombre> (ejemplo: /sala sala-2).");
            return true;
        }
        appendSystemMessage(`🚪 Cambiando a la sala "${arg}"...`);
        requestJoinRoom(arg);
        return true;
    }

    if (name === "reiniciar") {
        if (editorActive) {
            appendSystemMessage("Sal del editor de mapas antes de usar /reiniciar.");
            return true;
        }
        loadMap(currentMapIndex, "Ronda reiniciada con /reiniciar.");
        appendSystemMessage("🔄 Posición reiniciada al inicio.");
        return true;
    }

    if (name === "limpiar") {
        if (chatMessages) chatMessages.innerHTML = "";
        appendSystemMessage("🧹 Chat limpiado.");
        return true;
    }

    if (name === "ayuda" || name === "comandos") {
        const listText = GAME_COMMANDS.map((c) => `${c.usage}: ${c.desc}`).join(" | ");
        appendSystemMessage(`📜 Comandos: ${listText}`);
        const cmdModal = document.getElementById("commandsTabModal");
        if (cmdModal) cmdModal.classList.add("open");
        return true;
    }

    appendSystemMessage(`❓ Comando "/${name}" no reconocido. Escribe /ayuda o abre la pestaña Comandos.`);
    return true;
}

function ensureCommandsTabUi() {
    const existingBtn = document.getElementById("openCommandsTabBtn");
    if (existingBtn) existingBtn.remove();

    if (!document.getElementById("commandsTabFeatureStyle")) {
        const style = document.createElement("style");
        style.id = "commandsTabFeatureStyle";
        style.textContent = `
          .cmd-tab-modal {
            display: none;
            position: fixed;
            inset: 0;
            background: rgba(2, 6, 23, 0.78);
            z-index: 10000;
            align-items: center;
            justify-content: center;
            padding: 16px;
          }
          .cmd-tab-modal.open {
            display: flex;
          }
          .cmd-tab-card {
            width: min(560px, 96vw);
            max-height: 82vh;
            overflow-y: auto;
            background: #0f172a;
            border: 1px solid #334155;
            border-radius: 12px;
            padding: 16px;
            color: #f8fafc;
            box-shadow: 0 20px 50px rgba(0, 0, 0, 0.55);
          }
          .cmd-tab-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            margin-bottom: 12px;
            padding-bottom: 8px;
            border-bottom: 1px solid #1e293b;
          }
          .cmd-item-row {
            display: flex;
            flex-direction: column;
            gap: 4px;
            padding: 10px 12px;
            margin-bottom: 8px;
            border-radius: 8px;
            background: #1e293b;
            border: 1px solid #334155;
          }
          .cmd-item-top {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
            flex-wrap: wrap;
          }
          .cmd-syntax {
            font-family: monospace;
            font-size: 13px;
            font-weight: 700;
            color: #38bdf8;
            background: #0f172a;
            padding: 2px 8px;
            border-radius: 6px;
            border: 1px solid #1e3a5f;
          }
          .cmd-run-btn {
            padding: 4px 9px;
            font-size: 11px;
            font-weight: 600;
            border-radius: 6px;
            border: 1px solid #0284c7;
            background: #0369a1;
            color: #f8fafc;
            cursor: pointer;
          }
          .cmd-run-btn:hover {
            background: #0284c7;
          }
          .cmd-desc {
            font-size: 12px;
            color: #cbd5e1;
            line-height: 1.4;
          }
        `;
        document.head.appendChild(style);
    }

    if (chatForm) {
        const sendBtn = chatForm.querySelector('button[type="submit"]');
        const tabBtn = document.createElement("button");
        tabBtn.type = "button";
        tabBtn.id = "openCommandsTabBtn";
        tabBtn.textContent = "Comandos";

        if (sendBtn && sendBtn.parentNode) {
            sendBtn.insertAdjacentElement("afterend", tabBtn);
        } else {
            chatForm.appendChild(tabBtn);
        }

        tabBtn.addEventListener("click", () => {
            const cmdModal = document.getElementById("commandsTabModal");
            if (cmdModal) cmdModal.classList.add("open");
        });
    }

    if (!document.getElementById("commandsTabModal")) {
        const modal = document.createElement("div");
        modal.id = "commandsTabModal";
        modal.className = "cmd-tab-modal";

        const card = document.createElement("div");
        card.className = "cmd-tab-card";

        const header = document.createElement("div");
        header.className = "cmd-tab-header";

        const title = document.createElement("strong");
        title.textContent = "Comandos disponibles (7)";
        title.style.fontSize = "15px";

        const closeBtn = document.createElement("button");
        closeBtn.type = "button";
        closeBtn.textContent = "Cerrar";
        closeBtn.className = "studio-btn";
        closeBtn.addEventListener("click", () => {
            modal.classList.remove("open");
        });

        header.appendChild(title);
        header.appendChild(closeBtn);
        card.appendChild(header);

        for (const item of GAME_COMMANDS) {
            const row = document.createElement("div");
            row.className = "cmd-item-row";

            const top = document.createElement("div");
            top.className = "cmd-item-top";

            const syntax = document.createElement("span");
            syntax.className = "cmd-syntax";
            syntax.textContent = item.usage;

            const runBtn = document.createElement("button");
            runBtn.type = "button";
            runBtn.className = "cmd-run-btn";
            runBtn.textContent = "Probar";
            runBtn.addEventListener("click", () => {
                if (item.cmd === "/ver" || item.cmd === "/sala") {
                    if (chatInput) {
                        chatInput.value = `${item.cmd} `;
                        chatInput.focus();
                    }
                    modal.classList.remove("open");
                    return;
                }
                executeSlashCommand(item.cmd);
                modal.classList.remove("open");
            });

            top.appendChild(syntax);
            top.appendChild(runBtn);

            const desc = document.createElement("div");
            desc.className = "cmd-desc";
            desc.textContent = item.desc;

            row.appendChild(top);
            row.appendChild(desc);
            card.appendChild(row);
        }

        modal.appendChild(card);
        modal.addEventListener("click", (e) => {
            if (e.target === modal) modal.classList.remove("open");
        });
        document.body.appendChild(modal);
    }

    if (chatForm && chatInput && !chatForm.dataset.slashCommandBound) {
        chatForm.dataset.slashCommandBound = "true";
        chatForm.addEventListener(
            "submit",
            (e) => {
                const raw = chatInput.value.trim();
                if (raw.startsWith("/")) {
                    e.preventDefault();
                    e.stopImmediatePropagation();
                    executeSlashCommand(raw);
                    chatInput.value = "";
                    chatInput.blur();
                }
            },
            true
        );
    }
}

function shouldRenderRemotePlayer(remote) {
    if (!remote) return false;
    if (commandState.hideOthers) return false;
    return true;
}

function getRemotePlayerAlpha(remote) {
    if (!commandState.watchTarget) return 1;
    const rName = String(remote.name || "").toLowerCase();
    return rName.includes(commandState.watchTarget) ? 1 : 0.24;
}

(function patchDrawForCommands() {
    if (typeof draw !== "function" || draw._commandsPatched) return;
    const originalDraw = draw;

    // --- Fondo animado y vivo con temática de perros para las partidas ---
    const DOG_BG_THEMES = [
        {
            skyTop: "#1d4ed8",
            skyMid: "#38bdf8",
            skyBottom: "#bae6fd",
            hillFar: "#3b82f6",
            hillNear: "#15803d",
            grass: "#22c55e",
            sunColor: "#fde047",
            pawColor: "rgba(255, 255, 255, 0.24)"
        },
        {
            skyTop: "#0f766e",
            skyMid: "#2dd4bf",
            skyBottom: "#ccfbf1",
            hillFar: "#0d9488",
            hillNear: "#166534",
            grass: "#4ade80",
            sunColor: "#fef08a",
            pawColor: "rgba(255, 255, 255, 0.24)"
        },
        {
            skyTop: "#5b21b6",
            skyMid: "#ec4899",
            skyBottom: "#fde68a",
            hillFar: "#7c3aed",
            hillNear: "#14532d",
            grass: "#22c55e",
            sunColor: "#fb923c",
            pawColor: "rgba(255, 255, 255, 0.22)"
        },
        {
            skyTop: "#1e1b4b",
            skyMid: "#312e81",
            skyBottom: "#6366f1",
            hillFar: "#3730a3",
            hillNear: "#1e293b",
            grass: "#334155",
            sunColor: "#f8fafc",
            pawColor: "rgba(186, 230, 253, 0.20)"
        }
    ];

    function drawPawPrintBg(targetCtx, cx, cy, size, angle, color) {
        targetCtx.save();
        targetCtx.translate(cx, cy);
        targetCtx.rotate(angle);
        targetCtx.fillStyle = color;

        // Almohadilla principal
        targetCtx.beginPath();
        targetCtx.ellipse(0, size * 0.22, size * 0.42, size * 0.32, 0, 0, Math.PI * 2);
        targetCtx.fill();

        // 4 deditos
        const toes = [
            { dx: -size * 0.36, dy: -size * 0.22, r: size * 0.16 },
            { dx: -size * 0.12, dy: -size * 0.36, r: size * 0.17 },
            { dx: size * 0.13, dy: -size * 0.36, r: size * 0.17 },
            { dx: size * 0.36, dy: -size * 0.22, r: size * 0.16 }
        ];
        for (const t of toes) {
            targetCtx.beginPath();
            targetCtx.arc(t.dx, t.dy, t.r, 0, Math.PI * 2);
            targetCtx.fill();
        }

        targetCtx.restore();
    }

    function drawCloudCluster(targetCtx, x, y, scale, alpha = 0.78) {
        targetCtx.save();
        targetCtx.translate(x, y);
        targetCtx.scale(scale, scale);
        targetCtx.globalAlpha = alpha;
        targetCtx.fillStyle = "#ffffff";

        targetCtx.beginPath();
        targetCtx.arc(0, 0, 18, 0, Math.PI * 2);
        targetCtx.arc(16, -5, 22, 0, Math.PI * 2);
        targetCtx.arc(36, 0, 17, 0, Math.PI * 2);
        targetCtx.arc(18, 6, 18, 0, Math.PI * 2);
        targetCtx.fill();

        targetCtx.restore();
    }

    function drawDogThemedBackground(targetCtx, targetCanvas, elapsedSec, mapIdx = 0) {
        if (!targetCtx || !targetCanvas) return;
        const w = targetCanvas.width;
        const h = targetCanvas.height;
        const theme = DOG_BG_THEMES[Math.abs(Number(mapIdx) || 0) % DOG_BG_THEMES.length];

        targetCtx.save();

        // 1. Cielo degradado
        const skyGrad = targetCtx.createLinearGradient(0, 0, 0, h);
        skyGrad.addColorStop(0, theme.skyTop);
        skyGrad.addColorStop(0.58, theme.skyMid);
        skyGrad.addColorStop(1, theme.skyBottom);
        targetCtx.fillStyle = skyGrad;
        targetCtx.fillRect(0, 0, w, h);

        // 2. Sol / astro con suave pulso
        const sunX = w * 0.84;
        const sunY = 82 + Math.sin(elapsedSec * 1.1) * 4;
        targetCtx.fillStyle = "rgba(255, 255, 255, 0.14)";
        targetCtx.beginPath();
        targetCtx.arc(sunX, sunY, 44, 0, Math.PI * 2);
        targetCtx.fill();

        targetCtx.fillStyle = theme.sunColor;
        targetCtx.beginPath();
        targetCtx.arc(sunX, sunY, 28, 0, Math.PI * 2);
        targetCtx.fill();

        // 3. Nubes desplazándose suavemente
        const clouds = [
            { baseX: 90, y: 74, speed: 12, scale: 0.9 },
            { baseX: 340, y: 102, speed: 8, scale: 0.72 },
            { baseX: 590, y: 66, speed: 15, scale: 1.05 }
        ];
        for (const c of clouds) {
            const cx = ((c.baseX + elapsedSec * c.speed) % (w + 140)) - 70;
            drawCloudCluster(targetCtx, cx, c.y, c.scale, 0.72);
        }

        // 4. Huellitas de perro flotando en el cielo
        const paws = [
            { x: 155, y: 145, size: 15, rot: -0.25, phase: 0.2 },
            { x: 285, y: 88, size: 12, rot: 0.3, phase: 1.4 },
            { x: 465, y: 125, size: 16, rot: -0.15, phase: 2.3 },
            { x: 650, y: 150, size: 13, rot: 0.22, phase: 3.5 }
        ];
        for (const p of paws) {
            const py = p.y + Math.sin(elapsedSec * 1.8 + p.phase) * 6;
            drawPawPrintBg(targetCtx, p.x, py, p.size, p.rot + Math.sin(elapsedSec + p.phase) * 0.08, theme.pawColor);
        }

        // 5. Colinas lejanas y cercanas sobre el suelo (y = 380)
        const horizonY = 380;

        targetCtx.fillStyle = theme.hillFar;
        targetCtx.beginPath();
        targetCtx.moveTo(0, horizonY);
        targetCtx.quadraticCurveTo(150, 295, 310, 345);
        targetCtx.quadraticCurveTo(510, 275, 800, 340);
        targetCtx.lineTo(800, horizonY);
        targetCtx.closePath();
        targetCtx.fill();

        targetCtx.fillStyle = theme.hillNear;
        targetCtx.beginPath();
        targetCtx.moveTo(0, horizonY);
        targetCtx.quadraticCurveTo(190, 330, 410, 362);
        targetCtx.quadraticCurveTo(620, 320, 800, 358);
        targetCtx.lineTo(800, horizonY);
        targetCtx.closePath();
        targetCtx.fill();

        // Franja de pasto viva justo sobre el piso principal
        targetCtx.fillStyle = theme.grass;
        targetCtx.fillRect(0, horizonY - 5, w, 5);

        // 6. Banda superior sutil para mantener el HUD muy legible
        const hudGrad = targetCtx.createLinearGradient(0, 0, 0, 36);
        hudGrad.addColorStop(0, "rgba(15, 23, 42, 0.72)");
        hudGrad.addColorStop(1, "rgba(15, 23, 42, 0.0)");
        targetCtx.fillStyle = hudGrad;
        targetCtx.fillRect(0, 0, w, 36);

        targetCtx.restore();
    }

    draw = function patchedDraw() {
        fpsFrameCount += 1;

        if (!ctx || !canvas) {
            return originalDraw();
        }

        const activeSolids = editorActive && editorDraft ? editorDraft.solids : solids;
        const activeHazards = editorActive && editorDraft ? editorDraft.hazards : hazards;
        const activeSprings = editorActive && editorDraft ? editorDraft.springs : springs;
        const activeGoal = editorActive && editorDraft ? editorDraft.goal : goal;
        const activeGem = editorActive && editorDraft ? editorDraft.gem : gem;

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        drawDogThemedBackground(
            ctx,
            canvas,
            performance.now() / 1000,
            typeof currentMapIndex !== "undefined" ? currentMapIndex : 0
        );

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
            if (!shouldRenderRemotePlayer(remote)) continue;
            const alpha = getRemotePlayerAlpha(remote);
            ctx.save();
            ctx.globalAlpha = alpha;
            drawDogRunner(remote);
            ctx.restore();
        }

        drawDogRunner(player);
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

        if (commandState.showFps) {
            const fpsLabel = `FPS: ${currentFpsValue}`;
            ctx.save();
            ctx.font = "bold 12px monospace";
            const boxW = ctx.measureText(fpsLabel).width + 16;
            const boxX = canvas.width - boxW - 12;
            const boxY = 10;

            ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
            ctx.fillRect(boxX, boxY, boxW, 22);
            ctx.strokeStyle = "#38bdf8";
            ctx.lineWidth = 1;
            ctx.strokeRect(boxX, boxY, boxW, 22);

            ctx.fillStyle = "#38bdf8";
            ctx.fillText(fpsLabel, boxX + 8, boxY + 15);
            ctx.restore();
        }
    };

    draw._commandsPatched = true;
})();

setInterval(() => {
    currentFpsValue = Math.max(1, fpsFrameCount);
    fpsFrameCount = 0;
}, 1000);

ensureCommandsTabUi();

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
    function loop(now) {
        const dt = Math.min(0.05, (now - prev) / 1000);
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

function frame(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    update(dt);
    draw();
    requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
// --- Música dinámica por mapa (cambia según currentMapIndex) y SFX (Web Audio API) ---
(function () {
    const AUDIO_PREF_KEY = "plataformas_audio_prefs_v1";

    const prefs = {
        muted: false,
        musicEnabled: true,
        musicVol: 0.14,
        sfxVol: 0.28
    };

    try {
        const saved = JSON.parse(localStorage.getItem(AUDIO_PREF_KEY) || "null");
        if (saved && typeof saved === "object") {
            if (typeof saved.muted === "boolean") prefs.muted = saved.muted;
            if (typeof saved.musicEnabled === "boolean") prefs.musicEnabled = saved.musicEnabled;
            if (typeof saved.musicVol === "number") prefs.musicVol = Math.max(0, Math.min(1, saved.musicVol));
            if (typeof saved.sfxVol === "number") prefs.sfxVol = Math.max(0, Math.min(1, saved.sfxVol));
        }
    } catch (_) { }

    function savePrefs() {
        try {
            localStorage.setItem(AUDIO_PREF_KEY, JSON.stringify(prefs));
        } catch (_) { }
    }

    // Pistas musicales distintas para rotar conforme cambian los mapas
    const MAP_TRACKS = [
        {
            name: "Brisa de Hueso (Do Mayor)",
            stepMs: 220,
            melodyWave: "triangle",
            bassWave: "sine",
            melodyGain: 0.24,
            bassGain: 0.26,
            melody: [
                523.25, 659.25, 783.99, 659.25,
                587.33, 698.46, 880.00, 698.46,
                493.88, 587.33, 783.99, 587.33,
                523.25, 659.25, 783.99, 1046.50
            ],
            bass: [
                130.81, 130.81, 130.81, 130.81,
                146.83, 146.83, 146.83, 146.83,
                123.47, 123.47, 123.47, 123.47,
                130.81, 130.81, 196.00, 130.81
            ]
        },
        {
            name: "Choco-Trote (Sol Mayor)",
            stepMs: 195,
            melodyWave: "square",
            bassWave: "triangle",
            melodyGain: 0.13,
            bassGain: 0.24,
            melody: [
                392.00, 493.88, 587.33, 783.99,
                659.25, 587.33, 493.88, 587.33,
                440.00, 523.25, 659.25, 523.25,
                392.00, 440.00, 493.88, 587.33
            ],
            bass: [
                196.00, 196.00, 146.83, 146.83,
                164.81, 164.81, 146.83, 146.83,
                110.00, 110.00, 130.81, 130.81,
                196.00, 146.83, 196.00, 196.00
            ]
        },
        {
            name: "Cascada Ágil (La Menor)",
            stepMs: 180,
            melodyWave: "triangle",
            bassWave: "sine",
            melodyGain: 0.25,
            bassGain: 0.28,
            melody: [
                440.00, 523.25, 659.25, 880.00,
                783.99, 659.25, 587.33, 659.25,
                523.25, 659.25, 783.99, 659.25,
                587.33, 493.88, 440.00, 329.63
            ],
            bass: [
                110.00, 110.00, 110.00, 110.00,
                130.81, 130.81, 130.81, 130.81,
                98.00, 98.00, 98.00, 98.00,
                110.00, 110.00, 82.41, 110.00
            ]
        },
        {
            name: "Cruce de Lava (Re Menor / Tensión)",
            stepMs: 170,
            melodyWave: "sawtooth",
            bassWave: "triangle",
            melodyGain: 0.12,
            bassGain: 0.25,
            melody: [
                293.66, 349.23, 440.00, 523.25,
                440.00, 349.23, 329.63, 440.00,
                293.66, 392.00, 466.16, 440.00,
                349.23, 329.63, 293.66, 220.00
            ],
            bass: [
                73.42, 73.42, 146.83, 73.42,
                87.31, 87.31, 82.41, 82.41,
                73.42, 73.42, 116.54, 110.00,
                87.31, 82.41, 73.42, 73.42
            ]
        }
    ];

    let audioCtx = null;
    let masterGain = null;
    let musicGain = null;
    let sfxGain = null;
    let musicTimer = null;
    let stepIndex = 0;
    let activeTrackIdx = -1;
    let lastObservedMapIdx = typeof currentMapIndex !== "undefined" ? currentMapIndex : 0;

    function getTrackForMap(mapIdx) {
        const safeIdx = Math.abs(Number(mapIdx) || 0) % MAP_TRACKS.length;
        return { index: safeIdx, track: MAP_TRACKS[safeIdx] };
    }

    function ensureAudioContext() {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return null;

        if (!audioCtx) {
            audioCtx = new AudioContextClass();
            masterGain = audioCtx.createGain();
            musicGain = audioCtx.createGain();
            sfxGain = audioCtx.createGain();

            musicGain.connect(masterGain);
            sfxGain.connect(masterGain);
            masterGain.connect(audioCtx.destination);

            applyGainValues();
        }

        if (audioCtx.state === "suspended") {
            audioCtx.resume().catch(() => { });
        }
        return audioCtx;
    }

    function applyGainValues() {
        if (!audioCtx || !masterGain || !musicGain || !sfxGain) return;
        const now = audioCtx.currentTime;
        const effectiveMusicVol = prefs.musicEnabled ? prefs.musicVol : 0;
        masterGain.gain.setTargetAtTime(prefs.muted ? 0 : 1, now, 0.02);
        musicGain.gain.setTargetAtTime(effectiveMusicVol, now, 0.03);
        sfxGain.gain.setTargetAtTime(prefs.sfxVol, now, 0.02);
    }

    function playTone({ freq = 440, endFreq = null, type = "sine", duration = 0.12, gainPeak = 0.35, delay = 0, bus = "sfx" }) {
        if (prefs.muted) return;
        if (bus === "music" && !prefs.musicEnabled) return;
        const ctx = ensureAudioContext();
        if (!ctx) return;

        const targetBus = bus === "music" ? musicGain : sfxGain;
        if (!targetBus) return;

        const startAt = ctx.currentTime + delay;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, startAt);
        if (endFreq && endFreq !== freq) {
            osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), startAt + duration);
        }

        g.gain.setValueAtTime(0.0001, startAt);
        g.gain.linearRampToValueAtTime(gainPeak, startAt + Math.min(0.015, duration * 0.25));
        g.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);

        osc.connect(g);
        g.connect(targetBus);

        osc.start(startAt);
        osc.stop(startAt + duration + 0.02);
    }

    function playNoiseBurst({ duration = 0.08, gainPeak = 0.18, highpassFreq = 900 }) {
        if (prefs.muted) return;
        const ctx = ensureAudioContext();
        if (!ctx || !sfxGain) return;

        const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
        const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < sampleCount; i++) {
            data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
        }

        const src = ctx.createBufferSource();
        src.buffer = buffer;

        const filter = ctx.createBiquadFilter();
        filter.type = "highpass";
        filter.frequency.setValueAtTime(highpassFreq, ctx.currentTime);

        const g = ctx.createGain();
        g.gain.setValueAtTime(gainPeak, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

        src.connect(filter);
        filter.connect(g);
        g.connect(sfxGain);

        src.start();
        src.stop(ctx.currentTime + duration + 0.01);
    }

    const SFX = {
        jump(isWallJump = false) {
            if (isWallJump) {
                playTone({ freq: 340, endFreq: 660, type: "triangle", duration: 0.12, gainPeak: 0.32 });
            } else {
                playTone({ freq: 260, endFreq: 540, type: "square", duration: 0.11, gainPeak: 0.2 });
            }
        },
        spring() {
            playTone({ freq: 220, endFreq: 880, type: "sine", duration: 0.22, gainPeak: 0.38 });
        },
        bread() {
            playTone({ freq: 587.33, type: "triangle", duration: 0.09, gainPeak: 0.35, delay: 0 });
            playTone({ freq: 880.00, type: "triangle", duration: 0.14, gainPeak: 0.35, delay: 0.075 });
        },
        hurt() {
            playTone({ freq: 210, endFreq: 75, type: "sawtooth", duration: 0.24, gainPeak: 0.32 });
            playNoiseBurst({ duration: 0.12, gainPeak: 0.2, highpassFreq: 450 });
        },
        win() {
            const notes = [523.25, 659.25, 783.99, 1046.5];
            notes.forEach((n, idx) => {
                playTone({
                    freq: n,
                    type: "triangle",
                    duration: idx === notes.length - 1 ? 0.28 : 0.11,
                    gainPeak: 0.35,
                    delay: idx * 0.085
                });
            });
        },
        plank() {
            playTone({ freq: 190, endFreq: 280, type: "triangle", duration: 0.08, gainPeak: 0.25 });
            playNoiseBurst({ duration: 0.05, gainPeak: 0.12, highpassFreq: 700 });
        },
        chat() {
            playTone({ freq: 720, endFreq: 840, type: "sine", duration: 0.055, gainPeak: 0.14 });
        }
    };

    function syncMusicToCurrentMap(forceRestart = false) {
        const curMapIdx = typeof currentMapIndex !== "undefined" ? currentMapIndex : 0;
        const { index: nextTrackIdx, track } = getTrackForMap(curMapIdx);

        if (nextTrackIdx !== activeTrackIdx || forceRestart) {
            activeTrackIdx = nextTrackIdx;
            stepIndex = 0;

            if (musicTimer !== null) {
                clearInterval(musicTimer);
                musicTimer = null;
            }
            startMusicLoop(track);
        }
    }

    function tickMusic() {
        const curMapIdx = typeof currentMapIndex !== "undefined" ? currentMapIndex : 0;
        if (curMapIdx !== lastObservedMapIdx) {
            lastObservedMapIdx = curMapIdx;
            syncMusicToCurrentMap(false);
            return;
        }

        if (prefs.muted || !prefs.musicEnabled) return;
        const ctx = ensureAudioContext();
        if (!ctx || ctx.state !== "running") return;

        const { track } = getTrackForMap(curMapIdx);
        const idx = stepIndex % track.melody.length;
        const melFreq = track.melody[idx];
        const bassFreq = track.bass[idx % track.bass.length];
        const stepSec = (track.stepMs / 1000) * 0.85;

        playTone({
            freq: melFreq,
            type: track.melodyWave || "triangle",
            duration: stepSec,
            gainPeak: track.melodyGain || 0.22,
            bus: "music"
        });

        if (idx % 2 === 0) {
            playTone({
                freq: bassFreq,
                type: track.bassWave || "sine",
                duration: stepSec * 1.6,
                gainPeak: track.bassGain || 0.25,
                bus: "music"
            });
        }

        stepIndex += 1;
    }

    function startMusicLoop(trackOverride = null) {
        if (musicTimer !== null) return;
        const curMapIdx = typeof currentMapIndex !== "undefined" ? currentMapIndex : 0;
        const track = trackOverride || getTrackForMap(curMapIdx).track;
        musicTimer = setInterval(tickMusic, track.stepMs || 210);
    }

    function setMusicEnabled(enabled) {
        prefs.musicEnabled = Boolean(enabled);
        savePrefs();
        ensureAudioContext();
        applyGainValues();
        if (prefs.musicEnabled && !prefs.muted) {
            syncMusicToCurrentMap(true);
        }
        refreshAudioButtons();
    }

    function toggleMusic() {
        setMusicEnabled(!prefs.musicEnabled);
    }

    function unlockOnGesture() {
        ensureAudioContext();
        syncMusicToCurrentMap(false);
        startMusicLoop();
    }
    window.addEventListener("pointerdown", unlockOnGesture, { passive: true });
    window.addEventListener("keydown", unlockOnGesture, { passive: true });

    function bindGameHooks() {
        if (typeof window.applyWorldData === "function" && !window.applyWorldData._audioHooked) {
            const origApplyWorldData = window.applyWorldData;
            window.applyWorldData = function patchedApplyWorldData(mapData, customMessage) {
                const res = origApplyWorldData(mapData, customMessage);
                lastObservedMapIdx = typeof currentMapIndex !== "undefined" ? currentMapIndex : 0;
                syncMusicToCurrentMap(true);
                return res;
            };
            window.applyWorldData._audioHooked = true;
        }

        if (typeof window.update === "function" && !window.update._audioHooked) {
            const origUpdate = window.update;
            window.update = function patchedUpdate(dt) {
                const prevVy = typeof player !== "undefined" ? player.vy : 0;
                const prevLock = typeof player !== "undefined" ? player.wallJumpLock : 0;
                const prevGem = typeof player !== "undefined" ? Boolean(player.hasGem) : false;

                origUpdate(dt);

                if (typeof player !== "undefined") {
                    if (prevVy >= -20 && player.vy < -250) {
                        const isWall = player.wallJumpLock > 0 && prevLock === 0;
                        SFX.jump(isWall);
                    }
                    if (!prevGem && player.hasGem) {
                        SFX.bread();
                    }
                }
            };
            window.update._audioHooked = true;
        }

        if (typeof window.stepRunner === "function" && !window.stepRunner._audioHooked) {
            const origStepRunner = window.stepRunner;
            window.stepRunner = function patchedStepRunner(runner, controls, dt) {
                const wasOnSpring =
                    typeof springs !== "undefined" &&
                    Array.isArray(springs) &&
                    springs.some((sp) => typeof overlaps === "function" && overlaps(runner, sp));
                const prevVy = runner ? runner.vy : 0;

                origStepRunner(runner, controls, dt);

                if (typeof player !== "undefined" && runner === player && wasOnSpring && prevVy >= 0 && runner.vy < -550) {
                    SFX.spring();
                }
            };
            window.stepRunner._audioHooked = true;
        }

        if (typeof window.respawnPlayer === "function" && !window.respawnPlayer._audioHooked) {
            const origRespawn = window.respawnPlayer;
            window.respawnPlayer = function patchedRespawn(reason) {
                SFX.hurt();
                return origRespawn(reason);
            };
            window.respawnPlayer._audioHooked = true;
        }

        if (typeof window.placeGuidePlank === "function" && !window.placeGuidePlank._audioHooked) {
            const origPlace = window.placeGuidePlank;
            window.placeGuidePlank = function patchedPlace(wx, wy) {
                const beforeLen = typeof guidePlanks !== "undefined" ? guidePlanks.length : 0;
                const res = origPlace(wx, wy);
                const afterLen = typeof guidePlanks !== "undefined" ? guidePlanks.length : 0;
                if (afterLen !== beforeLen) {
                    SFX.plank();
                }
                return res;
            };
            window.placeGuidePlank._audioHooked = true;
        }

        if (typeof window.appendSystemMessage === "function" && !window.appendSystemMessage._audioHooked) {
            const origSysMsg = window.appendSystemMessage;
            window.appendSystemMessage = function patchedSysMsg(text) {
                if (typeof text === "string" && (text.includes("ganó el First") || text.includes("Llegaste a la casita"))) {
                    SFX.win();
                }
                return origSysMsg(text);
            };
            window.appendSystemMessage._audioHooked = true;
        }

        if (typeof window.appendChatMessage === "function" && !window.appendChatMessage._audioHooked) {
            const origChatMsg = window.appendChatMessage;
            window.appendChatMessage = function patchedChatMsg(sender, color, text) {
                SFX.chat();
                return origChatMsg(sender, color, text);
            };
            window.appendChatMessage._audioHooked = true;
        }
    }

    function refreshAudioButtons() {
        const musicBtn = document.getElementById("musicToggleBtn");
        const muteBtn = document.getElementById("audioToggleBtn");

        if (musicBtn) {
            musicBtn.textContent = prefs.musicEnabled ? "🎵 Música: ON" : "🎵 Música: OFF";
            musicBtn.style.borderColor = prefs.musicEnabled ? "#0284c7" : "#475569";
            musicBtn.style.background = prefs.musicEnabled ? "#0c4a6e" : "#1e293b";
        }

        if (muteBtn) {
            muteBtn.textContent = prefs.muted ? "🔇 Audio OFF" : "🔊 Música y SFX";
        }
    }

    function ensureAudioControlButton() {
        if (!document.getElementById("audioControlsDock")) {
            const dock = document.createElement("div");
            dock.id = "audioControlsDock";
            dock.style.cssText = [
                "position:fixed",
                "bottom:14px",
                "right:14px",
                "z-index:9998",
                "display:flex",
                "gap:6px"
            ].join(";");

            const sharedStyle = [
                "padding:7px 11px",
                "border-radius:8px",
                "border:1px solid #334155",
                "background:#0f172a",
                "color:#f8fafc",
                "font-size:12px",
                "font-weight:700",
                "cursor:pointer",
                "box-shadow:0 6px 18px rgba(0,0,0,0.4)"
            ].join(";");

            const musicBtn = document.createElement("button");
            musicBtn.type = "button";
            musicBtn.id = "musicToggleBtn";
            musicBtn.style.cssText = sharedStyle;
            musicBtn.addEventListener("click", toggleMusic);

            const muteBtn = document.createElement("button");
            muteBtn.type = "button";
            muteBtn.id = "audioToggleBtn";
            muteBtn.style.cssText = sharedStyle;
            muteBtn.addEventListener("click", () => {
                prefs.muted = !prefs.muted;
                savePrefs();
                ensureAudioContext();
                applyGainValues();
                if (!prefs.muted && prefs.musicEnabled) {
                    syncMusicToCurrentMap(true);
                }
                refreshAudioButtons();
            });

            dock.appendChild(musicBtn);
            dock.appendChild(muteBtn);
            document.body.appendChild(dock);
        }

        refreshAudioButtons();
    }

    window.GameAudio = {
        setMusicEnabled,
        toggleMusic,
        isMusicEnabled: () => prefs.musicEnabled,
        getCurrentTrackName: () => getTrackForMap(typeof currentMapIndex !== "undefined" ? currentMapIndex : 0).track.name
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => {
            ensureAudioControlButton();
            bindGameHooks();
        });
    } else {
        ensureAudioControlButton();
        bindGameHooks();
    }

    setTimeout(() => {
        bindGameHooks();
        syncMusicToCurrentMap(true);
    }, 200);
})();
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