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
    window.drawDogThemedBackground = drawDogThemedBackground;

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
