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
        id: "color_skin_husky",
        tab: "accessories",
        currency: "gems",
        price: 20,
        kind: "color",
        value: "skin:husky",
        name: "Piel Husky Ártico",
        desc: "Pelaje combinado gris pizarra y blanco hielo estilo husky."
    },
    {
        id: "color_skin_tiger",
        tab: "accessories",
        currency: "gems",
        price: 25,
        kind: "color",
        value: "skin:tiger",
        name: "Piel Tigre Fuego",
        desc: "Pelaje naranja intenso con franjas oscuras y pecho crema."
    },
    {
        id: "color_skin_galaxy",
        tab: "accessories",
        currency: "gems",
        price: 35,
        kind: "color",
        value: "skin:galaxy",
        name: "Piel Galaxia Cósmica",
        desc: "Pelaje degradado morado/índigo con constelaciones brillantes."
    },
    {
        id: "color_skin_shadow",
        tab: "accessories",
        currency: "gems",
        price: 45,
        kind: "color",
        value: "skin:shadow",
        name: "Piel Sombra Real",
        desc: "Pelaje oscuro obsidiana con detalles violeta/dorado."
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
        id: "hat_demon_horns",
        tab: "accessories",
        currency: "gems",
        price: 25,
        kind: "hat",
        value: "horns",
        name: "Cuernos Ígneos",
        desc: "Cuernos afilados rojo/naranja con brillo ardiente."
    },
    {
        id: "hat_royal_crown",
        tab: "accessories",
        currency: "gems",
        price: 35,
        kind: "hat",
        value: "royal_crown",
        name: "Corona Imperial",
        desc: "Corona dorada con gemas reales para destacar en cualquier sala."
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
    },
    {
        id: "acc_flames_inferno",
        tab: "accessories",
        currency: "gems",
        price: 35,
        kind: "accessory",
        value: "flames_inferno",
        name: "Flamas Infernales 🔥",
        desc: "Bota flamas naranjas y amarillas al moverte, saltar o escalar."
    },
    {
        id: "acc_flames_blue",
        tab: "accessories",
        currency: "gems",
        price: 40,
        kind: "accessory",
        value: "flames_blue",
        name: "Llama Azul Astral 🔥",
        desc: "Emite llamas azules y cian de alta energía en cada paso."
    },
    {
        id: "acc_sparks_volt",
        tab: "accessories",
        currency: "gems",
        price: 30,
        kind: "accessory",
        value: "sparks_volt",
        name: "Chispas de Voltaje ⚡",
        desc: "Suelta chispas eléctricas verdes/amarillas mientras corres."
    },
    {
        id: "acc_star_trail",
        tab: "accessories",
        currency: "gems",
        price: 45,
        kind: "accessory",
        value: "star_trail",
        name: "Estela Estelar ✨",
        desc: "Deja destellos dorados y rosados tipo estela mágica."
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
        clanTag: "",
        friends: [],
        friendRequestsIn: [],
        friendRequestsOut: []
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
let lastWhisperSender = "";
let activeFriendsTab = "list";
const profile = createCleanGuestProfile(null);

function isCamiloAdmin() {
    return Boolean(loggedInAccount && String(loggedInAccount).trim().toLowerCase() === ADMIN_USERNAME);
}

function canLoadMaps() {
    return isCamiloAdmin();
}

function syncMapLoaderPermissions() {
    const allowed = canLoadMaps();
    const mapSelector =
        document.getElementById("mapSelect") ||
        document.getElementById("approvedMapSelect") ||
        document.querySelector("select[id*='map' i]");
    const loadMapBtn =
        document.getElementById("loadMapBtn") ||
        Array.from(document.querySelectorAll("button")).find((btn) =>
            /cargar mapa/i.test(btn.textContent || "")
        );

    if (mapSelector) {
        mapSelector.style.display = allowed ? "" : "none";
        mapSelector.disabled = !allowed;
    }

    if (loadMapBtn) {
        loadMapBtn.style.display = allowed ? "" : "none";
        loadMapBtn.disabled = !allowed;
    }
}

function ensureCanLoadMapOrNotify() {
    if (canLoadMaps()) return true;
    appendSystemMessage("Solo el dueño/administrador (camilo) puede seleccionar y cargar mapas.");
    return false;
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
    syncMapLoaderPermissions();
    renderClanModal();
    renderFriendsModal();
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

const toggleRecoverBtn = document.getElementById("toggleRecoverBtn");
const tfdRecoverBox = document.getElementById("tfdRecoverBox");
const recoverSecretInput = document.getElementById("recoverSecretInput");
const recoverNewPasswordInput = document.getElementById("recoverNewPasswordInput");
const submitRecoverPasswordBtn = document.getElementById("submitRecoverPasswordBtn");

const openFriendsBtn = document.getElementById("openFriendsBtn");
const friendsModal = document.getElementById("friendsModal");
const closeFriendsBtn = document.getElementById("closeFriendsBtn");
const friendsTabListBtn = document.getElementById("friendsTabListBtn");
const friendsTabRequestsBtn = document.getElementById("friendsTabRequestsBtn");
const friendsTabAddBtn = document.getElementById("friendsTabAddBtn");
const friendsOnlineCount = document.getElementById("friendsOnlineCount");
const friendsRequestsCount = document.getElementById("friendsRequestsCount");
const friendsNotice = document.getElementById("friendsNotice");
const friendsAddBox = document.getElementById("friendsAddBox");
const friendAddInput = document.getElementById("friendAddInput");
const friendAddSendBtn = document.getElementById("friendAddSendBtn");
const friendsListContainer = document.getElementById("friendsListContainer");

function getFriendRelationStatus(username) {
    if (!username) return "none";
    const lower = String(username).toLowerCase();
    if (loggedInAccount && String(loggedInAccount).toLowerCase() === lower) return "self";
    if ((profile.friends || []).some((f) => String(f.username || f).toLowerCase() === lower)) {
        return "friend";
    }
    if ((profile.friendRequestsOut || []).some((f) => String(f).toLowerCase() === lower)) {
        return "pending_out";
    }
    if ((profile.friendRequestsIn || []).some((f) => String(f).toLowerCase() === lower)) {
        return "pending_in";
    }
    return "none";
}

function sendFriendRequest(targetUsername) {
    const clean = String(targetUsername || "").trim();
    if (!clean) return;
    if (!loggedInAccount) {
        if (friendsNotice) {
            friendsNotice.style.color = "#fca5a5";
            friendsNotice.textContent = "Inicia sesión con tu cuenta para enviar solicitudes de amistad.";
        }
        appendSystemMessage("Inicia sesión con tu cuenta para enviar solicitudes de amistad.");
        return;
    }
    if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({ type: "friend_request", targetUsername: clean }));
    }
}

function renderFriendsModal(customNotice = "", isErr = false) {
    if (!friendsModal) return;

    const friendsArr = Array.isArray(profile.friends) ? profile.friends : [];
    const reqInArr = Array.isArray(profile.friendRequestsIn) ? profile.friendRequestsIn : [];
    const onlineCount = friendsArr.filter((f) => f && f.online).length;

    if (friendsOnlineCount) friendsOnlineCount.textContent = String(onlineCount);
    if (friendsRequestsCount) friendsRequestsCount.textContent = String(reqInArr.length);
    if (openFriendsBtn) {
        openFriendsBtn.textContent = reqInArr.length > 0 ? `Amigos (${reqInArr.length})` : "Amigos";
    }

    if (friendsNotice) {
        friendsNotice.style.color = isErr ? "#fca5a5" : "#93c5fd";
        friendsNotice.textContent = customNotice || "";
    }

    if (friendsTabListBtn) friendsTabListBtn.classList.toggle("active", activeFriendsTab === "list");
    if (friendsTabRequestsBtn) friendsTabRequestsBtn.classList.toggle("active", activeFriendsTab === "requests");
    if (friendsTabAddBtn) friendsTabAddBtn.classList.toggle("active", activeFriendsTab === "add");
    if (friendsTabListBtn) friendsTabListBtn.classList.toggle("secondary", activeFriendsTab !== "list");
    if (friendsTabRequestsBtn) friendsTabRequestsBtn.classList.toggle("secondary", activeFriendsTab !== "requests");
    if (friendsTabAddBtn) friendsTabAddBtn.classList.toggle("secondary", activeFriendsTab !== "add");

    if (friendsAddBox) {
        friendsAddBox.style.display = activeFriendsTab === "add" ? "flex" : "none";
    }

    if (!friendsListContainer) return;
    friendsListContainer.innerHTML = "";

    if (!loggedInAccount) {
        const empty = document.createElement("div");
        empty.className = "hint";
        empty.textContent = "Inicia sesión con tu cuenta para ver y administrar tu lista de amigos.";
        friendsListContainer.appendChild(empty);
        return;
    }

    if (activeFriendsTab === "requests") {
        if (reqInArr.length === 0) {
            const empty = document.createElement("div");
            empty.className = "hint";
            empty.textContent = "No tienes solicitudes de amistad pendientes.";
            friendsListContainer.appendChild(empty);
            return;
        }

        for (const reqName of reqInArr) {
            const row = document.createElement("div");
            row.className = "friend-row is-online";

            const nameSpan = document.createElement("span");
            nameSpan.style.fontWeight = "700";
            nameSpan.textContent = reqName;

            const actions = document.createElement("div");
            actions.style.display = "flex";
            actions.style.gap = "6px";

            const acceptBtn = document.createElement("button");
            acceptBtn.type = "button";
            acceptBtn.className = "approve-btn";
            acceptBtn.textContent = "Aceptar";
            acceptBtn.addEventListener("click", () => {
                if (socket && socket.readyState === WebSocket.OPEN) {
                    socket.send(JSON.stringify({ type: "friend_respond", requesterUsername: reqName, accept: true }));
                }
            });

            const rejectBtn = document.createElement("button");
            rejectBtn.type = "button";
            rejectBtn.className = "reject-btn";
            rejectBtn.textContent = "Rechazar";
            rejectBtn.addEventListener("click", () => {
                if (socket && socket.readyState === WebSocket.OPEN) {
                    socket.send(JSON.stringify({ type: "friend_respond", requesterUsername: reqName, accept: false }));
                }
            });

            actions.appendChild(acceptBtn);
            actions.appendChild(rejectBtn);
            row.appendChild(nameSpan);
            row.appendChild(actions);
            friendsListContainer.appendChild(row);
        }
        return;
    }

    if (activeFriendsTab === "add") {
        const hint = document.createElement("div");
        hint.className = "hint";
        hint.style.textAlign = "left";
        hint.textContent = "También puedes pulsar el botón + junto al nombre de un jugador en la lista de la sala.";
        friendsListContainer.appendChild(hint);
        return;
    }

    if (friendsArr.length === 0) {
        const empty = document.createElement("div");
        empty.className = "hint";
        empty.textContent = "Aún no tienes amigos agregados. Usa el botón + en la sala o la pestaña Agregar.";
        friendsListContainer.appendChild(empty);
        return;
    }

    for (const f of friendsArr) {
        const isOnline = Boolean(f && f.online);
        const row = document.createElement("div");
        row.className = `friend-row ${isOnline ? "is-online" : "is-offline"}`;

        const left = document.createElement("div");
        left.style.display = "flex";
        left.style.alignItems = "center";
        left.style.gap = "8px";
        left.style.minWidth = "0";

        const dot = document.createElement("span");
        dot.className = `friend-status-dot ${isOnline ? "online" : "offline"}`;

        const textWrap = document.createElement("div");
        textWrap.style.display = "flex";
        textWrap.style.flexDirection = "column";
        textWrap.style.minWidth = "0";

        const titleLine = document.createElement("div");
        titleLine.style.display = "flex";
        titleLine.style.alignItems = "center";
        titleLine.style.gap = "6px";
        titleLine.style.fontWeight = "700";

        const tagPrefix = f.clanTag ? `[${f.clanTag}] ` : "";
        const nameEl = document.createElement("span");
        nameEl.textContent = `${tagPrefix}${f.username}`;

        const badgeEl = document.createElement("span");
        badgeEl.className = isOnline ? "friend-badge-on" : "friend-badge-off";
        badgeEl.textContent = isOnline ? "ON" : "OFF";

        titleLine.appendChild(nameEl);
        titleLine.appendChild(badgeEl);

        const subEl = document.createElement("span");
        subEl.style.fontSize = "11px";
        subEl.style.color = isOnline ? "#93c5fd" : "#64748b";
        subEl.textContent = isOnline
            ? `En línea • ${f.room || "sala-1"}`
            : "Desconectado";

        textWrap.appendChild(titleLine);
        textWrap.appendChild(subEl);

        left.appendChild(dot);
        left.appendChild(textWrap);

        const actions = document.createElement("div");
        actions.style.display = "flex";
        actions.style.gap = "5px";
        actions.style.flexShrink = "0";

        if (isOnline) {
            const msgBtn = document.createElement("button");
            msgBtn.type = "button";
            msgBtn.textContent = "💬";
            msgBtn.title = `Susurrar a ${f.username}`;
            msgBtn.style.padding = "4px 8px";
            msgBtn.addEventListener("click", () => {
                if (friendsModal) friendsModal.classList.remove("open");
                prepareWhisperToUser(f.username);
            });
            actions.appendChild(msgBtn);

            if (f.room && f.room !== currentRoom) {
                const joinBtn = document.createElement("button");
                joinBtn.type = "button";
                joinBtn.textContent = "Ir";
                joinBtn.title = `Unirse a ${f.room}`;
                joinBtn.style.padding = "4px 8px";
                joinBtn.style.fontSize = "11px";
                joinBtn.addEventListener("click", () => {
                    if (friendsModal) friendsModal.classList.remove("open");
                    requestJoinRoom(f.room);
                });
                actions.appendChild(joinBtn);
            }
        }

        const rmBtn = document.createElement("button");
        rmBtn.type = "button";
        rmBtn.className = "danger";
        rmBtn.textContent = "✕";
        rmBtn.title = `Eliminar a ${f.username}`;
        rmBtn.style.padding = "4px 7px";
        rmBtn.style.fontSize = "11px";
        rmBtn.addEventListener("click", () => {
            if (socket && socket.readyState === WebSocket.OPEN) {
                socket.send(JSON.stringify({ type: "friend_remove", targetUsername: f.username }));
            }
        });
        actions.appendChild(rmBtn);

        row.appendChild(left);
        row.appendChild(actions);
        friendsListContainer.appendChild(row);
    }
}

if (openFriendsBtn && friendsModal) {
    openFriendsBtn.addEventListener("click", () => {
        if (socket && socket.readyState === WebSocket.OPEN && loggedInAccount) {
            socket.send(JSON.stringify({ type: "friend_sync" }));
        }
        renderFriendsModal();
        friendsModal.classList.add("open");
    });
}

if (closeFriendsBtn && friendsModal) {
    closeFriendsBtn.addEventListener("click", () => {
        friendsModal.classList.remove("open");
    });
}

if (friendsTabListBtn) {
    friendsTabListBtn.addEventListener("click", () => {
        activeFriendsTab = "list";
        renderFriendsModal();
    });
}

if (friendsTabRequestsBtn) {
    friendsTabRequestsBtn.addEventListener("click", () => {
        activeFriendsTab = "requests";
        renderFriendsModal();
    });
}

if (friendsTabAddBtn) {
    friendsTabAddBtn.addEventListener("click", () => {
        activeFriendsTab = "add";
        renderFriendsModal();
        if (friendAddInput) friendAddInput.focus();
    });
}

if (friendAddSendBtn && friendAddInput) {
    friendAddSendBtn.addEventListener("click", () => {
        const val = friendAddInput.value.trim();
        if (!val) return;
        sendFriendRequest(val);
        friendAddInput.value = "";
    });
    friendAddInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            friendAddSendBtn.click();
        }
    });
}

function setAuthMessage(text, isSuccess = false) {
    if (!authError) return;
    authError.style.color = isSuccess ? "#86efac" : "#fca5a5";
    authError.textContent = text || "";
}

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

const openLevelsBtn = document.getElementById("openLevelsBtn");
const levelsModal = document.getElementById("levelsModal");
const closeLevelsBtn = document.getElementById("closeLevelsBtn");
const levelsCatalogList = document.getElementById("levelsCatalogList");
const levelsModalSummary = document.getElementById("levelsModalSummary");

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

let currentRoom = "sala-1";
let currentGuideId = null;
let netStatus = "Conectando...";
let socket = null;
let pseudoFullscreenActive = false;

function syncInspectLevelBanner(firsts) {
    const lvlInfo = typeof getLevelInfoFromFirsts === "function"
        ? getLevelInfoFromFirsts(firsts)
        : {
            level: 1,
            firsts: Number(firsts) || 0,
            tier: { name: "Cadete Canino", border: "#34d399" }
        };

    const banner = document.getElementById("inspectLevelBanner");
    const emblemHost = document.getElementById("inspectLevelEmblemHost");
    const heading = document.getElementById("inspectLevelHeading");
    const sub = document.getElementById("inspectLevelSub");

    if (banner) {
        banner.style.borderColor = lvlInfo.tier.border;
    }
    if (emblemHost) {
        emblemHost.innerHTML = "";
        if (typeof createLevelEmblemElement === "function") {
            emblemHost.appendChild(createLevelEmblemElement(firsts, 40));
        }
    }
    if (heading) {
        heading.textContent = `Nivel ${lvlInfo.level} / 100 • ${lvlInfo.tier.name}`;
    }
    if (sub) {
        sub.textContent = `${lvlInfo.firsts.toLocaleString("es-CO")} Firsts acumulados`;
    }
}

function renderLevelsCatalogModal() {
    if (!levelsCatalogList) return;
    const myLevelInfo = typeof getLevelInfoFromFirsts === "function"
        ? getLevelInfoFromFirsts(profile.firsts)
        : { level: 1, firsts: profile.firsts || 0 };

    if (levelsModalSummary) {
        levelsModalSummary.textContent = `Niveles del 1 al 100 • Nivel máximo: Nivel 100 (200.000 Firsts) • Tu nivel actual: Nivel ${myLevelInfo.level} (${myLevelInfo.firsts.toLocaleString("es-CO")} Firsts)`;
    }

    levelsCatalogList.innerHTML = "";

    for (let lvl = 1; lvl <= 100; lvl++) {
        const reqFirsts = typeof getRequiredFirstsForLevel === "function"
            ? getRequiredFirstsForLevel(lvl)
            : 0;
        const nextReq = lvl < 100 && typeof getRequiredFirstsForLevel === "function"
            ? getRequiredFirstsForLevel(lvl + 1)
            : null;
        const tier = typeof getLevelTierSpec === "function"
            ? getLevelTierSpec(lvl)
            : { name: "Cadete Canino" };

        const row = document.createElement("div");
        row.className = "title-row";
        if (lvl === myLevelInfo.level) {
            row.classList.add("current");
        } else if (myLevelInfo.level > lvl) {
            row.classList.add("unlocked");
        }
        if (lvl === 100) {
            row.classList.add("mythic");
        }

        const left = document.createElement("div");
        left.style.display = "flex";
        left.style.alignItems = "center";
        left.style.gap = "10px";
        left.style.minWidth = "0";

        if (typeof createLevelEmblemElementForLevel === "function") {
            left.appendChild(createLevelEmblemElementForLevel(lvl, 24));
        }

        const infoCol = document.createElement("div");
        infoCol.style.display = "flex";
        infoCol.style.flexDirection = "column";

        const titleEl = document.createElement("strong");
        titleEl.textContent = `Nivel ${lvl} — ${tier.name}`;

        const rangeEl = document.createElement("span");
        rangeEl.className = "shop-item-desc";
        rangeEl.textContent = nextReq !== null
            ? `${reqFirsts.toLocaleString("es-CO")} a ${(Math.max(reqFirsts, nextReq - 1)).toLocaleString("es-CO")} Firsts`
            : "Meta máxima: 200.000 Firsts";

        infoCol.appendChild(titleEl);
        infoCol.appendChild(rangeEl);
        left.appendChild(infoCol);

        const right = document.createElement("div");
        right.style.display = "flex";
        right.style.alignItems = "center";
        right.style.gap = "8px";
        right.style.flexShrink = "0";

        const reqBadge = document.createElement("span");
        reqBadge.className = "title-req";
        reqBadge.textContent = `${reqFirsts.toLocaleString("es-CO")} F`;

        const statusBadge = document.createElement("span");
        statusBadge.className = "title-badge";
        if (lvl === myLevelInfo.level) {
            statusBadge.textContent = "Actual";
        } else if (myLevelInfo.level > lvl) {
            statusBadge.textContent = "Superado";
        } else {
            statusBadge.textContent = "Pendiente";
        }

        right.appendChild(reqBadge);
        right.appendChild(statusBadge);

        row.appendChild(left);
        row.appendChild(right);
        levelsCatalogList.appendChild(row);
    }
}

if (openLevelsBtn && levelsModal) {
    openLevelsBtn.addEventListener("click", () => {
        renderLevelsCatalogModal();
        levelsModal.classList.add("open");
    });
}

if (closeLevelsBtn && levelsModal) {
    closeLevelsBtn.addEventListener("click", () => {
        levelsModal.classList.remove("open");
    });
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
let mapSyncChannel = null;
try {
    if (typeof BroadcastChannel !== "undefined") {
        mapSyncChannel = new BroadcastChannel(MAP_CHANNEL_NAME);
    }
} catch (_) { }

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

function appendWhisperMessage(senderName, targetName, senderColor, text, isOutgoing = false) {
    if (!chatMessages) return;
    const line = document.createElement("div");
    line.className = "chat-line chat-whisper";
    line.style.color = "#e879f9";

    const prefix = document.createElement("strong");
    prefix.textContent = isOutgoing
        ? `[Susurro → ${targetName}]: `
        : `[Susurro de ${senderName}]: `;
    prefix.style.color = senderColor || "#f0abfc";

    const body = document.createElement("span");
    body.textContent = text;

    line.appendChild(prefix);
    line.appendChild(body);
    chatMessages.appendChild(line);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function sendWhisperCommand(targetName, text) {
    const cleanTarget = String(targetName || "").trim();
    const cleanText = String(text || "").trim();
    if (!cleanTarget || !cleanText) {
        appendSystemMessage("Uso: /w <usuario> <mensaje> (o /r <mensaje> para responder).");
        return;
    }

    if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(
            JSON.stringify({
                type: "whisper",
                targetName: cleanTarget,
                text: cleanText
            })
        );
    } else {
        appendWhisperMessage(profile.username, cleanTarget, profile.color, cleanText, true);
    }
}

function prepareWhisperToUser(targetUsername) {
    const cleanTarget = String(targetUsername || "").trim();
    if (!cleanTarget || !chatInput) return;
    chatInput.value = `/w ${cleanTarget} `;
    chatInput.focus();
    const len = chatInput.value.length;
    try {
        chatInput.setSelectionRange(len, len);
    } catch (_) { }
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
    profile.friends = Array.isArray(acc.friends) ? acc.friends : [];
    profile.friendRequestsIn = Array.isArray(acc.friendRequestsIn) ? acc.friendRequestsIn : [];
    profile.friendRequestsOut = Array.isArray(acc.friendRequestsOut) ? acc.friendRequestsOut : [];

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
    profile.friends = [];
    profile.friendRequestsIn = [];
    profile.friendRequestsOut = [];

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
    syncMapLoaderPermissions();
    renderClanModal();
    renderFriendsModal();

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
        setAuthMessage("Completa usuario y contraseña.", false);
        return;
    }

    if (!socket || socket.readyState !== WebSocket.OPEN) {
        setAuthMessage("No hay conexión con el servidor WebSocket.", false);
        return;
    }

    setAuthMessage("Conectando con cuenta...", false);
    socket.send(
        JSON.stringify({
            type,
            username,
            password
        })
    );
}

if (toggleRecoverBtn && tfdRecoverBox) {
    toggleRecoverBtn.addEventListener("click", () => {
        const isOpen = tfdRecoverBox.style.display === "flex";
        tfdRecoverBox.style.display = isOpen ? "none" : "flex";
        setAuthMessage("", false);
    });
}

if (submitRecoverPasswordBtn) {
    submitRecoverPasswordBtn.addEventListener("click", () => {
        const username = authUsername ? authUsername.value.trim() : "";
        const secret = recoverSecretInput ? recoverSecretInput.value.trim() : "";
        const newPassword = recoverNewPasswordInput ? recoverNewPasswordInput.value : "";

        if (!username || !newPassword || newPassword.length < 4) {
            setAuthMessage("Escribe tu usuario y una nueva contraseña (mínimo 4 caracteres).", false);
            return;
        }

        if (!socket || socket.readyState !== WebSocket.OPEN) {
            setAuthMessage("No hay conexión con el servidor WebSocket.", false);
            return;
        }

        setAuthMessage("Actualizando contraseña...", false);
        socket.send(
            JSON.stringify({
                type: "recover_password",
                username,
                secret,
                newPassword
            })
        );
    });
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
        setAuthMessage("", false);
        if (tfdRecoverBox) tfdRecoverBox.style.display = "none";
        authModal.classList.remove("open");
    });
}

if (openAccountBtn && authModal) {
    openAccountBtn.addEventListener("click", () => {
        setAuthMessage("", false);
        if (tfdRecoverBox) tfdRecoverBox.style.display = "none";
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
    if (recoverSecretInput) recoverSecretInput.value = "";
    if (recoverNewPasswordInput) recoverNewPasswordInput.value = "";
    if (tfdRecoverBox) tfdRecoverBox.style.display = "none";
    setAuthMessage("", false);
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
    arrivedThisRound = false;
    afkIdleTimer = 0;
    afkEliminatedThisRound = false;
    player.afkEliminated = false;
    lastAfkX = null;
    lastAfkY = null;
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
    syncMapLoaderPermissions();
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
        if (typeof resetLocalRoundFlags === "function") resetLocalRoundFlags();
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

        const lvlInfo = typeof getLevelInfoFromFirsts === "function"
            ? getLevelInfoFromFirsts(profile.firsts)
            : {
                level: 1,
                firsts: profile.firsts || 0,
                nextLevelFirsts: 25,
                progressPercent: 0,
                tier: { name: "Cadete Canino", border: "#34d399" }
            };

        const emblemHost = document.getElementById("profileLevelEmblemHost");
        const levelHeading = document.getElementById("profileLevelHeading");
        const levelSub = document.getElementById("profileLevelSub");
        const levelBarFill = document.getElementById("profileLevelBarFill");
        const levelBanner = document.getElementById("profileLevelBanner");

        if (emblemHost) {
            emblemHost.innerHTML = "";
            if (typeof createLevelEmblemElement === "function") {
                emblemHost.appendChild(createLevelEmblemElement(profile.firsts, 42));
            }
        }
        if (levelBanner) {
            levelBanner.style.borderColor = lvlInfo.tier.border;
        }
        if (levelHeading) {
            levelHeading.textContent = `Nivel ${lvlInfo.level} / 100 • ${lvlInfo.tier.name}`;
        }
        if (levelSub) {
            levelSub.textContent =
                lvlInfo.level >= 100
                    ? `Nivel máximo alcanzado (${lvlInfo.firsts.toLocaleString("es-CO")} Firsts)`
                    : `${lvlInfo.firsts.toLocaleString("es-CO")} / ${lvlInfo.nextLevelFirsts.toLocaleString("es-CO")} Firsts para Nivel ${lvlInfo.level + 1}`;
        }
        if (levelBarFill) {
            levelBarFill.style.width = `${lvlInfo.progressPercent}%`;
        }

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

        const lowerText = cleanText.toLowerCase();

        if (lowerText.startsWith("/c ")) {
            sendClanChatMessage(cleanText.slice(3));
            chatInput.value = "";
            chatInput.blur();
            return;
        }

        if (lowerText.startsWith("/w ") || lowerText.startsWith("/susurro ")) {
            const parts = cleanText.split(/\s+/);
            const targetUser = parts[1] || "";
            const whisperBody = cleanText.slice(parts[0].length + 1 + targetUser.length).trim();
            sendWhisperCommand(targetUser, whisperBody);
            chatInput.value = "";
            chatInput.blur();
            return;
        }

        if (lowerText.startsWith("/r ")) {
            const replyBody = cleanText.slice(3).trim();
            if (!lastWhisperSender) {
                appendSystemMessage("Nadie te ha susurrado aún para usar /r.");
            } else {
                sendWhisperCommand(lastWhisperSender, replyBody);
            }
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

function emitAccessoryParticles(runner) {
    if (!runner || !runner.equippedAccessory || runner.equippedAccessory === "none") return;
    const acc = runner.equippedAccessory;
    const speed = Math.hypot(runner.vx || 0, runner.vy || 0);
    const activeMovement = speed > 15 || runner.isClimbing || runner.onGround === false;

    const cx = runner.x + runner.width / 2;
    const by = runner.y + runner.height;

    if (acc === "flames_inferno" && Math.random() < (activeMovement ? 0.65 : 0.22)) {
        spawnParticles(cx + (Math.random() - 0.5) * 16, by, 1, {
            color: Math.random() < 0.55 ? "#ff5500" : "#facc15",
            minSpeed: 20,
            maxSpeed: 75,
            minSize: 3,
            maxSize: 6.5,
            life: 0.32,
            gravity: -90,
            baseAngle: -Math.PI / 2,
            spreadAngle: Math.PI * 0.7
        });
    } else if (acc === "flames_blue" && Math.random() < (activeMovement ? 0.65 : 0.22)) {
        spawnParticles(cx + (Math.random() - 0.5) * 16, by, 1, {
            color: Math.random() < 0.55 ? "#00b4d8" : "#90e0ef",
            minSpeed: 22,
            maxSpeed: 80,
            minSize: 3,
            maxSize: 6.5,
            life: 0.32,
            gravity: -95,
            baseAngle: -Math.PI / 2,
            spreadAngle: Math.PI * 0.7
        });
    } else if (acc === "sparks_volt" && activeMovement && Math.random() < 0.55) {
        spawnParticles(cx, by - 4, 1, {
            color: Math.random() < 0.5 ? "#a3e635" : "#fde047",
            minSpeed: 45,
            maxSpeed: 130,
            minSize: 2.5,
            maxSize: 5,
            life: 0.24,
            gravity: 140
        });
    } else if (acc === "star_trail" && activeMovement && Math.random() < 0.5) {
        spawnParticles(cx - (runner.facing || 1) * 8, runner.y + runner.height * 0.55, 1, {
            color: Math.random() < 0.5 ? "#f472b6" : "#fde68a",
            minSpeed: 15,
            maxSpeed: 55,
            minSize: 3,
            maxSize: 5.5,
            life: 0.38,
            gravity: -20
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
        cjCooldown: 0,
        lastCjTime: 0,
        cjImpulseVx: 0,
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
        afkEliminated: false,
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
        registerPlayerActivity();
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
                    const inspectedEntry = {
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
                    };
                    syncInspectLevelBanner(inspectedEntry.firsts);
                    openInspectModal(inspectedEntry);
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
            afkEliminated: Boolean(p.afkEliminated),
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
        afkEliminated: p.afkEliminated !== undefined ? Boolean(p.afkEliminated) : Boolean(prev.afkEliminated),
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

        const levelBadge = typeof createLevelEmblemElement === "function"
            ? createLevelEmblemElement(entry.firsts, 18)
            : null;

        const guideTag =
            currentMode.id === "guia" && entry.id && entry.id === currentGuideId ? " 🛡️" : "";
        const clanPrefix = entry.clanTag ? `[${entry.clanTag}] ` : "";
        const label = document.createElement("span");
        label.textContent = entry.isMe
            ? `${clanPrefix}${entry.name}${guideTag} (Tú)`
            : `${clanPrefix}${entry.name}${guideTag}`;

        const rightBox = document.createElement("span");
        rightBox.style.display = "inline-flex";
        rightBox.style.alignItems = "center";
        rightBox.style.gap = "5px";

        if (!entry.isMe) {
            const whisperBtn = document.createElement("button");
            whisperBtn.type = "button";
            whisperBtn.textContent = "💬";
            whisperBtn.title = `Susurrar a ${entry.name}`;
            whisperBtn.style.background = "transparent";
            whisperBtn.style.border = "1px solid rgba(232, 121, 249, 0.35)";
            whisperBtn.style.borderRadius = "6px";
            whisperBtn.style.padding = "1px 5px";
            whisperBtn.style.fontSize = "11px";
            whisperBtn.style.cursor = "pointer";
            whisperBtn.style.lineHeight = "1.2";
            whisperBtn.addEventListener("click", (ev) => {
                ev.stopPropagation();
                prepareWhisperToUser(entry.name);
            });
            rightBox.appendChild(whisperBtn);

            if (!entry.isGuest) {
                const rel = getFriendRelationStatus(entry.name);
                const addFriendBtn = document.createElement("button");
                addFriendBtn.type = "button";
                addFriendBtn.style.borderRadius = "6px";
                addFriendBtn.style.padding = "1px 6px";
                addFriendBtn.style.fontSize = "11px";
                addFriendBtn.style.lineHeight = "1.2";

                if (rel === "friend") {
                    addFriendBtn.textContent = "✓";
                    addFriendBtn.title = `${entry.name} ya es tu amigo`;
                    addFriendBtn.style.background = "rgba(34, 197, 94, 0.2)";
                    addFriendBtn.style.border = "1px solid rgba(34, 197, 94, 0.5)";
                    addFriendBtn.style.color = "#4ade80";
                } else if (rel === "pending_out") {
                    addFriendBtn.textContent = "⏳";
                    addFriendBtn.title = `Solicitud enviada a ${entry.name}`;
                    addFriendBtn.style.background = "rgba(250, 204, 21, 0.16)";
                    addFriendBtn.style.border = "1px solid rgba(250, 204, 21, 0.45)";
                    addFriendBtn.style.color = "#facc15";
                } else {
                    addFriendBtn.textContent = "+";
                    addFriendBtn.title = `Agregar a ${entry.name} como amigo`;
                    addFriendBtn.style.background = "rgba(2, 132, 199, 0.25)";
                    addFriendBtn.style.border = "1px solid rgba(56, 189, 248, 0.5)";
                    addFriendBtn.style.color = "#7dd3fc";
                    addFriendBtn.addEventListener("click", (ev) => {
                        ev.stopPropagation();
                        sendFriendRequest(entry.name);
                    });
                }
                rightBox.appendChild(addFriendBtn);
            }
        }

        const firstsSpan = document.createElement("span");
        firstsSpan.className = "roster-firsts";
        firstsSpan.textContent = `${entry.firsts} F`;
        rightBox.appendChild(firstsSpan);

        nameBox.appendChild(dot);
        if (levelBadge) nameBox.appendChild(levelBadge);
        nameBox.appendChild(label);
        li.appendChild(nameBox);
        li.appendChild(rightBox);

        li.addEventListener("click", () => {
            if (entry.isMe) {
                if (openProfileBtn) openProfileBtn.click();
                return;
            }
            syncInspectLevelBanner(entry.firsts);
            openInspectModal(entry);
        });

        rosterList.appendChild(li);
    }
}

let roundTime = 0;
let roundGraceTimer = 0;
let roundDeaths = 0;
let statusMessage = "";
let claimedThisRound = false;
let breadCollectedThisRound = false;
let afkIdleTimer = 0;
let afkEliminatedThisRound = false;
let lastAfkX = null;
let lastAfkY = null;
let activeSpawnPoint = { x: 110, y: 340 };

function registerPlayerActivity() {
    afkIdleTimer = 0;
    if (typeof player !== "undefined") {
        lastAfkX = player.x;
        lastAfkY = player.y;
    }
}

function eliminatePlayerForAfk() {
    if (afkEliminatedThisRound || (typeof arrivedThisRound !== "undefined" && arrivedThisRound)) return;
    afkEliminatedThisRound = true;
    player.afkEliminated = true;
    player.hasGem = false;
    player.vx = 0;
    player.vy = 0;
    player.isClimbing = false;
    statusMessage = "💤 Quedaste fuera de esta ronda por 20s de inactividad.";
    appendSystemMessage("💤 Quedaste fuera de esta ronda por llevar 20s sin moverte.");
    sendPlayerState();

    if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(
            JSON.stringify({
                type: "player_afk_out",
                expectedMapIndex: currentMapIndex
            })
        );
    }
}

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
    player.cjCooldown = 0;
    player.lastCjTime = 0;
    player.cjImpulseVx = 0;
    player.onGround = false;
    player.standingPlatform = null;
    player.touchingWall = 0;
    player.wallMaterial = "wood";
    player.wallBlockSpec = null;
    player.isClimbing = false;
    player.hasGem = false;
    player.stamina = player.maxStamina;
    lastAfkX = player.x;
    lastAfkY = player.y;
    statusMessage = reason;
}

loadClansCache();
syncPlayerClanFromRegistry();
loadCustomMapsCache();
ensureEditorBarUi();
ensureTopClansButton();
ensureClanModalUi();
updateHudSummary();
syncMapLoaderPermissions();
renderRoster();
renderClanModal();
renderFriendsModal();
loadMap(0);
if (typeof resetLocalRoundFlags === "function") {
    resetLocalRoundFlags();
}
syncMapLoaderPermissions();
appendSystemMessage("Bienvenido a la sala. ¡Recoge el pan 🥖 y llega a la casita de perros!");