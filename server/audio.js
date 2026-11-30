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