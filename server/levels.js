const MAX_LEVEL = 100;
const MAX_LEVEL_FIRSTS = 200000;

const LEVEL_TIER_SPECS = [
    { minLevel: 1, maxLevel: 10, name: "Cadete Canino", border: "#38bdf8", glow: "rgba(56, 189, 248, 0.35)" },
    { minLevel: 11, maxLevel: 20, name: "Oficial Táctico", border: "#22c55e", glow: "rgba(34, 197, 94, 0.35)" },
    { minLevel: 21, maxLevel: 30, name: "Ala de Asalto", border: "#a855f7", glow: "rgba(168, 85, 247, 0.38)" },
    { minLevel: 31, maxLevel: 40, name: "Vanguardia", border: "#f97316", glow: "rgba(249, 115, 22, 0.4)" },
    { minLevel: 41, maxLevel: 50, name: "Comandante Aéreo", border: "#eab308", glow: "rgba(234, 179, 8, 0.42)" },
    { minLevel: 51, maxLevel: 60, name: "Élite Raid", border: "#06b6d4", glow: "rgba(6, 182, 212, 0.44)" },
    { minLevel: 61, maxLevel: 70, name: "Señor del Pulso", border: "#ec4899", glow: "rgba(236, 72, 153, 0.45)" },
    { minLevel: 71, maxLevel: 80, name: "Cazador Legendario", border: "#ef4444", glow: "rgba(239, 68, 68, 0.48)" },
    { minLevel: 81, maxLevel: 90, name: "Titán del Domo", border: "#f59e0b", glow: "rgba(245, 158, 11, 0.52)" },
    { minLevel: 91, maxLevel: 99, name: "Gran Maestro", border: "#fde047", glow: "rgba(253, 224, 71, 0.58)" },
    { minLevel: 100, maxLevel: 100, name: "Supremo de los 200K", border: "#fef08a", glow: "rgba(254, 240, 138, 0.72)" }
];

const UNIQUE_SHAPES = [
    "shield",
    "hex",
    "diamond",
    "crest",
    "octagon",
    "pentagon",
    "medal",
    "starbadge",
    "chevronshield",
    "royalcrest"
];

const UNIQUE_PALETTES = [
    { bgA: "#0f2942", bgB: "#091624", accent: "#38bdf8" },
    { bgA: "#11322d", bgB: "#091b18", accent: "#2dd4bf" },
    { bgA: "#1b264f", bgB: "#0d1329", accent: "#818cf8" },
    { bgA: "#133622", bgB: "#091c11", accent: "#4ade80" },
    { bgA: "#2b1d4a", bgB: "#150e26", accent: "#c084fc" },
    { bgA: "#3a2314", bgB: "#1e1109", accent: "#fb923c" },
    { bgA: "#3b172c", bgB: "#1f0b17", accent: "#f472b6" },
    { bgA: "#123142", bgB: "#091922", accent: "#22d3ee" },
    { bgA: "#2e2812", bgB: "#171408", accent: "#facc15" },
    { bgA: "#3a161c", bgB: "#1e0a0e", accent: "#fb7185" }
];

const UNIQUE_GLYPHS = [
    "bars1",
    "bars2",
    "bars3",
    "chevron1",
    "chevron2",
    "chevron3",
    "bolt",
    "flame",
    "star",
    "crown",
    "paw",
    "fang",
    "wing",
    "target",
    "compass",
    "sword",
    "shield",
    "gem",
    "trophy",
    "sun"
];

function getUniqueVisualForLevel(level) {
    const safeLvl = Math.max(1, Math.min(MAX_LEVEL, Math.floor(Number(level) || 1)));
    const idx = safeLvl - 1;

    // 10 formas x 10 paletas = 100 combinaciones únicas sin repetir shape+palette
    const shape = UNIQUE_SHAPES[idx % UNIQUE_SHAPES.length];
    const palette = UNIQUE_PALETTES[Math.floor(idx / UNIQUE_SHAPES.length) % UNIQUE_PALETTES.length];
    // Rotación desplazada de glifos para que incluso al cambiar de decena sea distintivo
    const glyph = UNIQUE_GLYPHS[(idx * 7 + Math.floor(idx / 10) * 3) % UNIQUE_GLYPHS.length];
    const pips = ((idx % 3) + 1);

    return {
        level: safeLvl,
        shape,
        bgA: palette.bgA,
        bgB: palette.bgB,
        accent: palette.accent,
        glyph,
        pips
    };
}

function getLevelTierSpec(level) {
    const lvl = Math.max(1, Math.min(MAX_LEVEL, Math.floor(Number(level) || 1)));
    for (const tier of LEVEL_TIER_SPECS) {
        if (lvl >= tier.minLevel && lvl <= tier.maxLevel) {
            return tier;
        }
    }
    return LEVEL_TIER_SPECS[0];
}

function getRequiredFirstsForLevel(level) {
    const lvl = Math.max(1, Math.min(MAX_LEVEL, Math.floor(Number(level) || 1)));
    if (lvl === 1) return 0;
    if (lvl === MAX_LEVEL) return MAX_LEVEL_FIRSTS;

    const t = (lvl - 1) / (MAX_LEVEL - 1);
    const raw = MAX_LEVEL_FIRSTS * Math.pow(t, 1.85);
    return Math.round(raw / 5) * 5;
}

function getLevelInfoFromFirsts(firsts) {
    const safeFirsts = Math.max(0, Number(firsts) || 0);
    let currentLevel = 1;

    for (let lvl = 1; lvl <= MAX_LEVEL; lvl++) {
        if (safeFirsts >= getRequiredFirstsForLevel(lvl)) {
            currentLevel = lvl;
        } else {
            break;
        }
    }

    const tier = getLevelTierSpec(currentLevel);
    const currentReq = getRequiredFirstsForLevel(currentLevel);
    const nextReq =
        currentLevel < MAX_LEVEL
            ? getRequiredFirstsForLevel(currentLevel + 1)
            : MAX_LEVEL_FIRSTS;

    let progressPercent = 100;
    if (currentLevel < MAX_LEVEL && nextReq > currentReq) {
        progressPercent = Math.max(
            0,
            Math.min(100, ((safeFirsts - currentReq) / (nextReq - currentReq)) * 100)
        );
    }

    return {
        level: currentLevel,
        maxLevel: MAX_LEVEL,
        firsts: safeFirsts,
        currentLevelFirsts: currentReq,
        nextLevelFirsts: nextReq,
        remainingFirsts: Math.max(0, nextReq - safeFirsts),
        progressPercent,
        tier
    };
}

function renderOuterShapePath(shape) {
    switch (shape) {
        case "hex":
            return `<polygon points="16,2 29,9 29,23 16,30 3,23 3,9" fill="url(#lvlGrad)" stroke="currentColor" stroke-width="2.1"/>`;
        case "diamond":
            return `<polygon points="16,2 30,16 16,30 2,16" fill="url(#lvlGrad)" stroke="currentColor" stroke-width="2.1"/>`;
        case "crest":
            return `<path d="M5,4 H27 V15 C27,23.5 16,30 16,30 C16,30 5,23.5 5,15 Z" fill="url(#lvlGrad)" stroke="currentColor" stroke-width="2.1"/>`;
        case "octagon":
            return `<polygon points="10,2 22,2 30,10 30,22 22,30 10,30 2,22 2,10" fill="url(#lvlGrad)" stroke="currentColor" stroke-width="2"/>`;
        case "pentagon":
            return `<polygon points="16,2 30,12 25,29 7,29 2,12" fill="url(#lvlGrad)" stroke="currentColor" stroke-width="2.1"/>`;
        case "medal":
            return `<circle cx="16" cy="16" r="13" fill="url(#lvlGrad)" stroke="currentColor" stroke-width="2.2"/><circle cx="16" cy="16" r="10" fill="none" stroke="currentColor" stroke-width="0.9" stroke-dasharray="2 2"/>`;
        case "starbadge":
            return `<polygon points="16,1.5 20,7.5 27.5,6.5 26.5,14 31,19.5 24.5,23.5 23,30.5 16,27.5 9,30.5 7.5,23.5 1,19.5 5.5,14 4.5,6.5 12,7.5" fill="url(#lvlGrad)" stroke="currentColor" stroke-width="1.7"/>`;
        case "chevronshield":
            return `<path d="M16,2 L29,8.5 L26,23.5 L16,30.5 L6,23.5 L3,8.5 Z" fill="url(#lvlGrad)" stroke="currentColor" stroke-width="2"/>`;
        case "royalcrest":
            return `<path d="M4,8 L9,3 L16,7 L23,3 L28,8 L27,21 L16,30.5 L5,21 Z" fill="url(#lvlGrad)" stroke="currentColor" stroke-width="1.9"/>`;
        case "shield":
        default:
            return `<path d="M6,3.5 H26 V15.5 C26,23 16,29.5 16,29.5 C16,29.5 6,23 6,15.5 Z" fill="url(#lvlGrad)" stroke="currentColor" stroke-width="2.1"/>`;
    }
}

function renderInnerGlyphSvg(glyph, accent, pips) {
    const pipDots =
        pips === 1
            ? `<circle cx="16" cy="24.5" r="1.4" fill="${accent}"/>`
            : pips === 2
                ? `<circle cx="13.5" cy="24.5" r="1.3" fill="${accent}"/><circle cx="18.5" cy="24.5" r="1.3" fill="${accent}"/>`
                : `<circle cx="11.5" cy="24.5" r="1.2" fill="${accent}"/><circle cx="16" cy="24.5" r="1.2" fill="${accent}"/><circle cx="20.5" cy="24.5" r="1.2" fill="${accent}"/>`;

    switch (glyph) {
        case "bars1":
            return `<rect x="10" y="13" width="12" height="3.2" rx="1.2" fill="${accent}"/>${pipDots}`;
        case "bars2":
            return `<rect x="10" y="10.5" width="12" height="2.8" rx="1.1" fill="${accent}"/><rect x="10" y="15.2" width="12" height="2.8" rx="1.1" fill="${accent}"/>${pipDots}`;
        case "bars3":
            return `<rect x="10" y="9" width="12" height="2.4" rx="1" fill="${accent}"/><rect x="10" y="13" width="12" height="2.4" rx="1" fill="${accent}"/><rect x="10" y="17" width="12" height="2.4" rx="1" fill="${accent}"/>${pipDots}`;
        case "chevron1":
            return `<polyline points="10.5,16.5 16,11.5 21.5,16.5" fill="none" stroke="${accent}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>${pipDots}`;
        case "chevron2":
            return `<polyline points="11,13.5 16,9.5 21,13.5" fill="none" stroke="${accent}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/><polyline points="11,18.5 16,14.5 21,18.5" fill="none" stroke="${accent}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>${pipDots}`;
        case "chevron3":
            return `<polyline points="11.5,11.5 16,8 20.5,11.5" fill="none" stroke="${accent}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><polyline points="11.5,15.5 16,12 20.5,15.5" fill="none" stroke="${accent}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><polyline points="11.5,19.5 16,16 20.5,19.5" fill="none" stroke="${accent}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>${pipDots}`;
        case "bolt":
            return `<polygon points="17,8 11.5,16 15.8,16 14.5,22 20.5,14 16.2,14" fill="${accent}"/>${pipDots}`;
        case "flame":
            return `<path d="M16,8.5 C19,12 21,14.2 21,17.2 C21,20 18.8,22 16,22 C13.2,22 11,20 11,17.2 C11,15.2 12.2,13.6 13.5,12.3 C13.5,13.8 14.3,14.4 15,14.4 C14.5,12.2 15.1,10.1 16,8.5 Z" fill="${accent}"/>${pipDots}`;
        case "star":
            return `<polygon points="16,8.8 18.1,13.1 22.8,13.8 19.4,17.1 20.2,21.8 16,19.6 11.8,21.8 12.6,17.1 9.2,13.8 13.9,13.1" fill="${accent}"/>${pipDots}`;
        case "crown":
            return `<polygon points="9.5,19 9.5,11.5 13.2,15 16,10.5 18.8,15 22.5,11.5 22.5,19" fill="${accent}"/>${pipDots}`;
        case "paw":
            return `<ellipse cx="16" cy="17.5" rx="3.6" ry="2.8" fill="${accent}"/><circle cx="11.8" cy="13.5" r="1.6" fill="${accent}"/><circle cx="14.6" cy="11.8" r="1.6" fill="${accent}"/><circle cx="17.4" cy="11.8" r="1.6" fill="${accent}"/><circle cx="20.2" cy="13.5" r="1.6" fill="${accent}"/>${pipDots}`;
        case "fang":
            return `<path d="M11.5,10.5 H20.5 L19.2,21.2 L16,17.5 L12.8,21.2 Z" fill="${accent}"/>${pipDots}`;
        case "wing":
            return `<path d="M9,14.5 L23,11.5 L19.5,15 L22.5,15.5 L17,18.5 L19,19.2 L11,20.5 L13.5,17.2 L9.5,16.8 Z" fill="${accent}"/>${pipDots}`;
        case "target":
            return `<circle cx="16" cy="15.5" r="5.5" fill="none" stroke="${accent}" stroke-width="1.8"/><circle cx="16" cy="15.5" r="2" fill="${accent}"/>${pipDots}`;
        case "compass":
            return `<polygon points="16,9.5 18.5,15.5 16,21.5 13.5,15.5" fill="${accent}"/>${pipDots}`;
        case "sword":
            return `<line x1="16" y1="9" x2="16" y2="21.5" stroke="${accent}" stroke-width="2.2" stroke-linecap="round"/><line x1="12.2" y1="17.5" x2="19.8" y2="17.5" stroke="${accent}" stroke-width="2.2" stroke-linecap="round"/>${pipDots}`;
        case "shield":
            return `<path d="M11.5,10.5 H20.5 V15.5 C20.5,19 16,21.8 16,21.8 C16,21.8 11.5,19 11.5,15.5 Z" fill="${accent}"/>${pipDots}`;
        case "gem":
            return `<polygon points="12,10.5 20,10.5 22.2,14 16,21.2 9.8,14" fill="${accent}"/>${pipDots}`;
        case "trophy":
            return `<path d="M12,10.5 H20 V15.5 C20,17.8 18.2,19.2 16,19.2 C13.8,19.2 12,17.8 12,15.5 Z" fill="${accent}"/><rect x="13.5" y="19.5" width="5" height="2" fill="${accent}"/>${pipDots}`;
        case "sun":
        default:
            return `<circle cx="16" cy="15.5" r="3.8" fill="${accent}"/><line x1="16" y1="8.5" x2="16" y2="10.5" stroke="${accent}" stroke-width="1.8" stroke-linecap="round"/><line x1="16" y1="20.5" x2="16" y2="22.5" stroke="${accent}" stroke-width="1.8" stroke-linecap="round"/><line x1="9" y1="15.5" x2="11" y2="15.5" stroke="${accent}" stroke-width="1.8" stroke-linecap="round"/><line x1="21" y1="15.5" x2="23" y2="15.5" stroke="${accent}" stroke-width="1.8" stroke-linecap="round"/>${pipDots}`;
    }
}

function getLevelEmblemSvgMarkup(level) {
    const vis = getUniqueVisualForLevel(level);
    const tier = getLevelTierSpec(level);
    const outerPath = renderOuterShapePath(vis.shape);
    const innerGlyph = renderInnerGlyphSvg(vis.glyph, vis.accent, vis.pips);

    return `
        <svg viewBox="0 0 32 32" width="100%" height="100%" style="color:${tier.border};display:block;">
            <defs>
                <linearGradient id="lvlGrad_${vis.level}" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="${vis.bgA}"/>
                    <stop offset="100%" stop-color="${vis.bgB}"/>
                </linearGradient>
            </defs>
            ${outerPath.replace("url(#lvlGrad)", `url(#lvlGrad_${vis.level})`)}
            ${innerGlyph}
        </svg>
    `;
}

function createLevelEmblemElementForLevel(level, size = 22) {
    const info = getLevelInfoFromFirsts(getRequiredFirstsForLevel(level));
    const vis = getUniqueVisualForLevel(info.level);

    const wrap = document.createElement("span");
    wrap.className = "tfd-level-emblem";
    wrap.style.width = `${size}px`;
    wrap.style.height = `${size}px`;
    wrap.style.borderColor = info.tier.border;
    wrap.style.boxShadow = `0 0 8px ${info.tier.glow}`;
    wrap.style.background = `radial-gradient(circle at 30% 25%, ${vis.bgA}, ${vis.bgB})`;
    wrap.style.padding = "1px";
    wrap.title = `Nivel ${info.level} • ${info.tier.name} (${info.currentLevelFirsts.toLocaleString("es-CO")} Firsts)`;
    wrap.innerHTML = getLevelEmblemSvgMarkup(info.level);
    return wrap;
}

function createLevelEmblemElement(firsts, size = 22) {
    const info = getLevelInfoFromFirsts(firsts);
    const el = createLevelEmblemElementForLevel(info.level, size);
    el.title = `Nivel ${info.level} • ${info.tier.name} (${info.firsts.toLocaleString("es-CO")} Firsts)`;
    return el;
}

function drawLevelEmblemOnCanvas(ctx, cx, cy, size, firsts) {
    if (!ctx) return;
    const info = getLevelInfoFromFirsts(firsts);
    const vis = getUniqueVisualForLevel(info.level);
    const r = size / 2;

    ctx.save();
    ctx.translate(cx, cy);

    const grad = ctx.createLinearGradient(-r, -r, r, r);
    grad.addColorStop(0, vis.bgA);
    grad.addColorStop(1, vis.bgB);

    ctx.beginPath();
    if (vis.shape === "diamond") {
        ctx.moveTo(0, -r);
        ctx.lineTo(r, 0);
        ctx.lineTo(0, r);
        ctx.lineTo(-r, 0);
        ctx.closePath();
    } else if (vis.shape === "hex" || vis.shape === "octagon" || vis.shape === "pentagon") {
        const sides = vis.shape === "hex" ? 6 : vis.shape === "octagon" ? 8 : 5;
        for (let i = 0; i < sides; i++) {
            const ang = (Math.PI * 2 * i) / sides - Math.PI / 2;
            const px = Math.cos(ang) * r;
            const py = Math.sin(ang) * r;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        ctx.closePath();
    } else if (vis.shape === "medal") {
        ctx.arc(0, 0, r * 0.92, 0, Math.PI * 2);
    } else {
        ctx.moveTo(-r * 0.72, -r * 0.85);
        ctx.lineTo(r * 0.72, -r * 0.85);
        ctx.lineTo(r * 0.72, r * 0.15);
        ctx.quadraticCurveTo(r * 0.65, r * 0.72, 0, r * 0.96);
        ctx.quadraticCurveTo(-r * 0.65, r * 0.72, -r * 0.72, r * 0.15);
        ctx.closePath();
    }

    ctx.fillStyle = grad;
    ctx.fill();
    ctx.lineWidth = Math.max(1.2, size * 0.08);
    ctx.strokeStyle = info.tier.border;
    ctx.stroke();

    ctx.fillStyle = vis.accent;
    ctx.strokeStyle = vis.accent;
    ctx.lineWidth = Math.max(1.1, size * 0.08);

    const s = r * 0.45;
    if (vis.glyph.startsWith("bars")) {
        const count = vis.glyph.endsWith("3") ? 3 : vis.glyph.endsWith("2") ? 2 : 1;
        for (let i = 0; i < count; i++) {
            const oy = ((i - (count - 1) / 2) * s * 0.65) - s * 0.15;
            ctx.fillRect(-s * 0.85, oy - s * 0.13, s * 1.7, s * 0.26);
        }
    } else if (vis.glyph.startsWith("chevron")) {
        const count = vis.glyph.endsWith("3") ? 3 : vis.glyph.endsWith("2") ? 2 : 1;
        for (let i = 0; i < count; i++) {
            const oy = ((i - (count - 1) / 2) * s * 0.6) - s * 0.1;
            ctx.beginPath();
            ctx.moveTo(-s * 0.75, oy + s * 0.25);
            ctx.lineTo(0, oy - s * 0.35);
            ctx.lineTo(s * 0.75, oy + s * 0.25);
            ctx.stroke();
        }
    } else {
        ctx.beginPath();
        ctx.moveTo(0, -s * 0.85);
        ctx.lineTo(s * 0.75, 0.2 * s);
        ctx.lineTo(0, s * 0.75);
        ctx.lineTo(-s * 0.75, 0.2 * s);
        ctx.closePath();
        ctx.fill();
    }

    ctx.restore();
}