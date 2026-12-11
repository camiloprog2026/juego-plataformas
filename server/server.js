require("dotenv").config();
const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const WebSocket = require("ws");
const db = require("./db");

const PORT = process.env.PORT || 3001;
const ACCOUNTS_FILE = path.join(__dirname, "accounts.json");
const NEQUI_ORDERS_FILE = path.join(__dirname, "nequi_orders.json");
const APPROVED_MAPS_FILE = path.join(__dirname, "approved_maps.json");
const PENDING_MAPS_FILE = path.join(__dirname, "pending_maps.json");
const ADMIN_USERNAME = "camilo";
const CLAN_CREATE_COST_BREADS = 5;
const STANDARD_ROUND_DURATION_SEC = 60;
const SERVER_AFK_TIMEOUT_MS = 20000;

const GEM_PACKAGES = {
    pkg_10: { id: "pkg_10", gems: 10, cop: 2000 },
    pkg_25: { id: "pkg_25", gems: 25, cop: 4500 },
    pkg_60: { id: "pkg_60", gems: 60, cop: 9500 },
    pkg_120: { id: "pkg_120", gems: 120, cop: 17000 }
};

const SHOP_ITEMS = {
    color_neon_cyan: { currency: "breads", price: 2, kind: "color", value: "#00f5d4", name: "Cian Eléctrico" },
    color_crimson_rose: { currency: "breads", price: 4, kind: "color", value: "#ff2a6d", name: "Carmesí" },
    hat_visor: { currency: "breads", price: 6, kind: "hat", value: "visor", name: "Visor Cibernético" },
    acc_aura_gold: { currency: "breads", price: 8, kind: "accessory", value: "aura_gold", name: "Aura Dorada" },
    color_galaxy_pink: { currency: "gems", price: 10, kind: "color", value: "#ff4ecd", name: "Neón Fucsia" },
    color_lime_volt: { currency: "gems", price: 15, kind: "color", value: "#a3e635", name: "Lima Voltaje" },
    color_skin_husky: { currency: "gems", price: 20, kind: "color", value: "skin:husky", name: "Piel Husky Ártico" },
    color_skin_tiger: { currency: "gems", price: 25, kind: "color", value: "skin:tiger", name: "Piel Tigre Fuego" },
    color_skin_galaxy: { currency: "gems", price: 35, kind: "color", value: "skin:galaxy", name: "Piel Galaxia Cósmica" },
    color_skin_shadow: { currency: "gems", price: 45, kind: "color", value: "skin:shadow", name: "Piel Sombra Real" },
    hat_halo: { currency: "gems", price: 20, kind: "hat", value: "halo", name: "Halo Celestial" },
    hat_demon_horns: { currency: "gems", price: 25, kind: "hat", value: "horns", name: "Cuernos Ígneos" },
    hat_royal_crown: { currency: "gems", price: 35, kind: "hat", value: "royal_crown", name: "Corona Imperial" },
    acc_aura_frost: { currency: "gems", price: 25, kind: "accessory", value: "aura_frost", name: "Aura Escarcha" },
    acc_flames_inferno: { currency: "gems", price: 35, kind: "accessory", value: "flames_inferno", name: "Flamas Infernales 🔥" },
    acc_flames_blue: { currency: "gems", price: 40, kind: "accessory", value: "flames_blue", name: "Llama Azul Astral 🔥" },
    acc_sparks_volt: { currency: "gems", price: 30, kind: "accessory", value: "sparks_volt", name: "Chispas de Voltaje ⚡" },
    acc_star_trail: { currency: "gems", price: 45, kind: "accessory", value: "star_trail", name: "Estela Estelar ✨" }
};

const MIME_TYPES = {
    ".html": "text/html; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".txt": "text/plain; charset=utf-8",
    ".xml": "application/xml; charset=utf-8",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".svg": "image/svg+xml"
};

function loadJsonFile(filePath, fallback) {
    try {
        if (fs.existsSync(filePath)) {
            const raw = fs.readFileSync(filePath, "utf8");
            const parsed = JSON.parse(raw);
            if (parsed && typeof parsed === "object") {
                return parsed;
            }
        }
    } catch (err) {
        console.error(`Error leyendo ${path.basename(filePath)}:`, err.message);
    }
    return fallback;
}

let accountsDb = {};
let nequiOrdersDb = {};
let approvedMapsDb = [];
let pendingMapsDb = new Map();
let clansDb = [];
let clanChatDb = [];

function normalizeClanTag(rawTag) {
    return String(rawTag || "")
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, "")
        .slice(0, 5);
}

function findClanByMember(username) {
    if (!username) return null;
    const lower = String(username).toLowerCase();
    return (
        clansDb.find(
            (c) =>
                Array.isArray(c.members) &&
                c.members.some((m) => String(m.username || "").toLowerCase() === lower)
        ) || null
    );
}

function findAccountByUsername(username) {
    if (!username) return null;
    if (accountsDb[username]) return { key: username, acc: accountsDb[username] };
    const lower = String(username).toLowerCase();
    for (const [k, v] of Object.entries(accountsDb)) {
        if (String(k).toLowerCase() === lower) {
            return { key: k, acc: v };
        }
    }
    return null;
}

function ensureFriendFields(acc) {
    if (!acc || typeof acc !== "object") return;
    if (!Array.isArray(acc.friends)) acc.friends = [];
    if (!Array.isArray(acc.friendRequestsIn)) acc.friendRequestsIn = [];
    if (!Array.isArray(acc.friendRequestsOut)) acc.friendRequestsOut = [];
}

function getOnlineUserMap() {
    const map = new Map();
    for (const c of clients.values()) {
        if (c.ws.readyState !== WebSocket.OPEN) continue;
        if (c.accountUsername) {
            map.set(String(c.accountUsername).toLowerCase(), {
                username: c.accountUsername,
                room: c.room || "sala-1",
                color: c.state?.color || "#b46535"
            });
        }
    }
    return map;
}

function getFriendsPayloadForAccount(acc) {
    ensureFriendFields(acc);
    const onlineMap = getOnlineUserMap();

    const friends = acc.friends.map((fname) => {
        const found = findAccountByUsername(fname);
        const canonicalName = found ? found.key : fname;
        const onlineInfo = onlineMap.get(String(canonicalName).toLowerCase());
        const memberClan = findClanByMember(canonicalName);
        return {
            username: canonicalName,
            online: Boolean(onlineInfo),
            room: onlineInfo ? onlineInfo.room : null,
            color: found?.acc?.color || onlineInfo?.color || "#94a3b8",
            firsts: found?.acc ? Number(found.acc.firsts) || 0 : 0,
            clanTag: memberClan ? normalizeClanTag(memberClan.tag) : ""
        };
    });

    friends.sort((a, b) => {
        if (a.online !== b.online) return a.online ? -1 : 1;
        return String(a.username).localeCompare(String(b.username));
    });

    return {
        friends,
        requestsIn: [...acc.friendRequestsIn],
        requestsOut: [...acc.friendRequestsOut]
    };
}

function sendFriendsStateToUser(username, notice = "", isError = false) {
    const found = findAccountByUsername(username);
    if (!found || !found.acc) return;
    ensureFriendFields(found.acc);
    const payload = {
        type: "friends_state",
        ...getFriendsPayloadForAccount(found.acc),
        notice,
        isError
    };
    const raw = JSON.stringify(payload);
    for (const c of clients.values()) {
        if (
            c.ws.readyState === WebSocket.OPEN &&
            c.accountUsername &&
            String(c.accountUsername).toLowerCase() === String(found.key).toLowerCase()
        ) {
            c.ws.send(raw);
        }
    }
}

function broadcastFriendsPresenceUpdate() {
    for (const c of clients.values()) {
        if (c.ws.readyState === WebSocket.OPEN && c.accountUsername) {
            sendFriendsStateToUser(c.accountUsername);
        }
    }
}

async function persistAccount(username) {
    const found = findAccountByUsername(username);
    if (!found || !found.acc) return;
    ensureFriendFields(found.acc);
    try {
        await db.saveAccount(found.key, found.acc);
    } catch (err) {
        console.error(`Error guardando cuenta "${found.key}" en DB:`, err.message);
    }
}

async function persistNequiOrder(orderKey) {
    if (!orderKey || !nequiOrdersDb[orderKey]) return;
    try {
        await db.saveNequiOrder(orderKey, nequiOrdersDb[orderKey]);
    } catch (err) {
        console.error(`Error guardando orden Nequi "${orderKey}":`, err.message);
    }
}

async function persistPendingMap(mapObj) {
    if (!mapObj || !mapObj.id) return;
    try {
        await db.upsertPendingMap(mapObj);
    } catch (err) {
        console.error(`Error guardando mapa pendiente "${mapObj.id}":`, err.message);
    }
}

async function removePendingMap(mapId) {
    if (!mapId) return;
    try {
        await db.deletePendingMap(mapId);
    } catch (err) {
        console.error(`Error eliminando mapa pendiente "${mapId}":`, err.message);
    }
}

async function persistApprovedMaps() {
    try {
        await db.syncApprovedMaps(approvedMapsDb);
    } catch (err) {
        console.error("Error sincronizando mapas aprobados:", err.message);
    }
}

async function persistClans() {
    try {
        await db.syncClans(clansDb);
    } catch (err) {
        console.error("Error sincronizando clanes:", err.message);
    }
}

function getPendingNequiOrders() {
    const list = [];
    for (const [orderKey, order] of Object.entries(nequiOrdersDb)) {
        if (order && order.status === "pending") {
            list.push({ orderKey, ...order });
        }
    }
    list.sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
    return list;
}

const TOTAL_MAPS = 4;
const MAX_GUIDE_PLANKS = 4;

function isMapAllowedInRoom(mapObj, roomName) {
    if (!mapObj) return false;
    const target = mapObj.targetRoom || "all";
    return target === "all" || target === roomName;
}

function getRoomRotationCount(roomName) {
    const customCount = approvedMapsDb.filter((m) => isMapAllowedInRoom(m, roomName)).length;
    return TOTAL_MAPS + customCount;
}

function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
    const derived = crypto.scryptSync(password, salt, 64).toString("hex");
    return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
    if (!storedHash || !storedHash.includes(":")) return false;
    const [salt, expectedHex] = storedHash.split(":");
    const derivedBuf = crypto.scryptSync(password, salt, 64);
    const expectedBuf = Buffer.from(expectedHex, "hex");
    if (derivedBuf.length !== expectedBuf.length) return false;
    return crypto.timingSafeEqual(derivedBuf, expectedBuf);
}

function getPublicAccountData(acc) {
    ensureFriendFields(acc);
    const memberClan = findClanByMember(acc.username);
    return {
        username: acc.username,
        color: acc.color || "#b46535",
        hat: acc.hat || "none",
        equippedAccessory: acc.equippedAccessory || "none",
        unlockedItems: Array.isArray(acc.unlockedItems) ? acc.unlockedItems : [],
        firsts: Number(acc.firsts) || 0,
        rounds: Number(acc.rounds) || 0,
        breads: Number(acc.breads) || 0,
        gems: Number(acc.gems) || 0,
        bestTime: typeof acc.bestTime === "number" ? acc.bestTime : null,
        clanId: memberClan ? memberClan.id : null,
        clanTag: memberClan ? normalizeClanTag(memberClan.tag) : "",
        ...getFriendsPayloadForAccount(acc)
    };
}

function getLeaderboardData() {
    const list = Object.values(accountsDb).map((acc) => {
        const memberClan = findClanByMember(acc.username);
        return {
            username: acc.username,
            color: acc.color || "#b46535",
            hat: acc.hat || "none",
            equippedAccessory: acc.equippedAccessory || "none",
            firsts: Number(acc.firsts) || 0,
            rounds: Number(acc.rounds) || 0,
            bestTime: typeof acc.bestTime === "number" ? acc.bestTime : null,
            clanId: memberClan ? memberClan.id : null,
            clanTag: memberClan ? normalizeClanTag(memberClan.tag) : "",
            isGuest: false
        };
    });

    list.sort((a, b) => {
        if (b.firsts !== a.firsts) return b.firsts - a.firsts;
        if (a.bestTime !== null && b.bestTime !== null && a.bestTime !== b.bestTime) {
            return a.bestTime - b.bestTime;
        }
        if (a.bestTime !== null && b.bestTime === null) return -1;
        if (a.bestTime === null && b.bestTime !== null) return 1;
        return b.rounds - a.rounds;
    });

    return list;
}

const server = http.createServer((req, res) => {
    const reqPath = (req.url || "/").split("?")[0];

    if (reqPath === "/robots.txt") {
        const robotsContent =
            "User-agent: *\nAllow: /\n\nSitemap: https://juego-plataformas.onrender.com/sitemap.xml\n";
        res.writeHead(200, {
            "Content-Type": "text/plain; charset=utf-8",
            "Cache-Control": "public, max-age=60"
        });
        res.end(robotsContent);
        return;
    }

    if (reqPath === "/sitemap.xml") {
        const sitemapContent =
            `<?xml version="1.0" encoding="UTF-8"?>\n` +
            `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
            `  <url>\n` +
            `    <loc>https://juego-plataformas.onrender.com/</loc>\n` +
            `    <lastmod>2026-12-08</lastmod>\n` +
            `    <changefreq>daily</changefreq>\n` +
            `    <priority>1.0</priority>\n` +
            `  </url>\n` +
            `</urlset>\n`;
        res.writeHead(200, {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, max-age=3600"
        });
        res.end(sitemapContent);
        return;
    }

    const resolvedRoot = path.resolve(__dirname);
    const candidatePath = path.resolve(resolvedRoot, reqPath === "/" ? "index.html" : reqPath.replace(/^\/+/, ""));

    if (!candidatePath.startsWith(resolvedRoot + path.sep) && candidatePath !== resolvedRoot) {
        res.writeHead(403);
        res.end("Forbidden");
        return;
    }

    fs.stat(candidatePath, (err, stats) => {
        if (err || !stats.isFile()) {
            res.writeHead(404);
            res.end("Not found");
            return;
        }

        const ext = path.extname(candidatePath).toLowerCase();
        res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
        fs.createReadStream(candidatePath).pipe(res);
    });
});

const wss = new WebSocket.Server({ server });

let nextId = 1;
const clients = new Map();
const rooms = new Map();

function resolveRoomMode(roomName) {
    const normalized = String(roomName || "").toLowerCase();
    if (normalized.includes("sprint") || normalized === "sala-2") {
        return { id: "sprint", roundLimit: 25 };
    }
    if (normalized.includes("guia") || normalized.includes("chaman") || normalized === "sala-3") {
        return { id: "guia", roundLimit: STANDARD_ROUND_DURATION_SEC };
    }
    return { id: "clasico", roundLimit: STANDARD_ROUND_DURATION_SEC };
}

function getOrCreateRoom(roomName) {
    const cleanName = String(roomName || "sala-1")
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9_-]/g, "")
        .slice(0, 16) || "sala-1";

    if (!rooms.has(cleanName)) {
        rooms.set(cleanName, {
            name: cleanName,
            mapIndex: 0,
            roundStartTime: Date.now(),
            roundClaimed: false,
            roundWinnerId: null,
            roundArrivals: [],
            roundEliminatedIds: new Set(),
            roundAdvancing: false,
            nextRoundTimer: null,
            guideId: null,
            guideCursor: -1,
            planks: []
        });
    }
    return rooms.get(cleanName);
}

function getRoomClients(roomName) {
    const list = [];
    for (const client of clients.values()) {
        if (client.ws.readyState === WebSocket.OPEN && client.room === roomName) {
            list.push(client);
        }
    }
    return list;
}

function ensureRoomGuide(room) {
    const mode = resolveRoomMode(room.name);
    const roomClients = getRoomClients(room.name);

    if (mode.id !== "guia" || roomClients.length === 0) {
        room.guideId = null;
        return null;
    }

    const currentIndex = roomClients.findIndex((c) => c.id === room.guideId);
    if (currentIndex === -1) {
        const nextIndex = (((room.guideCursor + 1) % roomClients.length) + roomClients.length) % roomClients.length;
        room.guideCursor = nextIndex;
        room.guideId = roomClients[nextIndex].id;
    } else {
        room.guideCursor = currentIndex;
    }

    return room.guideId;
}

function rotateRoomGuide(room) {
    const mode = resolveRoomMode(room.name);
    const roomClients = getRoomClients(room.name);

    if (mode.id !== "guia" || roomClients.length === 0) {
        room.guideId = null;
        room.guideCursor = -1;
        return null;
    }

    const currentIndex = roomClients.findIndex((c) => c.id === room.guideId);
    const baseIndex = currentIndex >= 0 ? currentIndex : room.guideCursor;
    const nextIndex = (((baseIndex + 1) % roomClients.length) + roomClients.length) % roomClients.length;

    room.guideCursor = nextIndex;
    room.guideId = roomClients[nextIndex].id;
    return room.guideId;
}

function broadcastToRoom(roomName, payload, excludeId = null) {
    const raw = JSON.stringify(payload);
    for (const client of clients.values()) {
        if (client.id === excludeId) continue;
        if (client.ws.readyState === WebSocket.OPEN && client.room === roomName) {
            client.ws.send(raw);
        }
    }
}

function broadcastAll(payload) {
    const raw = JSON.stringify(payload);
    for (const client of clients.values()) {
        if (client.ws.readyState === WebSocket.OPEN) {
            client.ws.send(raw);
        }
    }
}

function notifyAdmins(payload) {
    const raw = JSON.stringify(payload);
    for (const client of clients.values()) {
        if (
            client.ws.readyState === WebSocket.OPEN &&
            client.accountUsername &&
            String(client.accountUsername).toLowerCase() === ADMIN_USERNAME
        ) {
            client.ws.send(raw);
        }
    }
}

function serializeClientState(client) {
    const found = client.accountUsername ? findAccountByUsername(client.accountUsername) : null;
    const acc = found ? found.acc : null;
    const memberClan = client.accountUsername ? findClanByMember(client.accountUsername) : null;
    return {
        id: client.id,
        name: client.state.name,
        color: client.state.color,
        hat: client.state.hat,
        equippedAccessory: acc ? (acc.equippedAccessory || "none") : (client.state.equippedAccessory || "none"),
        equippedTitle: client.state.equippedTitle || "auto",
        clanId: memberClan ? memberClan.id : null,
        clanTag: memberClan ? normalizeClanTag(memberClan.tag) : "",
        facing: client.state.facing,
        x: client.state.x,
        y: client.state.y,
        isClimbing: client.state.isClimbing,
        afkEliminated: Boolean(client.state.afkEliminated),
        hasGem: client.state.hasGem,
        stamina: client.state.stamina,
        maxStamina: client.state.maxStamina,
        firsts: acc ? Number(acc.firsts) || 0 : 0,
        rounds: acc ? Number(acc.rounds) || 0 : 0,
        bestTime: acc ? acc.bestTime ?? null : null,
        hasAccount: Boolean(client.accountUsername)
    };
}

function syncAllClientsClanState() {
    for (const c of clients.values()) {
        if (c.ws.readyState === WebSocket.OPEN) {
            broadcastToRoom(c.room, {
                type: "player_state",
                player: serializeClientState(c)
            });
        }
    }
}

function resetRoomForNextRound(room, nextMapIndex) {
    const rotCount = Math.max(1, getRoomRotationCount(room.name));
    const safeNext = (((nextMapIndex % rotCount) + rotCount) % rotCount);
    const nextGuideId = rotateRoomGuide(room);
    const now = Date.now();

    room.mapIndex = safeNext;
    room.roundStartTime = now;
    room.roundClaimed = false;
    room.roundWinnerId = null;
    room.roundArrivals = [];
    room.roundEliminatedIds = new Set();
    room.planks = [];

    for (const rc of getRoomClients(room.name)) {
        rc.state.hasGem = false;
        rc.state.afkEliminated = false;
        rc.state.x = 110;
        rc.state.y = 340;
        rc.state.isClimbing = false;
        rc.lastMoveAt = now;
        rc.lastPosX = 110;
        rc.lastPosY = 340;
    }

    return { nextMapIndex: safeNext, nextGuideId, roundStartTime: now };
}

function advanceRoomRound(room, reason = "round_complete") {
    if (!room || room.roundAdvancing) return;
    room.roundAdvancing = true;

    if (room.nextRoundTimer) {
        clearTimeout(room.nextRoundTimer);
        room.nextRoundTimer = null;
    }

    const { nextMapIndex, nextGuideId, roundStartTime } = resetRoomForNextRound(room, room.mapIndex + 1);

    broadcastToRoom(room.name, {
        type: "round_advanced",
        reason,
        mapIndex: nextMapIndex,
        roundStartTime,
        roundElapsed: 0,
        nextGuideId,
        arrivals: [],
        approvedCustomMaps: approvedMapsDb,
        leaderboard: getLeaderboardData()
    });

    setTimeout(() => {
        room.roundAdvancing = false;
    }, 800);
}

function joinClientToRoom(client, targetRoomName) {
    const cleanTarget = String(targetRoomName || "sala-1")
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9_-]/g, "")
        .slice(0, 16) || "sala-1";

    const prevRoomName = client.room;
    const nextRoom = getOrCreateRoom(cleanTarget);
    const now = Date.now();

    if (prevRoomName && prevRoomName !== nextRoom.name) {
        broadcastToRoom(prevRoomName, { type: "player_left", id: client.id }, client.id);
        const prevRoomObj = rooms.get(prevRoomName);
        if (prevRoomObj) {
            const prevGuide = ensureRoomGuide(prevRoomObj);
            if (prevGuide) {
                broadcastToRoom(prevRoomName, { type: "guide_assigned", guideId: prevGuide });
            }
        }
    }

    client.room = nextRoom.name;
    client.state.hasGem = false;
    client.state.afkEliminated = false;
    client.state.x = 110;
    client.state.y = 340;
    client.state.isClimbing = false;
    client.lastMoveAt = now;
    client.lastPosX = 110;
    client.lastPosY = 340;

    const rotCount = getRoomRotationCount(nextRoom.name);
    if (rotCount > 0) {
        nextRoom.mapIndex = ((nextRoom.mapIndex % rotCount) + rotCount) % rotCount;
    } else {
        nextRoom.mapIndex = 0;
    }

    const activeGuideId = ensureRoomGuide(nextRoom);

    const playersInRoom = getRoomClients(nextRoom.name).map(serializeClientState);
    const roundElapsed = Math.max(0, (Date.now() - nextRoom.roundStartTime) / 1000);

    if (client.ws.readyState === WebSocket.OPEN) {
        client.ws.send(
            JSON.stringify({
                type: "welcome",
                id: client.id,
                room: nextRoom.name,
                mapIndex: nextRoom.mapIndex,
                roundStartTime: nextRoom.roundStartTime,
                roundElapsed,
                guideId: activeGuideId,
                planks: nextRoom.planks,
                players: playersInRoom,
                arrivals: nextRoom.roundArrivals,
                approvedCustomMaps: approvedMapsDb,
                clans: clansDb,
                leaderboard: getLeaderboardData()
            })
        );
    }

    broadcastToRoom(
        nextRoom.name,
        {
            type: "player_joined",
            player: serializeClientState(client)
        },
        client.id
    );

    if (client.accountUsername) {
        broadcastFriendsPresenceUpdate();
    }
}

setInterval(() => {
    const now = Date.now();
    for (const room of rooms.values()) {
        if (Array.isArray(room.planks) && room.planks.length > 0) {
            room.planks = room.planks.filter((pl) => now < pl.expiresAt);
        }

        const mode = resolveRoomMode(room.name);
        const roomClients = getRoomClients(room.name);
        const limitSec = mode.roundLimit !== null ? mode.roundLimit : STANDARD_ROUND_DURATION_SEC;

        if (roomClients.length > 0 && !room.roundAdvancing) {
            const elapsed = (now - room.roundStartTime) / 1000;
            if (elapsed >= limitSec) {
                advanceRoomRound(room, `Tiempo agotado (${limitSec}s)`);
                continue;
            }

            if (elapsed >= 20) {
                room.roundEliminatedIds = room.roundEliminatedIds || new Set();
                let newlyEliminated = false;

                for (const rc of roomClients) {
                    const alreadyArrived = (room.roundArrivals || []).some((a) => a.id === rc.id);
                    if (alreadyArrived || rc.state.afkEliminated) continue;

                    const lastActive = rc.lastMoveAt || room.roundStartTime;
                    if (now - lastActive >= SERVER_AFK_TIMEOUT_MS) {
                        rc.state.afkEliminated = true;
                        rc.state.hasGem = false;
                        room.roundEliminatedIds.add(rc.id);
                        newlyEliminated = true;

                        broadcastToRoom(room.name, {
                            type: "player_state",
                            player: serializeClientState(rc)
                        });
                    }
                }

                if (newlyEliminated) {
                    const resolvedCount = new Set([
                        ...(room.roundArrivals || []).map((a) => a.id),
                        ...room.roundEliminatedIds
                    ]).size;
                    if (resolvedCount >= roomClients.length) {
                        advanceRoomRound(room, "⏭️ Ronda adelantada: jugadores inactivos eliminados.");
                    }
                }
            }
        }
    }
}, 500);

wss.on("connection", (ws) => {
    const id = `p${nextId++}`;
    const now = Date.now();
    const client = {
        id,
        ws,
        room: "sala-1",
        accountUsername: null,
        lastMoveAt: now,
        lastPosX: 110,
        lastPosY: 340,
        state: {
            name: `Perrito_${id}`,
            color: "#b46535",
            hat: "none",
            equippedAccessory: "none",
            equippedTitle: "auto",
            facing: 1,
            x: 110,
            y: 340,
            isClimbing: false,
            afkEliminated: false,
            hasGem: false,
            stamina: 100,
            maxStamina: 100
        }
    };

    clients.set(id, client);
    joinClientToRoom(client, "sala-1");

    ws.on("message", async (rawMessage) => {
        let msg;
        try {
            msg = JSON.parse(rawMessage.toString());
        } catch (_) {
            return;
        }

        if (msg.type === "recover_password") {
            const username = String(msg.username || "").trim();
            const newPassword = String(msg.newPassword || "");
            const secret = String(msg.secret || "").trim().toLowerCase();

            if (!/^[a-zA-Z0-9_-]{3,16}$/.test(username)) {
                ws.send(
                    JSON.stringify({
                        type: "recover_password_result",
                        ok: false,
                        error: "Escribe un usuario válido (3 a 16 caracteres)."
                    })
                );
                return;
            }

            if (newPassword.length < 4) {
                ws.send(
                    JSON.stringify({
                        type: "recover_password_result",
                        ok: false,
                        error: "La nueva contraseña debe tener al menos 4 caracteres."
                    })
                );
                return;
            }

            const found = findAccountByUsername(username);
            if (!found || !found.acc) {
                ws.send(
                    JSON.stringify({
                        type: "recover_password_result",
                        ok: false,
                        error: "No existe ninguna cuenta con ese usuario."
                    })
                );
                return;
            }

            const acc = found.acc;
            if (acc.recoveryHash) {
                if (!secret || !verifyPassword(secret, acc.recoveryHash)) {
                    ws.send(
                        JSON.stringify({
                            type: "recover_password_result",
                            ok: false,
                            error: "La palabra clave de recuperación no coincide."
                        })
                    );
                    return;
                }
            } else if (secret) {
                acc.recoveryHash = hashPassword(secret);
            }

            acc.passwordHash = hashPassword(newPassword);
            await persistAccount(found.key);

            ws.send(
                JSON.stringify({
                    type: "recover_password_result",
                    ok: true,
                    message: "Contraseña actualizada. Todo tu progreso se conserva intacto."
                })
            );
            return;
        }

        if (msg.type === "register" || msg.type === "login") {
            const username = String(msg.username || "").trim();
            const password = String(msg.password || "");
            const recoverySecret = String(msg.recoverySecret || "").trim().toLowerCase();

            if (!/^[a-zA-Z0-9_-]{3,16}$/.test(username)) {
                ws.send(
                    JSON.stringify({
                        type: "auth_result",
                        ok: false,
                        mode: msg.type,
                        error: "Usuario inválido: usa 3 a 16 caracteres (letras, números, _ o -)."
                    })
                );
                return;
            }

            if (password.length < 4) {
                ws.send(
                    JSON.stringify({
                        type: "auth_result",
                        ok: false,
                        mode: msg.type,
                        error: "La contraseña debe tener al menos 4 caracteres."
                    })
                );
                return;
            }

            if (msg.type === "register") {
                if (findAccountByUsername(username)) {
                    ws.send(
                        JSON.stringify({
                            type: "auth_result",
                            ok: false,
                            mode: "register",
                            error: "Ese nombre de cuenta ya existe."
                        })
                    );
                    return;
                }

                accountsDb[username] = {
                    username,
                    passwordHash: hashPassword(password),
                    recoveryHash: recoverySecret ? hashPassword(recoverySecret) : null,
                    color: "#b46535",
                    hat: "none",
                    equippedAccessory: "none",
                    unlockedItems: [],
                    firsts: 0,
                    rounds: 0,
                    breads: 0,
                    gems: 0,
                    bestTime: null,
                    friends: [],
                    friendRequestsIn: [],
                    friendRequestsOut: []
                };
                await persistAccount(username);
            } else {
                const found = findAccountByUsername(username);
                const existing = found ? found.acc : null;
                if (!existing || !verifyPassword(password, existing.passwordHash)) {
                    ws.send(
                        JSON.stringify({
                            type: "auth_result",
                            ok: false,
                            mode: "login",
                            error: "Usuario o contraseña incorrectos."
                        })
                    );
                    return;
                }
                ensureFriendFields(existing);
            }

            const activeAccount = findAccountByUsername(username);
            client.accountUsername = activeAccount ? activeAccount.key : username;
            const acc = activeAccount ? activeAccount.acc : accountsDb[username];
            ensureFriendFields(acc);
            client.state.name = acc.username;
            client.state.color = acc.color || "#b46535";
            client.state.hat = acc.hat || "none";
            client.state.equippedAccessory = acc.equippedAccessory || "none";

            const isAdmin = String(client.accountUsername).toLowerCase() === ADMIN_USERNAME;
            ws.send(
                JSON.stringify({
                    type: "auth_result",
                    ok: true,
                    mode: msg.type,
                    account: getPublicAccountData(acc),
                    approvedCustomMaps: approvedMapsDb,
                    pendingCustomMaps: isAdmin ? Array.from(pendingMapsDb.values()) : [],
                    pendingNequiOrders: isAdmin ? getPendingNequiOrders() : [],
                    clans: clansDb,
                    leaderboard: getLeaderboardData()
                })
            );

            broadcastToRoom(client.room, {
                type: "player_state",
                player: serializeClientState(client)
            });
            broadcastFriendsPresenceUpdate();
            return;
        }

        if (msg.type === "logout") {
            const prevUser = client.accountUsername;
            client.accountUsername = null;
            client.state.name = `Perrito_${client.id}`;
            client.state.color = "#b46535";
            client.state.hat = "none";
            client.state.equippedAccessory = "none";
            client.state.equippedTitle = "auto";
            broadcastToRoom(client.room, {
                type: "player_state",
                player: serializeClientState(client)
            });
            if (prevUser) {
                broadcastFriendsPresenceUpdate();
            }
            return;
        }

        if (msg.type === "friend_sync") {
            if (!client.accountUsername) return;
            sendFriendsStateToUser(client.accountUsername);
            return;
        }

        if (msg.type === "friend_request") {
            const foundMe = findAccountByUsername(client.accountUsername);
            if (!client.accountUsername || !foundMe) {
                ws.send(
                    JSON.stringify({
                        type: "friends_state",
                        notice: "Inicia sesión con tu cuenta para enviar solicitudes de amistad.",
                        isError: true
                    })
                );
                return;
            }
            ensureFriendFields(foundMe.acc);

            const targetRaw = String(msg.targetUsername || "").trim();
            if (!targetRaw) return;

            if (targetRaw.toLowerCase() === String(foundMe.key).toLowerCase()) {
                sendFriendsStateToUser(foundMe.key, "No puedes agregarte a ti mismo.", true);
                return;
            }

            const foundTarget = findAccountByUsername(targetRaw);
            if (!foundTarget || !foundTarget.acc) {
                sendFriendsStateToUser(foundMe.key, `La cuenta "${targetRaw}" no existe.`, true);
                return;
            }
            ensureFriendFields(foundTarget.acc);

            const meLower = String(foundMe.key).toLowerCase();
            const targetLower = String(foundTarget.key).toLowerCase();

            if (foundMe.acc.friends.some((f) => String(f).toLowerCase() === targetLower)) {
                sendFriendsStateToUser(foundMe.key, `${foundTarget.key} ya está en tu lista de amigos.`, false);
                return;
            }

            if (foundMe.acc.friendRequestsOut.some((f) => String(f).toLowerCase() === targetLower)) {
                sendFriendsStateToUser(foundMe.key, `Ya enviaste solicitud a ${foundTarget.key}.`, false);
                return;
            }

            if (foundMe.acc.friendRequestsIn.some((f) => String(f).toLowerCase() === targetLower)) {
                foundMe.acc.friendRequestsIn = foundMe.acc.friendRequestsIn.filter(
                    (f) => String(f).toLowerCase() !== targetLower
                );
                foundTarget.acc.friendRequestsOut = foundTarget.acc.friendRequestsOut.filter(
                    (f) => String(f).toLowerCase() !== meLower
                );
                foundMe.acc.friends.push(foundTarget.key);
                foundTarget.acc.friends.push(foundMe.key);
                await persistAccount(foundMe.key);
                await persistAccount(foundTarget.key);
                sendFriendsStateToUser(foundMe.key, `¡Ahora son amigos con ${foundTarget.key}!`, false);
                sendFriendsStateToUser(foundTarget.key, `¡${foundMe.key} aceptó tu solicitud de amistad!`, false);
                return;
            }

            foundMe.acc.friendRequestsOut.push(foundTarget.key);
            foundTarget.acc.friendRequestsIn.push(foundMe.key);
            await persistAccount(foundMe.key);
            await persistAccount(foundTarget.key);

            sendFriendsStateToUser(foundMe.key, `Solicitud enviada a ${foundTarget.key}.`, false);
            sendFriendsStateToUser(foundTarget.key, `Nueva solicitud de amistad de ${foundMe.key}.`, false);
            return;
        }

        if (msg.type === "friend_respond") {
            const foundMe = findAccountByUsername(client.accountUsername);
            if (!client.accountUsername || !foundMe) return;
            ensureFriendFields(foundMe.acc);

            const requesterRaw = String(msg.requesterUsername || "").trim();
            const accept = Boolean(msg.accept);
            if (!requesterRaw) return;

            const reqLower = requesterRaw.toLowerCase();
            const meLower = String(foundMe.key).toLowerCase();

            foundMe.acc.friendRequestsIn = foundMe.acc.friendRequestsIn.filter(
                (f) => String(f).toLowerCase() !== reqLower
            );

            const foundReq = findAccountByUsername(requesterRaw);
            if (foundReq && foundReq.acc) {
                ensureFriendFields(foundReq.acc);
                foundReq.acc.friendRequestsOut = foundReq.acc.friendRequestsOut.filter(
                    (f) => String(f).toLowerCase() !== meLower
                );
            }

            if (accept && foundReq && foundReq.acc) {
                if (!foundMe.acc.friends.some((f) => String(f).toLowerCase() === reqLower)) {
                    foundMe.acc.friends.push(foundReq.key);
                }
                if (!foundReq.acc.friends.some((f) => String(f).toLowerCase() === meLower)) {
                    foundReq.acc.friends.push(foundMe.key);
                }
                await persistAccount(foundMe.key);
                await persistAccount(foundReq.key);
                sendFriendsStateToUser(foundMe.key, `Agregaste a ${foundReq.key} a tu lista de amigos.`, false);
                sendFriendsStateToUser(foundReq.key, `${foundMe.key} aceptó tu solicitud de amistad.`, false);
            } else {
                await persistAccount(foundMe.key);
                if (foundReq) await persistAccount(foundReq.key);
                sendFriendsStateToUser(foundMe.key, `Solicitud de ${requesterRaw} rechazada.`, false);
            }
            return;
        }

        if (msg.type === "friend_remove") {
            const foundMe = findAccountByUsername(client.accountUsername);
            if (!client.accountUsername || !foundMe) return;
            ensureFriendFields(foundMe.acc);

            const targetRaw = String(msg.targetUsername || "").trim();
            if (!targetRaw) return;
            const targetLower = targetRaw.toLowerCase();
            const meLower = String(foundMe.key).toLowerCase();

            foundMe.acc.friends = foundMe.acc.friends.filter((f) => String(f).toLowerCase() !== targetLower);
            await persistAccount(foundMe.key);

            const foundTarget = findAccountByUsername(targetRaw);
            if (foundTarget && foundTarget.acc) {
                ensureFriendFields(foundTarget.acc);
                foundTarget.acc.friends = foundTarget.acc.friends.filter((f) => String(f).toLowerCase() !== meLower);
                await persistAccount(foundTarget.key);
                sendFriendsStateToUser(foundTarget.key);
            }

            sendFriendsStateToUser(foundMe.key, `Eliminaste a ${targetRaw} de tus amigos.`, false);
            return;
        }

        if (msg.type === "clan_create") {
            const foundAcc = findAccountByUsername(client.accountUsername);
            if (!client.accountUsername || !foundAcc) {
                ws.send(
                    JSON.stringify({
                        type: "shop_result",
                        ok: false,
                        error: "Debes iniciar sesión con tu cuenta para fundar un clan.",
                        clans: clansDb
                    })
                );
                return;
            }
            if (findClanByMember(client.accountUsername)) {
                ws.send(
                    JSON.stringify({
                        type: "shop_result",
                        ok: false,
                        error: "Ya perteneces a un clan en el servidor.",
                        clans: clansDb
                    })
                );
                return;
            }

            const acc = foundAcc.acc;
            const cleanName = String(msg.clan?.name || "").trim().slice(0, 24);
            const cleanTag = normalizeClanTag(msg.clan?.tag);
            const cleanMotto = String(msg.clan?.motto || "").trim().slice(0, 64) || "Siempre adelante.";

            if (cleanName.length < 3 || cleanTag.length < 2) {
                ws.send(
                    JSON.stringify({
                        type: "shop_result",
                        ok: false,
                        error: "Nombre o etiqueta [TAG] de clan no válidos.",
                        clans: clansDb
                    })
                );
                return;
            }
            if (clansDb.some((c) => normalizeClanTag(c.tag) === cleanTag)) {
                ws.send(
                    JSON.stringify({
                        type: "shop_result",
                        ok: false,
                        error: `La etiqueta [${cleanTag}] ya existe en el servidor.`,
                        clans: clansDb
                    })
                );
                return;
            }
            if ((Number(acc.breads) || 0) < CLAN_CREATE_COST_BREADS) {
                ws.send(
                    JSON.stringify({
                        type: "shop_result",
                        ok: false,
                        error: `Necesitas ${CLAN_CREATE_COST_BREADS} 🥖 para fundar un clan.`,
                        clans: clansDb
                    })
                );
                return;
            }

            acc.breads = (Number(acc.breads) || 0) - CLAN_CREATE_COST_BREADS;
            await persistAccount(foundAcc.key);

            const created = {
                id: String(msg.clan?.id || `clan_${Date.now()}`),
                name: cleanName,
                tag: cleanTag,
                leader: foundAcc.key,
                motto: cleanMotto,
                color: acc.color || "#38bdf8",
                members: [{ username: foundAcc.key, role: "leader" }]
            };

            clansDb.unshift(created);
            await persistClans();

            ws.send(
                JSON.stringify({
                    type: "shop_result",
                    ok: true,
                    message: `Fundaste el clan "${created.name}" [${created.tag}].`,
                    account: getPublicAccountData(acc),
                    clans: clansDb,
                    leaderboard: getLeaderboardData()
                })
            );

            broadcastAll({
                clans: clansDb,
                leaderboard: getLeaderboardData()
            });
            syncAllClientsClanState();
            return;
        }

        if (msg.type === "clan_join") {
            if (!client.accountUsername || findClanByMember(client.accountUsername)) return;
            const target = clansDb.find((c) => c.id === msg.clanId);
            if (!target) return;

            target.members = Array.isArray(target.members) ? target.members : [];
            if (!target.members.some((m) => String(m.username || "").toLowerCase() === String(client.accountUsername).toLowerCase())) {
                target.members.push({ username: client.accountUsername, role: "member" });
                await persistClans();
            }

            broadcastAll({
                clans: clansDb,
                leaderboard: getLeaderboardData()
            });
            syncAllClientsClanState();
            return;
        }

        if (msg.type === "clan_leave") {
            if (!client.accountUsername) return;
            const target = findClanByMember(client.accountUsername);
            if (!target) return;

            const idx = clansDb.findIndex((c) => c.id === target.id);
            const remaining = (target.members || []).filter(
                (m) => String(m.username || "").toLowerCase() !== String(client.accountUsername).toLowerCase()
            );
            if (String(target.leader || "").toLowerCase() === String(client.accountUsername).toLowerCase() && remaining.length === 0) {
                if (idx >= 0) clansDb.splice(idx, 1);
            } else {
                if (String(target.leader || "").toLowerCase() === String(client.accountUsername).toLowerCase()) {
                    const nextLeader = remaining.find((m) => m.role === "officer") || remaining[0];
                    if (nextLeader) {
                        nextLeader.role = "leader";
                        target.leader = nextLeader.username;
                    }
                }
                target.members = remaining;
            }

            await persistClans();
            broadcastAll({
                clans: clansDb,
                leaderboard: getLeaderboardData()
            });
            syncAllClientsClanState();
            return;
        }

        if (msg.type === "clan_toggle_role") {
            if (!client.accountUsername) return;
            const myClan = findClanByMember(client.accountUsername);
            if (!myClan || String(myClan.leader || "").toLowerCase() !== String(client.accountUsername).toLowerCase()) return;

            const targetUsername = String(msg.targetUsername || "").trim();
            if (!targetUsername || targetUsername.toLowerCase() === String(client.accountUsername).toLowerCase()) return;

            const member = (myClan.members || []).find(
                (m) => String(m.username || "").toLowerCase() === targetUsername.toLowerCase()
            );
            if (!member) return;

            member.role = member.role === "officer" ? "member" : "officer";
            await persistClans();

            broadcastAll({
                clans: clansDb,
                leaderboard: getLeaderboardData()
            });
            return;
        }

        if (msg.type === "clan_kick") {
            if (!client.accountUsername) return;
            const myClan = findClanByMember(client.accountUsername);
            if (!myClan) return;

            const actorMember = (myClan.members || []).find(
                (m) => String(m.username || "").toLowerCase() === String(client.accountUsername).toLowerCase()
            );
            const actorRole = actorMember ? actorMember.role : null;

            const targetUsername = String(msg.targetUsername || "").trim();
            if (!targetUsername || targetUsername.toLowerCase() === String(client.accountUsername).toLowerCase()) return;

            const targetMember = (myClan.members || []).find(
                (m) => String(m.username || "").toLowerCase() === targetUsername.toLowerCase()
            );
            if (!targetMember) return;

            const canKick =
                actorRole === "leader" || (actorRole === "officer" && targetMember.role === "member");
            if (!canKick) return;

            myClan.members = (myClan.members || []).filter(
                (m) => String(m.username || "").toLowerCase() !== targetUsername.toLowerCase()
            );
            await persistClans();

            for (const c of clients.values()) {
                if (
                    c.ws.readyState === WebSocket.OPEN &&
                    c.accountUsername &&
                    String(c.accountUsername).toLowerCase() === targetUsername.toLowerCase()
                ) {
                    c.ws.send(
                        JSON.stringify({
                            type: "shop_result",
                            ok: false,
                            error: `Fuiste expulsado del clan [${normalizeClanTag(myClan.tag)}] ${myClan.name}.`
                        })
                    );
                }
            }

            broadcastAll({
                clans: clansDb,
                leaderboard: getLeaderboardData()
            });
            syncAllClientsClanState();
            return;
        }

        if (msg.type === "clan_chat") {
            if (!client.accountUsername) return;
            const myClan = findClanByMember(client.accountUsername);
            if (!myClan) return;
            const text = String(msg.text || "").trim().slice(0, 180);
            if (!text) return;

            const chatEntry = {
                id: `cmsg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
                clanId: myClan.id,
                sender: client.accountUsername,
                tag: normalizeClanTag(myClan.tag),
                text,
                at: Date.now()
            };

            clanChatDb.push(chatEntry);
            if (clanChatDb.length > 60) clanChatDb.shift();
            db.appendClanChatMessage(chatEntry);

            const memberSet = new Set((myClan.members || []).map((m) => String(m.username || "").toLowerCase()));
            for (const c of clients.values()) {
                if (
                    c.ws.readyState === WebSocket.OPEN &&
                    c.accountUsername &&
                    memberSet.has(String(c.accountUsername).toLowerCase())
                ) {
                    c.ws.send(
                        JSON.stringify({
                            type: "clan_chat_message",
                            message: chatEntry
                        })
                    );
                }
            }
            return;
        }

        if (msg.type === "submit_custom_map") {
            if (!msg.map || typeof msg.map !== "object") return;
            const submitted = {
                ...msg.map,
                id: String(msg.map.id || `custom_${Date.now()}`),
                name: String(msg.map.name || "Mapa sin título").slice(0, 32),
                author: String(msg.map.author || client.accountUsername || client.state.name || "Invitado").slice(0, 24),
                status: "pending",
                targetRoom: String(msg.map.targetRoom || client.room || "sala-1")
            };
            pendingMapsDb.set(submitted.id, submitted);
            await persistPendingMap(submitted);

            notifyAdmins({
                type: "custom_map_status",
                message: `Nuevo mapa "${submitted.name}" enviado por ${submitted.author}.`,
                pendingCustomMaps: Array.from(pendingMapsDb.values())
            });
            return;
        }

        if (msg.type === "moderate_custom_map") {
            if (!client.accountUsername || String(client.accountUsername).toLowerCase() !== ADMIN_USERNAME) {
                return;
            }
            const mapId = String(msg.mapId || "");
            const decision = msg.decision === "approve" ? "approve" : "reject";
            const targetRoom = String(msg.targetRoom || "all").trim() || "all";
            const candidate = pendingMapsDb.get(mapId);
            if (!candidate) return;

            pendingMapsDb.delete(mapId);
            await removePendingMap(mapId);

            if (decision === "approve") {
                const approvedObj = {
                    ...candidate,
                    status: "approved",
                    approvedBy: ADMIN_USERNAME,
                    targetRoom
                };
                const existingIdx = approvedMapsDb.findIndex((m) => m.id === approvedObj.id);
                if (existingIdx >= 0) {
                    approvedMapsDb[existingIdx] = approvedObj;
                } else {
                    approvedMapsDb.push(approvedObj);
                }
                await persistApprovedMaps();
            }

            broadcastAll({
                type: "custom_map_status",
                message:
                    decision === "approve"
                        ? `Mapa "${candidate.name}" aprobado para ${targetRoom}.`
                        : `Mapa "${candidate.name}" rechazado.`,
                systemMessage:
                    decision === "approve"
                        ? `✅ Camilo aprobó "${candidate.name}" y lo añadió a la rotación (${targetRoom}).`
                        : `❌ Camilo rechazó el mapa "${candidate.name}".`,
                approvedCustomMaps: approvedMapsDb
            });

            ws.send(
                JSON.stringify({
                    type: "custom_map_status",
                    message: "Moderación guardada.",
                    pendingCustomMaps: Array.from(pendingMapsDb.values()),
                    approvedCustomMaps: approvedMapsDb
                })
            );
            return;
        }

        if (msg.type === "collect_bread") {
            const foundAcc = findAccountByUsername(client.accountUsername);
            if (!client.accountUsername || !foundAcc) return;
            const acc = foundAcc.acc;
            acc.breads = (Number(acc.breads) || 0) + 1;
            await persistAccount(foundAcc.key);
            ws.send(
                JSON.stringify({
                    type: "shop_result",
                    ok: true,
                    account: getPublicAccountData(acc),
                    leaderboard: getLeaderboardData()
                })
            );
            return;
        }

        if (msg.type === "nequi_payment_submit") {
            const foundAcc = findAccountByUsername(client.accountUsername);
            if (!client.accountUsername || !foundAcc) {
                ws.send(
                    JSON.stringify({
                        type: "shop_result",
                        ok: false,
                        error: "Inicia sesión con tu cuenta para registrar un pago Nequi."
                    })
                );
                return;
            }

            const pkg = GEM_PACKAGES[msg.packageId];
            const reference = String(msg.reference || "").trim().slice(0, 40);
            const receiptCode = String(msg.receiptCode || "").trim().slice(0, 48);

            if (!pkg) {
                ws.send(
                    JSON.stringify({
                        type: "shop_result",
                        ok: false,
                        error: "Paquete de gemas no válido."
                    })
                );
                return;
            }

            if (receiptCode.length < 4) {
                ws.send(
                    JSON.stringify({
                        type: "shop_result",
                        ok: false,
                        error: "Ingresa el código o referencia del comprobante de Nequi Negocios."
                    })
                );
                return;
            }

            const duplicateKey = `receipt:${receiptCode.toLowerCase()}`;
            if (nequiOrdersDb[duplicateKey]) {
                const prevStatus = nequiOrdersDb[duplicateKey].status || "pending";
                ws.send(
                    JSON.stringify({
                        type: "shop_result",
                        ok: false,
                        error:
                            prevStatus === "approved"
                                ? "Ese comprobante ya fue aprobado y acreditado anteriormente."
                                : prevStatus === "rejected"
                                    ? "Ese comprobante fue rechazado por el administrador."
                                    : "Ese comprobante ya está enviado y pendiente de validación por Camilo."
                    })
                );
                return;
            }

            const orderId = reference || `NEQUI-${Date.now()}`;
            nequiOrdersDb[duplicateKey] = {
                orderId,
                username: foundAcc.key,
                packageId: pkg.id,
                cop: pkg.cop,
                gems: pkg.gems,
                receiptCode,
                status: "pending",
                createdAt: new Date().toISOString()
            };
            await persistNequiOrder(duplicateKey);

            notifyAdmins({
                type: "nequi_orders_updated",
                systemMessage: `💜 Pago Nequi pendiente de "${foundAcc.key}": $${pkg.cop.toLocaleString("es-CO")} COP (${pkg.gems} 💎) • Comprobante: ${receiptCode}`,
                pendingNequiOrders: getPendingNequiOrders()
            });

            ws.send(
                JSON.stringify({
                    type: "shop_result",
                    ok: true,
                    pending: true,
                    message: `Solicitud enviada (${receiptCode} • $${pkg.cop.toLocaleString("es-CO")} COP). Apenas Camilo verifique el pago en Nequi Negocios recibirás tus +${pkg.gems} 💎.`,
                    account: getPublicAccountData(foundAcc.acc),
                    leaderboard: getLeaderboardData()
                })
            );
            return;
        }

        if (msg.type === "moderate_nequi_order") {
            if (!client.accountUsername || String(client.accountUsername).toLowerCase() !== ADMIN_USERNAME) {
                return;
            }

            const orderKey = String(msg.orderKey || "").trim();
            const decision = msg.decision === "approve" ? "approve" : "reject";
            const order = nequiOrdersDb[orderKey];

            if (!order || order.status !== "pending") {
                ws.send(
                    JSON.stringify({
                        type: "nequi_orders_updated",
                        message: "Esa solicitud ya fue procesada o no existe.",
                        pendingNequiOrders: getPendingNequiOrders()
                    })
                );
                return;
            }

            order.status = decision === "approve" ? "approved" : "rejected";
            order.reviewedBy = ADMIN_USERNAME;
            order.reviewedAt = new Date().toISOString();
            await persistNequiOrder(orderKey);

            if (decision === "approve") {
                const foundTarget = findAccountByUsername(order.username);
                const targetAcc = foundTarget ? foundTarget.acc : null;
                if (targetAcc) {
                    targetAcc.gems = (Number(targetAcc.gems) || 0) + (Number(order.gems) || 0);
                    await persistAccount(foundTarget.key);

                    for (const c of clients.values()) {
                        if (
                            c.ws.readyState === WebSocket.OPEN &&
                            c.accountUsername &&
                            String(c.accountUsername).toLowerCase() === String(order.username).toLowerCase()
                        ) {
                            c.ws.send(
                                JSON.stringify({
                                    type: "shop_result",
                                    ok: true,
                                    message: `✅ ¡Pago Nequi aprobado (${order.receiptCode})! Se acreditaron +${order.gems} 💎 a tu cuenta.`,
                                    account: getPublicAccountData(targetAcc),
                                    leaderboard: getLeaderboardData()
                                })
                            );
                        }
                    }
                }
            } else {
                for (const c of clients.values()) {
                    if (
                        c.ws.readyState === WebSocket.OPEN &&
                        c.accountUsername &&
                        String(c.accountUsername).toLowerCase() === String(order.username).toLowerCase()
                    ) {
                        c.ws.send(
                            JSON.stringify({
                                type: "shop_result",
                                ok: false,
                                error: `❌ Tu comprobante Nequi (${order.receiptCode}) fue rechazado por no encontrarse el pago.`
                            })
                        );
                    }
                }
            }

            notifyAdmins({
                type: "nequi_orders_updated",
                message:
                    decision === "approve"
                        ? `Pago de ${order.username} (${order.receiptCode}) aprobado: +${order.gems} 💎.`
                        : `Pago de ${order.username} (${order.receiptCode}) rechazado.`,
                pendingNequiOrders: getPendingNequiOrders()
            });
            return;
        }

        if (msg.type === "get_pending_nequi_orders") {
            if (!client.accountUsername || String(client.accountUsername).toLowerCase() !== ADMIN_USERNAME) {
                return;
            }
            ws.send(
                JSON.stringify({
                    type: "nequi_orders_updated",
                    pendingNequiOrders: getPendingNequiOrders()
                })
            );
            return;
        }

        if (msg.type === "shop_buy") {
            const foundAcc = findAccountByUsername(client.accountUsername);
            if (!client.accountUsername || !foundAcc) {
                ws.send(
                    JSON.stringify({
                        type: "shop_result",
                        ok: false,
                        error: "Debes iniciar sesión con tu cuenta para comprar."
                    })
                );
                return;
            }

            const item = SHOP_ITEMS[msg.itemId];
            if (!item) {
                ws.send(
                    JSON.stringify({
                        type: "shop_result",
                        ok: false,
                        error: "Artículo no encontrado."
                    })
                );
                return;
            }

            const acc = foundAcc.acc;
            acc.unlockedItems = Array.isArray(acc.unlockedItems) ? acc.unlockedItems : [];
            if (acc.unlockedItems.includes(msg.itemId)) {
                ws.send(
                    JSON.stringify({
                        type: "shop_result",
                        ok: false,
                        error: `Ya tienes desbloqueado "${item.name}".`
                    })
                );
                return;
            }

            if (item.currency === "gems") {
                const currentGems = Number(acc.gems) || 0;
                if (currentGems < item.price) {
                    ws.send(
                        JSON.stringify({
                            type: "shop_result",
                            ok: false,
                            error: `Te faltan ${item.price - currentGems} 💎 para "${item.name}". Recarga por Nequi.`
                        })
                    );
                    return;
                }
                acc.gems = currentGems - item.price;
            } else {
                const currentBreads = Number(acc.breads) || 0;
                if (currentBreads < item.price) {
                    ws.send(
                        JSON.stringify({
                            type: "shop_result",
                            ok: false,
                            error: `Te faltan ${item.price - currentBreads} 🥖 (panes) para "${item.name}".`
                        })
                    );
                    return;
                }
                acc.breads = currentBreads - item.price;
            }

            acc.unlockedItems.push(msg.itemId);
            if (item.kind === "color") {
                acc.color = item.value;
                client.state.color = item.value;
            } else if (item.kind === "hat") {
                acc.hat = item.value;
                client.state.hat = item.value;
            } else if (item.kind === "accessory") {
                acc.equippedAccessory = item.value;
                client.state.equippedAccessory = item.value;
            }

            await persistAccount(foundAcc.key);

            ws.send(
                JSON.stringify({
                    type: "shop_result",
                    ok: true,
                    message: `¡Compraste y equipaste "${item.name}"! (Tus Firsts siguen intactos)`,
                    account: getPublicAccountData(acc),
                    leaderboard: getLeaderboardData()
                })
            );

            broadcastToRoom(client.room, {
                type: "player_state",
                player: serializeClientState(client)
            });
            return;
        }

        if (msg.type === "shop_equip") {
            const foundAcc = findAccountByUsername(client.accountUsername);
            if (!client.accountUsername || !foundAcc) return;
            const item = SHOP_ITEMS[msg.itemId];
            const acc = foundAcc.acc;
            acc.unlockedItems = Array.isArray(acc.unlockedItems) ? acc.unlockedItems : [];
            if (!item || !acc.unlockedItems.includes(msg.itemId)) return;

            if (item.kind === "color") {
                acc.color = item.value;
                client.state.color = item.value;
            } else if (item.kind === "hat") {
                acc.hat = item.value;
                client.state.hat = item.value;
            } else if (item.kind === "accessory") {
                acc.equippedAccessory = item.value;
                client.state.equippedAccessory = item.value;
            }

            await persistAccount(foundAcc.key);
            broadcastToRoom(client.room, {
                type: "player_state",
                player: serializeClientState(client)
            });
            return;
        }

        if (msg.type === "join_room") {
            joinClientToRoom(client, msg.room);
            return;
        }

        if (msg.type === "place_plank") {
            const room = getOrCreateRoom(client.room);
            const mode = resolveRoomMode(room.name);
            if (mode.id !== "guia" || room.guideId !== client.id) return;
            if (!msg.plank || typeof msg.plank !== "object") return;

            const width = 110;
            const height = 16;
            const px = Math.max(0, Math.min(800 - width, Number(msg.plank.x) || 0));
            const py = Math.max(40, Math.min(450 - height - 10, Number(msg.plank.y) || 200));
            const lifeSec = 14;

            const plankRecord = {
                x: Math.round(px),
                y: Math.round(py),
                width,
                height,
                life: lifeSec,
                maxLife: lifeSec,
                expiresAt: Date.now() + lifeSec * 1000
            };

            room.planks.push(plankRecord);
            if (room.planks.length > MAX_GUIDE_PLANKS) {
                room.planks.shift();
            }

            broadcastToRoom(
                room.name,
                {
                    type: "plank_placed",
                    plank: plankRecord
                },
                client.id
            );
            return;
        }

        if (msg.type === "state") {
            let accountChanged = false;
            const foundAcc = client.accountUsername ? findAccountByUsername(client.accountUsername) : null;
            const acc = foundAcc ? foundAcc.acc : null;

            if (!client.accountUsername && typeof msg.name === "string" && msg.name.trim()) {
                client.state.name = msg.name.trim().slice(0, 16);
            }
            if (typeof msg.color === "string" && msg.color.trim()) {
                const nextColor = msg.color.trim().slice(0, 20);
                client.state.color = nextColor;
                if (acc && acc.color !== nextColor) {
                    acc.color = nextColor;
                    accountChanged = true;
                }
            }
            if (typeof msg.hat === "string" && msg.hat.trim()) {
                const nextHat = msg.hat.trim().slice(0, 20);
                client.state.hat = nextHat;
                if (acc && acc.hat !== nextHat) {
                    acc.hat = nextHat;
                    accountChanged = true;
                }
            }
            if (typeof msg.equippedAccessory === "string" && msg.equippedAccessory.trim()) {
                const nextAcc = msg.equippedAccessory.trim().slice(0, 30);
                client.state.equippedAccessory = nextAcc;
                if (acc && acc.equippedAccessory !== nextAcc) {
                    acc.equippedAccessory = nextAcc;
                    accountChanged = true;
                }
            }
            if (accountChanged && foundAcc) {
                await persistAccount(foundAcc.key);
            }
            if (typeof msg.equippedTitle === "string" && msg.equippedTitle.trim()) {
                client.state.equippedTitle = msg.equippedTitle.trim().slice(0, 50);
            }
            if (msg.facing === 1 || msg.facing === -1) {
                client.state.facing = msg.facing;
            }
            if (typeof msg.x === "number" && Number.isFinite(msg.x)) {
                client.state.x = msg.x;
            }
            if (typeof msg.y === "number" && Number.isFinite(msg.y)) {
                client.state.y = msg.y;
            }
            if (typeof msg.isClimbing === "boolean") {
                client.state.isClimbing = msg.isClimbing;
            }
            if (typeof msg.afkEliminated === "boolean") {
                client.state.afkEliminated = msg.afkEliminated;
            }
            if (typeof msg.hasGem === "boolean") {
                client.state.hasGem = msg.hasGem;
            }
            if (typeof msg.stamina === "number" && Number.isFinite(msg.stamina)) {
                client.state.stamina = msg.stamina;
            }
            if (typeof msg.maxStamina === "number" && Number.isFinite(msg.maxStamina)) {
                client.state.maxStamina = msg.maxStamina;
            }

            const movedDist = Math.hypot(
                (client.state.x || 0) - (client.lastPosX ?? client.state.x ?? 0),
                (client.state.y || 0) - (client.lastPosY ?? client.state.y ?? 0)
            );
            if (movedDist > 2 || client.state.isClimbing) {
                client.lastMoveAt = Date.now();
                client.lastPosX = client.state.x;
                client.lastPosY = client.state.y;
            }

            broadcastToRoom(
                client.room,
                {
                    type: "player_state",
                    player: serializeClientState(client)
                },
                client.id
            );
        } else if (msg.type === "chat") {
            if (typeof msg.text !== "string") return;
            const cleanText = msg.text.trim().slice(0, 140);
            if (!cleanText) return;

            client.lastMoveAt = Date.now();

            broadcastToRoom(client.room, {
                type: "chat",
                senderId: client.id,
                senderName: client.state.name,
                senderColor: client.state.color,
                text: cleanText
            });
        } else if (msg.type === "whisper") {
            if (typeof msg.text !== "string" || typeof msg.targetName !== "string") return;
            const targetClean = msg.targetName.trim().toLowerCase();
            const cleanText = msg.text.trim().slice(0, 180);
            if (!targetClean || !cleanText) return;

            const senderDisplayName = client.accountUsername || client.state.name || client.id;
            const senderColor = client.state.color || "#38bdf8";

            let recipientClient = null;
            for (const c of clients.values()) {
                if (c.ws.readyState !== WebSocket.OPEN) continue;
                const accName = (c.accountUsername || "").trim().toLowerCase();
                const stateName = (c.state && c.state.name ? c.state.name : "").trim().toLowerCase();
                if (accName === targetClean || stateName === targetClean) {
                    recipientClient = c;
                    break;
                }
            }

            if (!recipientClient) {
                ws.send(
                    JSON.stringify({
                        type: "whisper_error",
                        targetName: msg.targetName.trim(),
                        error: `No se encontró a "${msg.targetName.trim()}" conectado en este momento.`
                    })
                );
                return;
            }

            const recipientDisplayName =
                recipientClient.accountUsername || recipientClient.state.name || recipientClient.id;

            const payload = {
                type: "whisper",
                senderId: client.id,
                senderName: senderDisplayName,
                senderColor,
                targetId: recipientClient.id,
                targetName: recipientDisplayName,
                text: cleanText
            };

            if (recipientClient.id !== client.id) {
                recipientClient.ws.send(JSON.stringify(payload));
            }
            ws.send(JSON.stringify(payload));
        } else if (msg.type === "player_afk_out") {
            const room = getOrCreateRoom(client.room);
            if (room.roundAdvancing) return;
            if (typeof msg.expectedMapIndex === "number" && msg.expectedMapIndex !== room.mapIndex) {
                return;
            }

            client.state.afkEliminated = true;
            client.state.hasGem = false;
            room.roundEliminatedIds = room.roundEliminatedIds || new Set();
            room.roundEliminatedIds.add(client.id);

            broadcastToRoom(room.name, {
                type: "player_state",
                player: serializeClientState(client)
            });

            const activeClients = getRoomClients(room.name);
            const resolvedCount = new Set([
                ...(room.roundArrivals || []).map((a) => a.id),
                ...room.roundEliminatedIds
            ]).size;

            if (activeClients.length > 0 && resolvedCount >= activeClients.length) {
                advanceRoomRound(room, "⏭️ Ronda adelantada: jugadores inactivos eliminados.");
            }
        } else if (msg.type === "player_arrived") {
            const room = getOrCreateRoom(client.room);
            if (room.roundAdvancing) return;

            const already = room.roundArrivals.some((a) => a.id === client.id);
            if (!already) {
                const elapsedSec = Math.max(0.01, Number(((Date.now() - room.roundStartTime) / 1000).toFixed(2)));
                const arrivalEntry = {
                    id: client.id,
                    name: client.accountUsername || client.state.name,
                    elapsed: elapsedSec,
                    isFirst: false,
                    position: room.roundArrivals.length + 1
                };
                room.roundArrivals.push(arrivalEntry);

                if (client.accountUsername) {
                    const foundOther = findAccountByUsername(client.accountUsername);
                    if (foundOther && foundOther.acc) {
                        foundOther.acc.rounds = (Number(foundOther.acc.rounds) || 0) + 1;
                        await persistAccount(foundOther.key);
                    }
                }

                const activeClients = getRoomClients(room.name);
                const resolvedCount = new Set([
                    ...(room.roundArrivals || []).map((a) => a.id),
                    ...(room.roundEliminatedIds || [])
                ]).size;
                const allArrivedNow = activeClients.length > 0 && resolvedCount >= activeClients.length;

                if (allArrivedNow) {
                    room.roundAdvancing = true;
                    const { nextMapIndex, nextGuideId, roundStartTime } = resetRoomForNextRound(room, room.mapIndex + 1);
                    broadcastToRoom(room.name, {
                        type: "player_arrived",
                        arrival: arrivalEntry,
                        arrivals: [],
                        advanceRound: true,
                        reason: "🏁 ¡Todos los jugadores activos terminaron la ronda!",
                        nextMapIndex,
                        roundStartTime,
                        nextGuideId,
                        approvedCustomMaps: approvedMapsDb,
                        leaderboard: getLeaderboardData()
                    });
                    setTimeout(() => {
                        room.roundAdvancing = false;
                    }, 800);
                } else {
                    broadcastToRoom(room.name, {
                        type: "player_arrived",
                        arrival: arrivalEntry,
                        arrivals: room.roundArrivals,
                        advanceRound: false
                    });
                }
            }
        } else if (msg.type === "claim_first") {
            const room = getOrCreateRoom(client.room);
            if (room.roundClaimed || (Date.now() - room.roundStartTime) < 1200) {
                return;
            }
            room.roundClaimed = true;
            room.roundWinnerId = client.id;

            const winTimeNum = Math.max(0.01, Number(((Date.now() - room.roundStartTime) / 1000).toFixed(2)));
            const winTime = winTimeNum.toFixed(2);
            const winnerName = client.accountUsername || client.state.name;

            room.roundArrivals = room.roundArrivals.filter((a) => a.id !== client.id);
            room.roundArrivals.unshift({
                id: client.id,
                name: winnerName,
                elapsed: winTimeNum,
                isFirst: true,
                position: 1
            });
            room.roundArrivals.forEach((item, idx) => {
                item.position = idx + 1;
                item.isFirst = idx === 0 && item.id === client.id;
            });

            let winnerAccountPublic = null;
            const foundWinner = client.accountUsername ? findAccountByUsername(client.accountUsername) : null;
            if (foundWinner && foundWinner.acc) {
                const acc = foundWinner.acc;
                const prevFirsts = Number(acc.firsts) || 0;
                acc.firsts = prevFirsts + 1;
                acc.rounds = (Number(acc.rounds) || 0) + 1;
                if (acc.bestTime === null || typeof acc.bestTime !== "number" || winTimeNum < acc.bestTime) {
                    acc.bestTime = winTimeNum;
                }
                await persistAccount(foundWinner.key);
                winnerAccountPublic = getPublicAccountData(acc);
            }

            const activeClients = getRoomClients(room.name);
            const resolvedCount = new Set([
                ...(room.roundArrivals || []).map((a) => a.id),
                ...(room.roundEliminatedIds || [])
            ]).size;
            const allArrivedNow = activeClients.length > 0 && resolvedCount >= activeClients.length;

            if (allArrivedNow) {
                room.roundAdvancing = true;
                const { nextMapIndex, nextGuideId, roundStartTime } = resetRoomForNextRound(room, room.mapIndex + 1);

                broadcastToRoom(room.name, {
                    type: "round_won",
                    advanceRound: true,
                    winnerId: client.id,
                    winnerName,
                    winTime,
                    nextMapIndex,
                    roundStartTime,
                    nextGuideId,
                    arrivals: [],
                    approvedCustomMaps: approvedMapsDb,
                    account: winnerAccountPublic,
                    leaderboard: getLeaderboardData()
                });

                setTimeout(() => {
                    room.roundAdvancing = false;
                }, 800);
            } else {
                broadcastToRoom(room.name, {
                    type: "round_won",
                    advanceRound: false,
                    winnerId: client.id,
                    winnerName,
                    winTime,
                    arrivals: room.roundArrivals,
                    approvedCustomMaps: approvedMapsDb,
                    account: winnerAccountPublic,
                    leaderboard: getLeaderboardData()
                });
            }
        } else if (msg.type === "round_complete") {
            const room = getOrCreateRoom(client.room);
            const elapsedSinceStart = (Date.now() - room.roundStartTime) / 1000;
            if (
                elapsedSinceStart < 1.2 &&
                typeof msg.expectedMapIndex === "number" &&
                msg.expectedMapIndex !== room.mapIndex
            ) {
                return;
            }
            advanceRoomRound(room, msg.reason || "round_complete");
        }
    });

    ws.on("close", () => {
        const leftRoomName = client.room;
        const leftAccount = client.accountUsername;
        clients.delete(id);
        broadcastToRoom(leftRoomName, { type: "player_left", id }, id);

        if (leftAccount) {
            broadcastFriendsPresenceUpdate();
        }

        const roomObj = rooms.get(leftRoomName);
        if (roomObj) {
            roomObj.roundArrivals = (roomObj.roundArrivals || []).filter((a) => a.id !== id);
            roomObj.roundArrivals.forEach((item, idx) => {
                item.position = idx + 1;
                item.isFirst = idx === 0 && item.id === roomObj.roundWinnerId;
            });

            if (roomObj.roundEliminatedIds) {
                roomObj.roundEliminatedIds.delete(id);
            }

            const nextGuide = ensureRoomGuide(roomObj);
            if (nextGuide) {
                broadcastToRoom(leftRoomName, { type: "guide_assigned", guideId: nextGuide });
            }

            const remainingClients = getRoomClients(leftRoomName);
            const resolvedCount = new Set([
                ...(roomObj.roundArrivals || []).map((a) => a.id),
                ...(roomObj.roundEliminatedIds || [])
            ]).size;
            if (
                remainingClients.length > 0 &&
                !roomObj.roundAdvancing &&
                resolvedCount >= remainingClients.length
            ) {
                advanceRoomRound(roomObj, "🏁 ¡Todos los jugadores restantes terminaron la ronda!");
            }
        }
    });
});

async function startServer() {
    const initial = await db.loadInitialState();
    accountsDb = initial.accountsDb || {};
    nequiOrdersDb = initial.nequiOrdersDb || {};
    approvedMapsDb = Array.isArray(initial.approvedMapsDb) ? initial.approvedMapsDb : [];
    pendingMapsDb = initial.pendingMapsDb instanceof Map ? initial.pendingMapsDb : new Map();
    clansDb = Array.isArray(initial.clansDb) ? initial.clansDb : [];
    clanChatDb = Array.isArray(initial.clanChatDb) ? initial.clanChatDb : [];

    if (Object.keys(accountsDb).length === 0) {
        const localAccounts = loadJsonFile(ACCOUNTS_FILE, {});
        for (const [uname, accObj] of Object.entries(localAccounts)) {
            accountsDb[uname] = accObj;
            await db.saveAccount(uname, accObj);
        }
    }

    if (Object.keys(nequiOrdersDb).length === 0) {
        const localOrders = loadJsonFile(NEQUI_ORDERS_FILE, {});
        for (const [orderKey, orderObj] of Object.entries(localOrders)) {
            nequiOrdersDb[orderKey] = orderObj;
            await db.saveNequiOrder(orderKey, orderObj);
        }
    }

    if (approvedMapsDb.length === 0) {
        const localApproved = loadJsonFile(APPROVED_MAPS_FILE, []);
        if (Array.isArray(localApproved) && localApproved.length > 0) {
            approvedMapsDb = localApproved;
            await db.syncApprovedMaps(approvedMapsDb);
        }
    }

    if (pendingMapsDb.size === 0) {
        const localPending = loadJsonFile(PENDING_MAPS_FILE, []);
        if (Array.isArray(localPending)) {
            for (const item of localPending) {
                if (item && item.id) {
                    pendingMapsDb.set(String(item.id), item);
                    await db.upsertPendingMap(item);
                }
            }
        }
    }

    if (clansDb.length > 0) {
        await db.syncClans(clansDb);
    }

    server.listen(PORT, () => {
        console.log(`Servidor corriendo en http://localhost:${PORT}`);
    });
}

startServer();