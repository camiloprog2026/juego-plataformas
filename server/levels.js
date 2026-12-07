const MAX_PLAYER_LEVEL = 100;
const FIRSTS_FOR_LEVEL_100 = 200000;
const LEVEL_CURVE_EXPONENT = 2.15;

function getRequiredFirstsForLevel(level) {
    const lvl = Math.max(1, Math.min(MAX_PLAYER_LEVEL, Math.floor(Number(level) || 1)));
    if (lvl <= 1) return 0;
    if (lvl >= MAX_PLAYER_LEVEL) return FIRSTS_FOR_LEVEL_100;
    const progress = (lvl - 1) / (MAX_PLAYER_LEVEL - 1);
    return Math.round(FIRSTS_FOR_LEVEL_100 * Math.pow(progress, LEVEL_CURVE_EXPONENT));
}

function getLevelInfoFromFirsts(firsts) {
    const safeFirsts = Math.max(0, Number(firsts) || 0);
    if (safeFirsts >= FIRSTS_FOR_LEVEL_100) {
        return {
            level: MAX_PLAYER_LEVEL,
            firsts: safeFirsts,
            currentLevelMinFirsts: FIRSTS_FOR_LEVEL_100,
            nextLevelFirsts: FIRSTS_FOR_LEVEL_100,
            progressPercent: 100,
            tier: getLevelTierSpec(MAX_PLAYER_LEVEL)
        };
    }

    let level = 1;
    for (let l = 2; l <= MAX_PLAYER_LEVEL; l++) {
        if (safeFirsts >= getRequiredFirstsForLevel(l)) {
            level = l;
        } else {
            break;
        }
    }

    const minFirsts = getRequiredFirstsForLevel(level);
    const nextFirsts = getRequiredFirstsForLevel(Math.min(MAX_PLAYER_LEVEL, level + 1));
    const span = Math.max(1, nextFirsts - minFirsts);
    const progressPercent = Math.max(0, Math.min(100, Math.round(((safeFirsts - minFirsts) / span) * 100)));

    return {
        level,
        firsts: safeFirsts,
        currentLevelMinFirsts: minFirsts,
        nextLevelFirsts: nextFirsts,
        progressPercent,
        tier: getLevelTierSpec(level)
    };
}

function getLevelTierSpec(level) {
    const lvl = Math.max(1, Math.min(MAX_PLAYER_LEVEL, Math.floor(Number(level) || 1)));

    if (lvl >= 100) {
        return {
            name: "Supremo de los 200K",
            bg: "#2a1905",
            border: "#facc15",
            accent: "#fde047",
            symbolType: "legend"
        };
    }
    if (lvl >= 86) {
        return {
            name: "Gran Maestro",
            bg: "#24133d",
            border: "#c084fc",
            accent: "#e9d5ff",
            symbolType: "crown"
        };
    }
    if (lvl >= 66) {
        return {
            name: "Élite Rubí",
            bg: "#36111c",
            border: "#fb7185",
            accent: "#fecdd3",
            symbolType: "crest"
        };
    }
    if (lvl >= 46) {
        return {
            name: "Comandante Áureo",
            bg: "#2b2009",
            border: "#fbbf24",
            accent: "#fef08a",
            symbolType: "star"
        };
    }
    if (lvl >= 26) {
        return {
            name: "Alas de Asalto",
            bg: "#0b2926",
            border: "#2dd4bf",
            accent: "#99f6e4",
            symbolType: "wings"
        };
    }
    if (lvl >= 11) {
        return {
            name: "Oficial Táctico",
            bg: "#0e223d",
            border: "#38bdf8",
            accent: "#bae6fd",
            symbolType: "chevron"
        };
    }
    return {
        name: "Cadete Canino",
        bg: "#12261e",
        border: "#34d399",
        accent: "#a7f3d0",
        symbolType: "bars"
    };
}

function createLevelEmblemElementForLevel(levelNumber, sizePx = 20, tooltipText = null) {
    const lvl = Math.max(1, Math.min(MAX_PLAYER_LEVEL, Math.floor(Number(levelNumber) || 1)));
    const tier = getLevelTierSpec(lvl);
    const reqFirsts = getRequiredFirstsForLevel(lvl);

    const wrap = document.createElement("span");
    wrap.className = "tfd-level-emblem";
    wrap.title = tooltipText || `Nivel ${lvl} — ${tier.name} (${reqFirsts.toLocaleString("es-CO")} Firsts)`;
    wrap.style.width = `${sizePx}px`;
    wrap.style.height = `${sizePx}px`;
    wrap.style.borderColor = tier.border;
    wrap.style.background = tier.bg;
    wrap.style.color = tier.accent;

    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", String(Math.round(sizePx * 0.78)));
    svg.setAttribute("height", String(Math.round(sizePx * 0.78)));
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2.1");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");

    const addPath = (d, fill = "none") => {
        const p = document.createElementNS(svgNS, "path");
        p.setAttribute("d", d);
        p.setAttribute("fill", fill);
        svg.appendChild(p);
    };

    const addCircle = (cx, cy, r, fill = "currentColor") => {
        const c = document.createElementNS(svgNS, "circle");
        c.setAttribute("cx", String(cx));
        c.setAttribute("cy", String(cy));
        c.setAttribute("r", String(r));
        c.setAttribute("fill", fill);
        svg.appendChild(c);
    };

    if (tier.symbolType === "bars") {
        const barsCount = lvl <= 3 ? 1 : lvl <= 7 ? 2 : 3;
        const startY = barsCount === 1 ? 12 : barsCount === 2 ? 9 : 7;
        for (let i = 0; i < barsCount; i++) {
            const y = startY + i * 5;
            addPath(`M5 ${y} H19`);
        }
    } else if (tier.symbolType === "chevron") {
        const chevrons = lvl < 18 ? 1 : 2;
        addPath("M6 14 L12 8 L18 14");
        if (chevrons === 2) {
            addPath("M6 19 L12 13 L18 19");
        }
    } else if (tier.symbolType === "wings") {
        addPath("M3 10 L9 13 L12 10 L15 13 L21 10");
        addPath("M5 15 L10 17 L12 15 L14 17 L19 15");
    } else if (tier.symbolType === "star") {
        addPath("M12 4.5 L14.3 9.2 L19.5 9.9 L15.7 13.6 L16.6 18.8 L12 16.3 L7.4 18.8 L8.3 13.6 L4.5 9.9 L9.7 9.2 Z", "currentColor");
    } else if (tier.symbolType === "crest") {
        addPath("M12 3 L19 6.5 V12.5 C19 17.2 16 20.4 12 21.8 C8 20.4 5 17.2 5 12.5 V6.5 Z");
        addCircle(12, 12, 2.5);
    } else if (tier.symbolType === "crown") {
        addPath("M4 17 L6 8 L10.5 12.5 L12 6.5 L13.5 12.5 L18 8 L20 17 Z", "currentColor");
        addPath("M4 19.5 H20");
    } else {
        addPath("M12 2.5 L20 7 V13.5 C20 18.4 16.6 21.5 12 22.5 C7.4 21.5 4 18.4 4 13.5 V7 Z");
        addPath("M12 7.5 L13.7 11 L17.5 11.5 L14.7 14.2 L15.4 18 L12 16.1 L8.6 18 L9.3 14.2 L6.5 11.5 L10.3 11 Z", "currentColor");
    }

    wrap.appendChild(svg);
    return wrap;
}

function createLevelEmblemElement(firsts, sizePx = 20) {
    const info = getLevelInfoFromFirsts(firsts);
    const tip = `Nivel ${info.level} — ${info.tier.name} (${info.firsts.toLocaleString("es-CO")} Firsts)`;
    return createLevelEmblemElementForLevel(info.level, sizePx, tip);
}

window.MAX_PLAYER_LEVEL = MAX_PLAYER_LEVEL;
window.FIRSTS_FOR_LEVEL_100 = FIRSTS_FOR_LEVEL_100;
window.getRequiredFirstsForLevel = getRequiredFirstsForLevel;
window.getLevelInfoFromFirsts = getLevelInfoFromFirsts;
window.getLevelTierSpec = getLevelTierSpec;
window.createLevelEmblemElementForLevel = createLevelEmblemElementForLevel;
window.createLevelEmblemElement = createLevelEmblemElement;