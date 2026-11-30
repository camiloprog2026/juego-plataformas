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
syncPlayerClanFromRegistry();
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







