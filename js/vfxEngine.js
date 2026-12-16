/* =========================================================
   VFX ENGINE AAA — ANIMAÇÕES CINEMATOGRÁFICAS, PARTÍCULAS E CÂMERA
   ========================================================= */

const ATTR_PALETTE = {
  LUZ: { primary: "#fff3b0", secondary: "#ffd166", core: "#ffffff" },
  TREVAS: { primary: "#c77dff", secondary: "#7b2cbf", core: "#f3d5ff" },
  FOGO: { primary: "#ff6b35", secondary: "#ff2a5f", core: "#fff0b3" },
  "ÁGUA": { primary: "#00e5ff", secondary: "#0077b6", core: "#caf0f8" },
  VENTO: { primary: "#52e8bf", secondary: "#00b4d8", core: "#e0fbfc" },
  TERRA: { primary: "#e09f3e", secondary: "#9e2a2b", core: "#fff3b0" },
  DIVINO: { primary: "#ffd700", secondary: "#ff8800", core: "#ffffff" },
  MAGIA: { primary: "#17a37d", secondary: "#52e8bf", core: "#ffffff" },
  ARMADILHA: { primary: "#ff3385", secondary: "#9d4edd", core: "#ffd6e7" }
};

// =========================================================
// 1. CÂMERA CINEMATOGRÁFICA DINÂMICA (ZOOM, PAN, SHAKE, SLOW-MO)
// =========================================================
const CameraRig = {
  resetTimer: null,
  slowMoTimer: null,

  getStage() {
    return document.querySelector(".psp-main-stage");
  },

  focusOnElement(el, zoom = 1.18, durationMs = 950) {
    const stage = this.getStage();
    if (!stage || !el) return;

    const rect = el.getBoundingClientRect();
    const stageRect = stage.getBoundingClientRect();
    const targetX = rect.left + rect.width / 2;
    const targetY = rect.top + rect.height / 2;
    const centerX = stageRect.left + stageRect.width / 2;
    const centerY = stageRect.top + stageRect.height / 2;

    // Enquadramento inteligente limitado para nunca esconder informações vitais
    const dx = Math.max(-110, Math.min(110, (centerX - targetX) * 0.42));
    const dy = Math.max(-75, Math.min(75, (centerY - targetY) * 0.42));

    stage.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${zoom})`;

    const depth = document.getElementById("vfx-depth-overlay");
    if (depth) depth.classList.add("active");

    clearTimeout(this.resetTimer);
    this.resetTimer = setTimeout(() => this.reset(), durationMs);
  },

  reset() {
    const stage = this.getStage();
    if (stage) {
      stage.style.transform = "translate3d(0px, 0px, 0) scale(1)";
    }
    const depth = document.getElementById("vfx-depth-overlay");
    if (depth) depth.classList.remove("active");
  },

  triggerSlowMotion(durationMs = 420) {
    const screen = document.getElementById("screen-duel");
    if (!screen) return;
    screen.classList.add("camera-slowmo");
    VFXEngine.timeScale = 0.28;

    clearTimeout(this.slowMoTimer);
    this.slowMoTimer = setTimeout(() => {
      screen.classList.remove("camera-slowmo");
      VFXEngine.timeScale = 1.0;
    }, durationMs);
  },

  shake(intensity = 8) {
    const viewport = document.getElementById("arena-viewport");
    if (!viewport) return;
    viewport.animate([
      { transform: "translate3d(0,0,0)" },
      { transform: `translate3d(${-intensity}px, ${intensity * 0.6}px, 0)` },
      { transform: `translate3d(${intensity}px, ${-intensity * 0.5}px, 0)` },
      { transform: `translate3d(${-intensity * 0.5}px, ${-intensity * 0.3}px, 0)` },
      { transform: "translate3d(0,0,0)" }
    ], { duration: 360, easing: "ease-out" });
  }
};

// =========================================================
// 2. SINTETIZADOR DE ÁUDIO CINEMATOGRÁFICO SINCRONIZADO
// =========================================================
const VFXAudio = {
  playPortal(freqStart = 140, freqEnd = 620, duration = 0.45, wave = "sine") {
    if (typeof SoundFX === "undefined" || SoundFX.muted) return;
    try {
      SoundFX.init();
      const ctx = SoundFX.ctx;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(freqStart, now);
      osc.frequency.exponentialRampToValueAtTime(freqEnd, now + duration);

      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration);
    } catch {}
  },

  playImpactBoom() {
    if (typeof SoundFX === "undefined" || SoundFX.muted) return;
    try {
      SoundFX.init();
      const ctx = SoundFX.ctx;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(155, now);
      osc.frequency.exponentialRampToValueAtTime(28, now + 0.45);

      gain.gain.setValueAtTime(0.38, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.46);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.46);
    } catch {}
  }
};

// =========================================================
// 3. MOTOR PRINCIPAL DE PARTÍCULAS, SHADERS CANVAS E CINEMÁTICA
// =========================================================
const VFXEngine = {
  canvas: null,
  ctx: null,
  particles: [],
  effects: [],
  beams: [],
  timeScale: 1.0,
  lodMultiplier: 1.0,
  lastFrameTime: performance.now(),
  fpsSamples: [],
  MAX_PARTICLES: 420,
  initialized: false,

  init() {
    if (this.initialized) return;
    this.initialized = true;

    const duelScreen = document.getElementById("screen-duel");
    if (!duelScreen) return;

    // Cria camada de profundidade de campo se não existir
    if (!document.getElementById("vfx-depth-overlay")) {
      const depthDiv = document.createElement("div");
      depthDiv.id = "vfx-depth-overlay";
      depthDiv.className = "vfx-depth-overlay";
      duelScreen.appendChild(depthDiv);
    }

    // Cria Canvas de Primeiro Plano se não existir
    let fgCanvas = document.getElementById("vfx-foreground-canvas");
    if (!fgCanvas) {
      fgCanvas = document.createElement("canvas");
      fgCanvas.id = "vfx-foreground-canvas";
      duelScreen.appendChild(fgCanvas);
    }
    this.canvas = fgCanvas;
    this.ctx = fgCanvas.getContext("2d");

    // Cria palco de Cut-in de Monstros Lendários se não existir
    if (!document.getElementById("legendary-cutin-stage")) {
      const cutin = document.createElement("div");
      cutin.id = "legendary-cutin-stage";
      cutin.className = "legendary-cutin-stage hidden";
      duelScreen.appendChild(cutin);
    }

    const resize = () => {
      if (!this.canvas) return;
      this.canvas.width = window.innerWidth;
      this.canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    this.startLoop();
  },

  getSlotCenter(isPlayer, slotIdx) {
    const rowId = isPlayer ? "player-monster-row" : "enemy-monster-row";
    const row = document.getElementById(rowId);
    const el = row && row.children[slotIdx] ? row.children[slotIdx] : row;
    if (!el) return { x: window.innerWidth / 2, y: window.innerHeight / 2, el: null };
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, el };
  },

  getAuxCenter(elementId) {
    const el = document.getElementById(elementId);
    if (!el) return { x: window.innerWidth / 2, y: window.innerHeight / 2, el: null };
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, el };
  },

  spawnParticles(x, y, count, options = {}) {
    const scaledCount = Math.max(4, Math.round(count * this.lodMultiplier));
    const palette = options.colors || ["#00e5ff", "#ffd166", "#ffffff"];

    for (let i = 0; i < scaledCount; i++) {
      if (this.particles.length >= this.MAX_PARTICLES) this.particles.shift();
      const angle = options.angle !== undefined
        ? options.angle + (Math.random() - 0.5) * (options.spread || Math.PI * 2)
        : Math.random() * Math.PI * 2;
      const speed = (options.speedMin || 1.2) + Math.random() * (options.speedMax || 4.5);

      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed + (options.gravityBias || 0),
        size: (options.sizeMin || 2) + Math.random() * (options.sizeMax || 3.5),
        color: palette[Math.floor(Math.random() * palette.length)],
        alpha: 1.0,
        decay: (options.decayMin || 0.018) + Math.random() * 0.015,
        shape: options.shape || "circle", // circle, shard, spark, ring
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.18,
        drag: options.drag || 0.96
      });
    }
  },

  // =========================================================
  // EVENTOS DE MOVIMENTAÇÃO, INVOCAÇÃO E REMOÇÃO
  // =========================================================
  onCardMoved(card, fromZone, toZone, reason, slotIdx) {
    this.init();
    const isPlayer = card.controller === 0 || card.owner === 0;
    const pal = ATTR_PALETTE[card.attribute] || ATTR_PALETTE.LUZ;

    // 1. INVOCAÇÕES NO CAMPO DE MONSTROS
    if (toZone === "MONSTER_ZONE" && !card.faceDown) {
      const pos = this.getSlotCenter(isPlayer, slotIdx);
      const isLegendary = card.atk >= 2500 || card.level >= 7 || ["FUSION", "SYNCHRO", "XYZ", "LINK", "RITUAL"].includes(card.subtype);

      if (reason === "SYNCHRO_SUMMON") {
        this.playSynchroSummon(pos.x, pos.y, pos.el, card);
      } else if (reason === "XYZ_SUMMON") {
        this.playXyzSummon(pos.x, pos.y, pos.el, card);
      } else if (reason === "FUSION_SUMMON") {
        this.playFusionSummon(pos.x, pos.y, pos.el, card);
      } else if (reason === "LINK_SUMMON") {
        this.playLinkSummon(pos.x, pos.y, pos.el, card);
      } else if (reason === "PENDULUM_SUMMON") {
        this.playPendulumSummon(pos.x, pos.y, pos.el, card);
      } else if (reason === "RITUAL_SUMMON" || reason === "SPECIAL_SUMMON") {
        this.playSpecialSummon(pos.x, pos.y, pos.el, card, pal);
      } else {
        this.playNormalSummon(pos.x, pos.y, pos.el, card, pal);
      }

      if (isLegendary) {
        this.playLegendaryEntrance(card, reason, pos.el);
      }
      return;
    }

    // 2. MONSTRO BAIXADO EM DEFESA (SET)
    if (toZone === "MONSTER_ZONE" && card.faceDown) {
      const pos = this.getSlotCenter(isPlayer, slotIdx);
      this.effects.push({ type: "MAGIC_CIRCLE", x: pos.x, y: pos.y, radius: 46, color: "#e0a960", life: 1.0, decay: 0.025 });
      this.spawnParticles(pos.x, pos.y, 16, { colors: ["#ffd166", "#e0a960"], speedMax: 2.5 });
      return;
    }

    // 3. DESTRUIÇÕES E REMOÇÕES (Diferenciadas visualmente!)
    if (fromZone === "MONSTER_ZONE" || fromZone === "ST_ZONE") {
      const originPos = fromZone === "MONSTER_ZONE"
        ? this.getSlotCenter(card.owner === 0, card.slotIndex >= 0 ? card.slotIndex : 2)
        : this.getAuxCenter(card.owner === 0 ? "player-gy" : "enemy-gy");

      if (reason === "DESTROY_BATTLE") {
        // Fragmentação holográfica explosiva + estilhaços
        this.effects.push({ type: "SHOCKWAVE", x: originPos.x, y: originPos.y, maxR: 95, color: "#ff6b35", life: 1.0, decay: 0.032 });
        this.spawnParticles(originPos.x, originPos.y, 38, {
          colors: ["#ff6b35", "#ffd166", "#00e5ff", "#ffffff"],
          shape: "shard",
          speedMin: 2,
          speedMax: 7.5
        });
      } else if (reason === "DESTROY_EFFECT") {
        // Fratura elétrica e dissolução energética
        this.effects.push({ type: "LIGHTNING_STRIKE", x: originPos.x, y: originPos.y, color: "#00e5ff", life: 1.0, decay: 0.035 });
        this.spawnParticles(originPos.x, originPos.y, 32, {
          colors: ["#00e5ff", "#c77dff", "#ffffff"],
          shape: "spark",
          speedMax: 6
        });
      } else if (reason === "TRIBUTE") {
        // Pilar sacrificial dourado-carmesim
        this.effects.push({ type: "LIGHT_PILLAR", x: originPos.x, y: originPos.y, color: "#ffd166", life: 1.0, decay: 0.028 });
        this.spawnParticles(originPos.x, originPos.y, 26, {
          colors: ["#ffd166", "#ff6b35"],
          gravityBias: -3.2,
          speedMax: 3
        });
      } else if (toZone === "BANISHED") {
        // Fenda dimensional roxa/negra sugando a carta
        this.effects.push({ type: "XYZ_VORTEX", x: originPos.x, y: originPos.y, maxR: 75, color: "#9d4edd", life: 1.0, decay: 0.026 });
        this.spawnParticles(originPos.x, originPos.y, 30, {
          colors: ["#9d4edd", "#ff2a5f", "#10002b"],
          speedMax: 4
        });
      } else if (toZone === "HAND") {
        // Fita luminosa voltando à mão
        const handCenter = { x: window.innerWidth / 2, y: card.owner === 0 ? window.innerHeight - 60 : 80 };
        this.beams.push({ x1: originPos.x, y1: originPos.y, x2: handCenter.x, y2: handCenter.y, color: "#52e8bf", life: 1.0 });
        this.spawnParticles(originPos.x, originPos.y, 18, { colors: ["#52e8bf", "#ffffff"], speedMax: 3 });
      } else if (toZone === "GY") {
        // Partículas espirituais subindo para o Cemitério
        const gyPos = this.getAuxCenter(card.owner === 0 ? "player-gy" : "enemy-gy");
        this.beams.push({ x1: originPos.x, y1: originPos.y, x2: gyPos.x, y2: gyPos.y, color: "#8ea6cc", life: 0.9 });
        this.spawnParticles(originPos.x, originPos.y, 16, { colors: ["#8ea6cc", "#00e5ff"], gravityBias: -2, speedMax: 2.5 });
      }
    }

    // 4. COMPRA DE CARTA (DRAW)
    if (fromZone === "DECK" && toZone === "HAND") {
      const deckPos = this.getAuxCenter(isPlayer ? "player-deck-box" : "enemy-deck-count");
      this.spawnParticles(deckPos.x, deckPos.y, 10, { colors: ["#00e5ff", "#ffd166"], speedMax: 2.8 });
    }
  },

  // =========================================================
  // 7 ANIMAÇÕES DE INVOCAÇÃO INDIVIDUALIZADAS
  // =========================================================
  playNormalSummon(x, y, slotEl, card, pal) {
    VFXAudio.playPortal(180, 460, 0.35, "triangle");
    this.effects.push({ type: "MAGIC_CIRCLE", x, y, radius: 58, color: pal.primary, life: 1.0, decay: 0.022 });
    this.effects.push({ type: "LIGHT_PILLAR", x, y, color: pal.secondary, life: 1.0, decay: 0.03 });
    this.spawnParticles(x, y, 26, { colors: [pal.primary, pal.secondary, "#ffffff"], gravityBias: -1.8, speedMax: 3.8 });
    if (slotEl) {
      setTimeout(() => {
        const cEl = slotEl.querySelector(".card");
        if (cEl) cEl.classList.add("anim-summon-normal");
      }, 20);
    }
  },

  playSpecialSummon(x, y, slotEl, card, pal) {
    VFXAudio.playPortal(220, 740, 0.48, "sawtooth");
    CameraRig.focusOnElement(slotEl, 1.12, 750);
    this.effects.push({ type: "DIMENSION_PORTAL", x, y, maxR: 78, color: pal.primary, life: 1.0, decay: 0.022 });
    this.effects.push({ type: "SHOCKWAVE", x, y, maxR: 95, color: "#ffffff", life: 1.0, decay: 0.03 });
    this.spawnParticles(x, y, 42, { colors: [pal.primary, "#00e5ff", "#ffffff"], speedMin: 2, speedMax: 6 });
    if (slotEl) {
      setTimeout(() => {
        const cEl = slotEl.querySelector(".card");
        if (cEl) cEl.classList.add("anim-summon-special");
      }, 20);
    }
  },

  playFusionSummon(x, y, slotEl, card) {
    VFXAudio.playPortal(160, 820, 0.65, "sawtooth");
    CameraRig.focusOnElement(slotEl, 1.2, 1100);
    this.effects.push({ type: "FUSION_SPIRAL", x, y, maxR: 115, life: 1.0, decay: 0.018 });
    this.effects.push({ type: "SHOCKWAVE", x, y, maxR: 130, color: "#e0aaff", life: 1.0, decay: 0.024 });
    this.spawnParticles(x, y, 58, { colors: ["#9d4edd", "#ff6b35", "#ffd166", "#ffffff"], speedMin: 2, speedMax: 7 });
  },

  playSynchroSummon(x, y, slotEl, card) {
    CameraRig.focusOnElement(slotEl, 1.22, 1150);
    this.effects.push({ type: "SYNCHRO_RINGS", x, y, level: card.level || 7, life: 1.0, decay: 0.016 });
    this.effects.push({ type: "LIGHT_PILLAR", x, y, color: "#ffffff", life: 1.0, decay: 0.02 });
    this.spawnParticles(x, y, 64, { colors: ["#52e8bf", "#00ff88", "#ffffff", "#ffd166"], shape: "spark", speedMin: 2.5, speedMax: 7.5 });
  },

  playXyzSummon(x, y, slotEl, card) {
    VFXAudio.playPortal(90, 480, 0.7, "sawtooth");
    CameraRig.focusOnElement(slotEl, 1.22, 1150);
    this.effects.push({ type: "XYZ_VORTEX", x, y, maxR: 110, color: "#ffd166", life: 1.0, decay: 0.017 });
    this.effects.push({ type: "SHOCKWAVE", x, y, maxR: 135, color: "#9d4edd", life: 1.0, decay: 0.022 });
    this.spawnParticles(x, y, 60, { colors: ["#ffd166", "#9d4edd", "#ff2a5f", "#ffffff"], speedMin: 2, speedMax: 7 });
  },

  playPendulumSummon(x, y, slotEl, card) {
    VFXAudio.playPortal(280, 880, 0.6, "triangle");
    CameraRig.focusOnElement(slotEl, 1.15, 950);
    this.effects.push({ type: "PENDULUM_SWEEP", x, y, life: 1.0, decay: 0.018 });
    this.effects.push({ type: "DIMENSION_PORTAL", x, y, maxR: 75, color: "#17a37d", life: 1.0, decay: 0.024 });
    this.spawnParticles(x, y, 48, { colors: ["#00e5ff", "#ff3366", "#52e8bf", "#ffd166"], speedMin: 2, speedMax: 6.5 });
  },

  playLinkSummon(x, y, slotEl, card) {
    VFXAudio.playPortal(320, 960, 0.55, "square");
    CameraRig.focusOnElement(slotEl, 1.18, 1050);
    this.effects.push({ type: "LINK_CIRCUIT", x, y, maxR: 105, life: 1.0, decay: 0.018 });
    this.spawnParticles(x, y, 52, { colors: ["#00e5ff", "#0077b6", "#ffd166", "#ffffff"], shape: "spark", speedMin: 2, speedMax: 6.5 });
  },

  // =========================================================
  // APRESENTAÇÃO EXCLUSIVA DE MONSTROS LENDÁRIOS (CUT-IN)
  // =========================================================
  playLegendaryEntrance(card, reason, slotEl) {
    const stage = document.getElementById("legendary-cutin-stage");
    if (!stage) return;

    const reasonLabels = {
      FUSION_SUMMON: "INVOCAÇÃO-FUSÃO LENDÁRIA",
      SYNCHRO_SUMMON: "INVOCAÇÃO-SINCRO SUPREMA",
      XYZ_SUMMON: "INVOCAÇÃO-XYZ CÓSMICA",
      LINK_SUMMON: "INVOCAÇÃO-LINK DIGITAL",
      RITUAL_SUMMON: "INVOCAÇÃO-RITUAL ANCESTRAL",
      NORMAL_SUMMON: "MONSTRO LENDÁRIO INVOCADO",
      SPECIAL_SUMMON: "INVOCAÇÃO ESPECIAL LENDÁRIA"
    };

    const artHtml = card.imageCropped
      ? `<img src="${card.imageCropped}" alt="${card.name}">`
      : (typeof CARD_SVGS !== "undefined" ? (CARD_SVGS[card.race] || CARD_SVGS.Normal) : "");

    const stars = card.level > 0 ? "★".repeat(Math.min(card.level, 12)) : "";

    stage.innerHTML = `
      <div class="legendary-cutin-banner">
        <div class="cutin-art-frame">${artHtml}</div>
        <div class="cutin-text-block">
          <div class="cutin-summon-type">${reasonLabels[reason] || "MONSTRO PODEROSO EM CAMPO"}</div>
          <div class="cutin-monster-name">${card.name.toUpperCase()}</div>
          <div class="cutin-stats-line">
            <span style="color:#ffd166;">${stars}</span>
            <span>ATK / ${card.atk}</span>
            <span>DEF / ${card.def}</span>
          </div>
        </div>
      </div>
    `;

    stage.classList.remove("hidden");
    CameraRig.shake(9);

    if (slotEl) {
      setTimeout(() => {
        const cEl = slotEl.querySelector(".card");
        if (cEl) cEl.classList.add("anim-summon-legendary");
      }, 30);
    }

    setTimeout(() => {
      stage.classList.add("hidden");
    }, 1820);
  },

  // =========================================================
  // COMBATE CINEMATOGRÁFICO (CÂMERA, SLOW-MO, RAIOS E EXPLOSÃO 3D)
  // =========================================================
  playBattleCinematic(attackerCard, isPlayerAttacker, atkSlot, defSlot, isDirectAttack) {
    this.init();
    const atkPos = this.getSlotCenter(isPlayerAttacker, atkSlot);
    const targetPos = isDirectAttack
      ? this.getAuxCenter(isPlayerAttacker ? "hud-enemy-box" : "hud-player-box")
      : this.getSlotCenter(!isPlayerAttacker, defSlot);

    const pal = ATTR_PALETTE[attackerCard?.attribute] || ATTR_PALETTE.LUZ;
    const isHeavyHit = (attackerCard?.atk || 0) >= 2400;

    // 1. Câmera aproxima no atacante e dispara animação de avanço no card
    CameraRig.focusOnElement(atkPos.el, isHeavyHit ? 1.22 : 1.13, 850);
    if (atkPos.el) {
      const cEl = atkPos.el.querySelector(".card");
      if (cEl) {
        cEl.classList.remove("anim-attack-strike");
        cEl.offsetHeight;
        cEl.classList.add("anim-attack-strike");
      }
    }

    // 2. Energia acumulada no atacante
    this.spawnParticles(atkPos.x, atkPos.y, 24, { colors: [pal.primary, pal.core], speedMax: 3.5 });

    // 3. Disparo do projétil / feixe elemental + Slow Motion em golpes pesados
    setTimeout(() => {
      if (isHeavyHit) CameraRig.triggerSlowMotion(380);

      this.beams.push({
        x1: atkPos.x,
        y1: atkPos.y,
        x2: targetPos.x,
        y2: targetPos.y,
        color: pal.primary,
        coreColor: pal.core,
        width: isHeavyHit ? 14 : 9,
        life: 1.0
      });

      // 4. Explosão Tridimensional em Camadas + Onda de Choque + Reação de Impacto no Alvo
      VFXAudio.playImpactBoom();
      CameraRig.shake(isHeavyHit ? 12 : 7);

      this.effects.push({ type: "SHOCKWAVE", x: targetPos.x, y: targetPos.y, maxR: isHeavyHit ? 150 : 105, color: pal.primary, life: 1.0, decay: 0.028 });
      this.effects.push({ type: "SHOCKWAVE", x: targetPos.x, y: targetPos.y, maxR: isHeavyHit ? 95 : 65, color: "#ffffff", life: 1.0, decay: 0.036 });
      this.effects.push({ type: "SLASH_CROSS", x: targetPos.x, y: targetPos.y, color: pal.core, life: 1.0, decay: 0.035 });

      this.spawnParticles(targetPos.x, targetPos.y, isHeavyHit ? 55 : 34, {
        colors: [pal.primary, pal.secondary, "#ffd166", "#ffffff"],
        shape: "spark",
        speedMin: 2.5,
        speedMax: isHeavyHit ? 9 : 6.5
      });

      if (!isDirectAttack && targetPos.el) {
        const defCardEl = targetPos.el.querySelector(".card, .card-set-horizontal");
        if (defCardEl) {
          defCardEl.classList.remove("anim-hit-flinch");
          defCardEl.offsetHeight;
          defCardEl.classList.add("anim-hit-flinch");
        }
      }
    }, 240);
  },

  // =========================================================
  // EFEITOS DE MAGIAS, ARMADILHAS, EQUIPAMENTOS E CONTRA-ATAQUES
  // =========================================================
  playSpellTrapCinematic(card, isPlayer) {
    this.init();
    const center = { x: window.innerWidth * 0.56, y: window.innerHeight * 0.48 };
    const isTrap = card.type === "TRAP";
    const pal = isTrap ? ATTR_PALETTE.ARMADILHA : ATTR_PALETTE.MAGIA;

    if (card.subtype === "COUNTER") {
      // Contra-ataque: relâmpago rápido e estilhaço de negação
      CameraRig.shake(10);
      this.effects.push({ type: "LIGHTNING_STRIKE", x: center.x, y: center.y, color: "#ffd166", life: 1.0, decay: 0.03 });
      this.effects.push({ type: "SHOCKWAVE", x: center.x, y: center.y, maxR: 140, color: "#ff2a5f", life: 1.0, decay: 0.025 });
      this.spawnParticles(center.x, center.y, 45, { colors: ["#ffd166", "#ff2a5f", "#ffffff"], shape: "shard", speedMax: 7 });
      return;
    }

    if (isTrap) {
      // Armadilha: selo mágico súbito e correntes energéticas
      this.effects.push({ type: "MAGIC_CIRCLE", x: center.x, y: center.y, radius: 95, color: "#ff3385", life: 1.0, decay: 0.02 });
      this.effects.push({ type: "TRAP_CHAINS", x: center.x, y: center.y, color: "#ff66b5", life: 1.0, decay: 0.022 });
      this.spawnParticles(center.x, center.y, 35, { colors: ["#ff3385", "#9d4edd", "#ffffff"], speedMax: 5 });
    } else {
      // Magia: círculo rúnico esmeralda/ciano e feixes ascendentes
      this.effects.push({ type: "MAGIC_CIRCLE", x: center.x, y: center.y, radius: 95, color: pal.secondary, life: 1.0, decay: 0.02 });
      this.effects.push({ type: "LIGHT_PILLAR", x: center.x, y: center.y, color: pal.primary, life: 1.0, decay: 0.026 });
      this.spawnParticles(center.x, center.y, 35, { colors: [pal.primary, pal.secondary, "#ffd166"], gravityBias: -1.5, speedMax: 4.5 });
    }
  },

  // =========================================================
  // LOOP DE RENDERIZAÇÃO 60 FPS COM CONTROLE ADAPTATIVO (LOD)
  // =========================================================
  startLoop() {
    const step = (now) => {
      const rawDt = now - this.lastFrameTime;
      this.lastFrameTime = now;

      // Monitora FPS para ajustar automaticamente a carga de partículas em hardware modesto
      if (rawDt > 0 && rawDt < 200) {
        const currentFps = 1000 / rawDt;
        this.fpsSamples.push(currentFps);
        if (this.fpsSamples.length > 30) {
          this.fpsSamples.shift();
          const avgFps = this.fpsSamples.reduce((a, b) => a + b, 0) / this.fpsSamples.length;
          if (avgFps < 42) this.lodMultiplier = 0.5;
          else if (avgFps > 54) this.lodMultiplier = 1.0;
        }
      }

      if (this.ctx && this.canvas) {
        this.renderFrame();
      }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  },

  renderFrame() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // 1. Efeitos Geométricos & Shaders Canvas (Círculos Mágicos, Sincro, Xyz, Fusão, Link, Raios)
    for (let i = this.effects.length - 1; i >= 0; i--) {
      const fx = this.effects[i];
      ctx.save();
      ctx.globalAlpha = Math.max(0, fx.life);

      if (fx.type === "MAGIC_CIRCLE") {
        this.drawMagicCircle(ctx, fx.x, fx.y, fx.radius * (1.15 - fx.life * 0.2), fx.color, (1 - fx.life) * Math.PI * 2);
      } else if (fx.type === "SHOCKWAVE") {
        const r = fx.maxR * (1 - fx.life);
        ctx.beginPath();
        ctx.arc(fx.x, fx.y, r, 0, Math.PI * 2);
        ctx.strokeStyle = fx.color;
        ctx.shadowColor = fx.color;
        ctx.shadowBlur = 20;
        ctx.lineWidth = 6 * fx.life;
        ctx.stroke();
      } else if (fx.type === "LIGHT_PILLAR") {
        const w = 54 * fx.life;
        const grad = ctx.createLinearGradient(fx.x, fx.y + 40, fx.x, fx.y - 220);
        grad.addColorStop(0, fx.color);
        grad.addColorStop(1, "transparent");
        ctx.fillStyle = grad;
        ctx.fillRect(fx.x - w / 2, fx.y - 220, w, 260);
      } else if (fx.type === "DIMENSION_PORTAL") {
        const r = fx.maxR * Math.sin((1 - fx.life) * Math.PI);
        const grad = ctx.createRadialGradient(fx.x, fx.y, 4, fx.x, fx.y, Math.max(8, r));
        grad.addColorStop(0, "#ffffff");
        grad.addColorStop(0.5, fx.color);
        grad.addColorStop(1, "transparent");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(fx.x, fx.y, Math.max(8, r), 0, Math.PI * 2);
        ctx.fill();
      } else if (fx.type === "FUSION_SPIRAL") {
        this.drawFusionSpiral(ctx, fx.x, fx.y, fx.maxR, 1 - fx.life);
      } else if (fx.type === "SYNCHRO_RINGS") {
        this.drawSynchroRings(ctx, fx.x, fx.y, 1 - fx.life);
      } else if (fx.type === "XYZ_VORTEX") {
        this.drawXyzBlackHole(ctx, fx.x, fx.y, fx.maxR, 1 - fx.life, fx.color);
      } else if (fx.type === "PENDULUM_SWEEP") {
        this.drawPendulumArcs(ctx, fx.x, fx.y, 1 - fx.life);
      } else if (fx.type === "LINK_CIRCUIT") {
        this.drawLinkCircuit(ctx, fx.x, fx.y, fx.maxR, 1 - fx.life);
      } else if (fx.type === "LIGHTNING_STRIKE") {
        this.drawLightningBolt(ctx, fx.x, fx.y - 240, fx.x, fx.y + 20, fx.color);
      } else if (fx.type === "SLASH_CROSS") {
        const len = 65 * (1.2 - fx.life * 0.4);
        ctx.strokeStyle = fx.color;
        ctx.shadowColor = fx.color;
        ctx.shadowBlur = 18;
        ctx.lineWidth = 5 * fx.life;
        ctx.beginPath();
        ctx.moveTo(fx.x - len, fx.y - len);
        ctx.lineTo(fx.x + len, fx.y + len);
        ctx.moveTo(fx.x + len, fx.y - len);
        ctx.lineTo(fx.x - len, fx.y + len);
        ctx.stroke();
      } else if (fx.type === "TRAP_CHAINS") {
        ctx.strokeStyle = fx.color;
        ctx.lineWidth = 4 * fx.life;
        ctx.setLineDash([12, 8]);
        ctx.beginPath();
        ctx.moveTo(fx.x - 160, fx.y - 90);
        ctx.lineTo(fx.x + 160, fx.y + 90);
        ctx.moveTo(fx.x + 160, fx.y - 90);
        ctx.lineTo(fx.x - 160, fx.y + 90);
        ctx.stroke();
      }

      ctx.restore();
      fx.life -= fx.decay * this.timeScale;
      if (fx.life <= 0) this.effects.splice(i, 1);
    }

    // 2. Feixes de Ataque & Conexões
    for (let i = this.beams.length - 1; i >= 0; i--) {
      const b = this.beams[i];
      ctx.save();
      ctx.globalAlpha = Math.max(0, b.life);
      ctx.strokeStyle = b.color;
      ctx.shadowColor = b.color;
      ctx.shadowBlur = 24;
      ctx.lineWidth = (b.width || 9) * b.life;
      ctx.lineCap = "round";

      ctx.beginPath();
      ctx.moveTo(b.x1, b.y1);
      ctx.lineTo(b.x2, b.y2);
      ctx.stroke();

      ctx.strokeStyle = b.coreColor || "#ffffff";
      ctx.lineWidth = ((b.width || 9) * 0.4) * b.life;
      ctx.stroke();
      ctx.restore();

      b.life -= 0.036 * this.timeScale;
      if (b.life <= 0) this.beams.splice(i, 1);
    }

    // 3. Partículas 3D (Estilhaços, Faíscas, Esferas de Energia)
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * this.timeScale;
      p.y += p.vy * this.timeScale;
      p.vx *= p.drag;
      p.vy *= p.drag;
      p.rotation += p.vRot * this.timeScale;
      p.alpha -= p.decay * this.timeScale;

      if (p.alpha <= 0) {
        this.particles.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 8;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);

      if (p.shape === "shard") {
        ctx.beginPath();
        ctx.moveTo(0, -p.size * 1.6);
        ctx.lineTo(p.size * 1.2, p.size);
        ctx.lineTo(-p.size * 1.2, p.size * 0.7);
        ctx.closePath();
        ctx.fill();
      } else if (p.shape === "spark") {
        ctx.fillRect(-p.size * 1.8, -p.size * 0.35, p.size * 3.6, p.size * 0.7);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  },

  // =========================================================
  // DESENHOS GEOMÉTRICOS DAS INVOCAÇÕES ESPECIAIS
  // =========================================================
  drawMagicCircle(ctx, x, y, r, color, rot) {
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.strokeStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 15;
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, r * 0.78, 0, Math.PI * 2);
    ctx.stroke();

    // Estrela de 6 pontas interna
    ctx.beginPath();
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3;
      const px = Math.cos(a) * r * 0.78;
      const py = Math.sin(a) * r * 0.78;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
  },

  drawFusionSpiral(ctx, x, y, maxR, progress) {
    ctx.translate(x, y);
    ctx.rotate(progress * Math.PI * 4);
    const colors = ["#ff6b35", "#9d4edd", "#ffd166"];
    for (let arm = 0; arm < 3; arm++) {
      ctx.beginPath();
      ctx.strokeStyle = colors[arm];
      ctx.lineWidth = 4 * (1 - progress * 0.5);
      for (let t = 0; t < 24; t++) {
        const angle = (arm * Math.PI * 2) / 3 + t * 0.28;
        const rad = (t / 24) * maxR * (1 - progress * 0.4);
        const px = Math.cos(angle) * rad;
        const py = Math.sin(angle) * rad;
        if (t === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  },

  drawSynchroRings(ctx, x, y, progress) {
    const ringOffsets = [-55, -20, 15];
    ringOffsets.forEach((offY, idx) => {
      const scale = 1 - progress * 0.25;
      ctx.beginPath();
      ctx.ellipse(x, y + offY * (1 - progress * 0.5), 76 * scale, 20 * scale, 0, 0, Math.PI * 2);
      ctx.strokeStyle = idx === 1 ? "#ffd166" : "#52e8bf";
      ctx.shadowColor = "#52e8bf";
      ctx.shadowBlur = 18;
      ctx.lineWidth = 3.5;
      ctx.stroke();
    });
  },

  drawXyzBlackHole(ctx, x, y, maxR, progress, color) {
    const r = maxR * (1 - progress * 0.35);
    const grad = ctx.createRadialGradient(x, y, 6, x, y, Math.max(12, r));
    grad.addColorStop(0, "#020105");
    grad.addColorStop(0.55, "#3c096c");
    grad.addColorStop(0.85, color);
    grad.addColorStop(1, "transparent");

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, Math.max(12, r), 0, Math.PI * 2);
    ctx.fill();

    // Órbitas Overlay
    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x, y, r * 1.15, r * 0.35, progress * 3, 0, Math.PI * 2);
    ctx.stroke();
  },

  drawPendulumArcs(ctx, x, y, progress) {
    ctx.strokeStyle = "#00e5ff";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x - 90, y, 110 * progress + 20, -Math.PI * 0.4, Math.PI * 0.4);
    ctx.stroke();

    ctx.strokeStyle = "#ff3366";
    ctx.beginPath();
    ctx.arc(x + 90, y, 110 * progress + 20, Math.PI * 0.6, Math.PI * 1.4);
    ctx.stroke();
  },

  drawLinkCircuit(ctx, x, y, maxR, progress) {
    ctx.translate(x, y);
    ctx.strokeStyle = "#00e5ff";
    ctx.shadowColor = "#00e5ff";
    ctx.shadowBlur = 16;
    ctx.lineWidth = 3;

    // Octógono Link
    const r = maxR * (0.4 + progress * 0.6);
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();

    // Setas Link nas 8 direções
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (r * 0.7), Math.sin(a) * (r * 0.7));
      ctx.lineTo(Math.cos(a) * (r * 1.25), Math.sin(a) * (r * 1.25));
      ctx.stroke();
    }
  },

  drawLightningBolt(ctx, x1, y1, x2, y2, color) {
    ctx.strokeStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 20;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    const segments = 7;
    for (let i = 1; i < segments; i++) {
      const t = i / segments;
      const nx = x1 + (x2 - x1) * t + (Math.random() - 0.5) * 45;
      const ny = y1 + (y2 - y1) * t;
      ctx.lineTo(nx, ny);
    }
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
};