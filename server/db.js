const { createClient } = require("@supabase/supabase-js");

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

let supabase = null;
if (SUPABASE_URL && SUPABASE_KEY) {
    supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
        auth: { persistSession: false }
    });
    console.log("[DB] Cliente de Supabase inicializado con SUPABASE_URL:", SUPABASE_URL);
} else {
    console.warn("[DB] Sin SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY: corriendo solo en memoria.", {
        hasUrl: Boolean(SUPABASE_URL),
        hasKey: Boolean(SUPABASE_KEY)
    });
}

function logDbError(context, error) {
    if (error) {
        console.error(`[DB ${context}]`, error.message || error);
    }
}

async function loadInitialState() {
    const accountsDb = {};
    const nequiOrdersDb = {};
    let approvedMapsDb = [];
    const pendingMapsDb = new Map();
    let clansDb = [];
    let clanChatDb = [];

    if (!supabase) {
        return { accountsDb, nequiOrdersDb, approvedMapsDb, pendingMapsDb, clansDb, clanChatDb };
    }

    const [accRes, ordersRes, approvedRes, pendingRes, clansRes, clanChatRes] = await Promise.all([
        supabase.from("accounts").select("username, data"),
        supabase.from("nequi_orders").select("order_key, data"),
        supabase.from("approved_maps").select("id, data, sort_order").order("sort_order", { ascending: true }),
        supabase.from("pending_maps").select("id, data"),
        supabase.from("clans").select("id, data, updated_at").order("updated_at", { ascending: false }),
        supabase.from("clan_chat").select("id, data, created_at").order("created_at", { ascending: true }).limit(60)
    ]);

    logDbError("load accounts", accRes.error);
    if (Array.isArray(accRes.data)) {
        for (const row of accRes.data) {
            if (row && row.username && row.data && typeof row.data === "object") {
                accountsDb[row.username] = row.data;
            }
        }
    }

    logDbError("load nequi_orders", ordersRes.error);
    if (Array.isArray(ordersRes.data)) {
        for (const row of ordersRes.data) {
            if (row && row.order_key && row.data && typeof row.data === "object") {
                nequiOrdersDb[row.order_key] = row.data;
            }
        }
    }

    logDbError("load approved_maps", approvedRes.error);
    if (Array.isArray(approvedRes.data)) {
        approvedMapsDb = approvedRes.data
            .map((row) => row && row.data)
            .filter((m) => m && typeof m === "object");
    }

    logDbError("load pending_maps", pendingRes.error);
    if (Array.isArray(pendingRes.data)) {
        for (const row of pendingRes.data) {
            if (row && row.id && row.data && typeof row.data === "object") {
                pendingMapsDb.set(String(row.id), row.data);
            }
        }
    }

    logDbError("load clans", clansRes.error);
    if (Array.isArray(clansRes.data)) {
        clansDb = clansRes.data
            .map((row) => row && row.data)
            .filter((c) => c && typeof c === "object");
    }

    logDbError("load clan_chat", clanChatRes.error);
    if (Array.isArray(clanChatRes.data)) {
        clanChatDb = clanChatRes.data
            .map((row) => row && row.data)
            .filter((m) => m && typeof m === "object")
            .slice(-60);
    }

    console.log("[DB] Estado inicial cargado:", {
        accounts: Object.keys(accountsDb).length,
        nequiOrders: Object.keys(nequiOrdersDb).length,
        approvedMaps: approvedMapsDb.length,
        pendingMaps: pendingMapsDb.size,
        clans: clansDb.length,
        clanChat: clanChatDb.length
    });

    return { accountsDb, nequiOrdersDb, approvedMapsDb, pendingMapsDb, clansDb, clanChatDb };
}

async function saveAccount(username, accountObj) {
    if (!supabase || !username || !accountObj) {
        console.warn("[DB saveAccount] Omitido:", {
            hasSupabase: Boolean(supabase),
            username,
            hasAccountObj: Boolean(accountObj)
        });
        return;
    }

    const updatedAt = new Date().toISOString();
    const { data, error } = await supabase
        .from("accounts")
        .upsert(
            {
                username,
                data: accountObj,
                updated_at: updatedAt
            },
            { onConflict: "username" }
        )
        .select("username, updated_at");

    if (error) {
        console.error(`[DB saveAccount(${username}) ERROR]`, error);
    } else {
        console.log(`[DB saveAccount(${username}) OK]`, data);
    }
}

async function saveNequiOrder(orderKey, orderObj) {
    if (!supabase || !orderKey || !orderObj) return;
    const { data, error } = await supabase
        .from("nequi_orders")
        .upsert(
            {
                order_key: orderKey,
                data: orderObj
            },
            { onConflict: "order_key" }
        )
        .select("order_key");

    if (error) {
        console.error(`[DB saveNequiOrder(${orderKey}) ERROR]`, error);
    } else {
        console.log(`[DB saveNequiOrder(${orderKey}) OK]`, data);
    }
}

async function syncApprovedMaps(approvedMapsArr) {
    if (!supabase || !Array.isArray(approvedMapsArr)) return;
    const rows = approvedMapsArr.map((mapObj, idx) => ({
        id: String(mapObj.id),
        data: mapObj,
        sort_order: idx,
        updated_at: new Date().toISOString()
    }));

    if (rows.length > 0) {
        const { data, error } = await supabase
            .from("approved_maps")
            .upsert(rows, { onConflict: "id" })
            .select("id");

        if (error) {
            console.error("[DB syncApprovedMaps ERROR]", error);
        } else {
            console.log("[DB syncApprovedMaps OK]", data.length);
        }
    }
}

async function upsertPendingMap(mapObj) {
    if (!supabase || !mapObj || !mapObj.id) return;
    const { data, error } = await supabase
        .from("pending_maps")
        .upsert(
            {
                id: String(mapObj.id),
                data: mapObj
            },
            { onConflict: "id" }
        )
        .select("id");

    if (error) {
        console.error(`[DB upsertPendingMap(${mapObj.id}) ERROR]`, error);
    } else {
        console.log(`[DB upsertPendingMap(${mapObj.id}) OK]`, data);
    }
}

async function deletePendingMap(mapId) {
    if (!supabase || !mapId) return;
    const { data, error } = await supabase
        .from("pending_maps")
        .delete()
        .eq("id", String(mapId))
        .select("id");

    if (error) {
        console.error(`[DB deletePendingMap(${mapId}) ERROR]`, error);
    } else {
        console.log(`[DB deletePendingMap(${mapId}) OK]`, data);
    }
}

async function syncClans(clansArr) {
    if (!supabase || !Array.isArray(clansArr)) {
        console.warn("[DB syncClans] Omitido:", {
            hasSupabase: Boolean(supabase),
            isArray: Array.isArray(clansArr)
        });
        return;
    }

    const nowIso = new Date().toISOString();
    const validClans = clansArr.filter((c) => c && c.id);
    const keepIds = new Set(validClans.map((c) => String(c.id)));

    const { data: existingRows, error: fetchError } = await supabase
        .from("clans")
        .select("id");

    if (fetchError) {
        console.error("[DB syncClans fetch ERROR]", fetchError);
    } else if (Array.isArray(existingRows)) {
        const toDeleteIds = existingRows
            .map((r) => String(r.id))
            .filter((id) => !keepIds.has(id));

        if (toDeleteIds.length > 0) {
            const { error: delError } = await supabase
                .from("clans")
                .delete()
                .in("id", toDeleteIds);
            if (delError) {
                console.error("[DB syncClans delete ERROR]", delError);
            } else {
                console.log("[DB syncClans DELETE OK]", toDeleteIds);
            }
        }
    }

    if (validClans.length > 0) {
        const rows = validClans.map((c) => ({
            id: String(c.id),
            data: c,
            updated_at: nowIso
        }));

        const { data, error } = await supabase
            .from("clans")
            .upsert(rows, { onConflict: "id" })
            .select("id");

        if (error) {
            console.error("[DB syncClans UPSERT ERROR]", error);
        } else {
            console.log("[DB syncClans UPSERT OK]", data);
        }
    } else {
        console.log("[DB syncClans OK] Sin clanes activos (tabla sincronizada).");
    }
}

async function appendClanChatMessage(msgObj) {
    if (!supabase || !msgObj || !msgObj.id) return;
    const { data, error } = await supabase
        .from("clan_chat")
        .upsert(
            {
                id: String(msgObj.id),
                clan_id: msgObj.clanId ? String(msgObj.clanId) : null,
                data: msgObj,
                created_at: new Date(msgObj.at || Date.now()).toISOString()
            },
            { onConflict: "id" }
        )
        .select("id");

    if (error) {
        console.error("[DB appendClanChatMessage ERROR]", error);
    } else {
        console.log("[DB appendClanChatMessage OK]", data);
    }
}

module.exports = {
    loadInitialState,
    saveAccount,
    saveNequiOrder,
    syncApprovedMaps,
    upsertPendingMap,
    deletePendingMap,
    syncClans,
    appendClanChatMessage
};