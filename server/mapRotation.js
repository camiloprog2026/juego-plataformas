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
        remote.isClimbing = false;
        remote.vx = 0;
        remote.vy = 0;
        remote.x = activeSpawnPoint.x;
        remote.y = activeSpawnPoint.y;
        remote.targetX = activeSpawnPoint.x;
        remote.targetY = activeSpawnPoint.y;
    }

    claimedThisRound = false;
    breadCollectedThisRound = false;
    roundDeaths = 0;
    roundTime = 0;
    roundGraceTimer = 1.2;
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