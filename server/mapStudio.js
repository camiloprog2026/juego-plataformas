// --- Estado del Editor, Mis Mapas y Moderación por Sala ---
let editorActive = false;
let activeTool = "bone";
let editorRotationDeg = 0;
let editorDraft = null;
let myCreatedMaps = [];
let pendingMapsQueue = [];
let approvedCustomMaps = [];
let isDraggingEditor = false;
let dragStartWorld = null;
let dragCurrentWorld = null;

function normalizeAngleDeg(deg) {
    let a = ((Number(deg) || 0) % 360 + 360) % 360;
    if (a > 180) a -= 360;
    return Math.round(a);
}

function stepEditorRotation(deltaDeg) {
    editorRotationDeg = normalizeAngleDeg(editorRotationDeg + deltaDeg);
    updateRotationBadgeUi();
    updateStudioStatus(`Rotación activa: ${editorRotationDeg}° (rueda del mouse o botones para girar).`);
}

function setEditorRotation(deg) {
    editorRotationDeg = normalizeAngleDeg(deg);
    updateRotationBadgeUi();
}

function updateRotationBadgeUi() {
    const badge = document.getElementById("editorAngleBadge");
    if (badge) {
        badge.textContent = `📐 ${editorRotationDeg}°`;
    }
}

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
    .angle-chip {
      padding: 4px 8px;
      border-radius: 6px;
      border: 1px solid #475569;
      background: #0f172a;
      color: #fde68a;
      font-size: 11px;
      font-weight: 700;
      cursor: pointer;
    }
    .angle-chip:hover {
      background: #1e293b;
      border-color: #fbbf24;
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
            { x: 0, y: 380, width: 800, height: 70, material: "wood", angle: 0 },
            { x: 250, y: 260, width: 110, height: 20, material: "bone", angle: 0 },
            { x: 460, y: 230, width: 100, height: 22, material: "chocolate", angle: 0 },
            { x: 580, y: 310, width: 90, height: 18, material: "ice", angle: 0 }
        ],
        hazards: [
            { x: 375, y: 368, width: 70, height: 12, material: "lava", angle: 0 }
        ],
        springs: [
            { x: 170, y: 366, width: 54, height: 14, material: "bounce", bounceForce: 760, angle: 0 }
        ]
    };
}

function bindEditorWheelRotation() {
    if (window.__tfdWheelRotationBound) return;
    window.__tfdWheelRotationBound = true;
    window.addEventListener(
        "wheel",
        (e) => {
            if (!editorActive) return;
            if (!canvas) return;
            const rect = canvas.getBoundingClientRect();
            const overCanvas =
                e.clientX >= rect.left &&
                e.clientX <= rect.right &&
                e.clientY >= rect.top &&
                e.clientY <= rect.bottom;
            if (!overCanvas) return;
            e.preventDefault();
            stepEditorRotation(e.deltaY < 0 ? 15 : -15);
        },
        { passive: false }
    );
}

function ensureEditorBarUi() {
    ensureFullscreenStyles();
    bindEditorWheelRotation();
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

    const rotationRow = document.createElement("div");
    rotationRow.className = "studio-controls-group";

    const rotLeftBtn = document.createElement("button");
    rotLeftBtn.type = "button";
    rotLeftBtn.className = "angle-chip";
    rotLeftBtn.textContent = "↺ -15°";
    rotLeftBtn.title = "Girar material 15° antihorario";
    rotLeftBtn.addEventListener("click", () => stepEditorRotation(-15));

    const rotRightBtn = document.createElement("button");
    rotRightBtn.type = "button";
    rotRightBtn.className = "angle-chip";
    rotRightBtn.textContent = "↻ +15°";
    rotRightBtn.title = "Girar material 15° horario";
    rotRightBtn.addEventListener("click", () => stepEditorRotation(15));

    const rotResetBtn = document.createElement("button");
    rotResetBtn.type = "button";
    rotResetBtn.className = "angle-chip";
    rotResetBtn.textContent = "0°";
    rotResetBtn.title = "Restablecer rotación a 0°";
    rotResetBtn.addEventListener("click", () => setEditorRotation(0));

    const angleBadge = document.createElement("span");
    angleBadge.id = "editorAngleBadge";
    angleBadge.style.cssText = "font-size:11px;font-weight:700;color:#7dd3fc;padding:0 4px;";
    angleBadge.textContent = `📐 ${editorRotationDeg}°`;

    rotationRow.appendChild(rotLeftBtn);
    rotationRow.appendChild(rotRightBtn);
    rotationRow.appendChild(rotResetBtn);
    rotationRow.appendChild(angleBadge);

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
    toolsPanel.appendChild(rotationRow);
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
        setEditorRotation(0);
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
    updateRotationBadgeUi();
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

    updateRotationBadgeUi();
    updateStudioStatus(
        editorActive
            ? "Editor activo: arrastra para crear bloques/zonas, usa ↺ -15° / ↻ +15° o rueda para girar."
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
        solids: (editorDraft.solids || []).map((s) => ({ ...s, angle: normalizeAngleDeg(s.angle) })),
        hazards: (editorDraft.hazards || []).map((h) => ({ ...h, angle: normalizeAngleDeg(h.angle) })),
        springs: (editorDraft.springs || []).map((sp) => ({ ...sp, angle: normalizeAngleDeg(sp.angle) }))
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
    const angle = normalizeAngleDeg(editorRotationDeg);

    if (mat.category === "solid") {
        editorDraft.solids.push({
            x,
            y,
            width,
            height,
            material: mat.id,
            friction: mat.friction,
            restitution: mat.restitution,
            angle
        });
    } else if (mat.category === "hazard") {
        editorDraft.hazards.push({
            x,
            y,
            width,
            height,
            material: mat.id,
            friction: mat.friction,
            restitution: mat.restitution,
            angle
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
            bounceForce: mat.bounceForce || 760,
            angle
        });
    }
}