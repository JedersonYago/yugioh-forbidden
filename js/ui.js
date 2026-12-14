const UI = {
  selectedHandIdx: null,
  pendingMode: null, // 'ATK' ou 'SET'
  requiredTributes: 0,
  selectedTributes: [],
  selectedAttackerSlot: null,
  lastSummonedSlot: -1,
  displayedPlayerLP: 8000,
  displayedEnemyLP: 8000,
  historyLogs: [],

  init() {
    const status = document.getElementById("save-status");
    const btnCont = document.getElementById("btn-continue");
    if (GameState.hasSave()) {
      status.innerText = "Save encontrado! Pronto para continuar.";
      btnCont.disabled = false;
    } else {
      status.innerText = "Nenhum save encontrado. Inicie um Novo Jogo.";
      btnCont.disabled = true;
    }
    this.iniciarParticulasArena();
  },

  abrirTela(screenId) {
    document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
    document.getElementById(screenId).classList.add("active");
  },

  iniciarNovoJogo() {
    GameState.save();
    this.atualizarHudAcademia();
    this.abrirTela("screen-academy");
  },

  continuarJogo() {
    if (GameState.load()) {
      this.atualizarHudAcademia();
      this.abrirTela("screen-academy");
    }
  },

  atualizarHudAcademia() {
    const p = GameState.profile;
    document.getElementById("hud-player-name").innerText = p.name;
    document.getElementById("hud-level").innerText = p.level;
    document.getElementById("hud-money").innerText = p.money;
    document.getElementById("hud-day").innerText = p.day;
    document.getElementById("hud-time").innerText = p.timeOfDay;
  },

  iniciarDueloRapido(tagMode) {
    const deck = GameState.profile.decks.principal;
    const participantes = tagMode
      ? [
          { name: "Você", main: deck.main, extra: deck.extra, isHuman: true },
          { name: "Rival Kaito", main: deck.main, extra: deck.extra, isHuman: false },
          { name: "Parceiro Leo", main: deck.main, extra: deck.extra, isHuman: false },
          { name: "Duelista Sombrio", main: deck.main, extra: deck.extra, isHuman: false }
        ]
      : [
          { name: "Você", main: deck.main, extra: deck.extra, isHuman: true },
          { name: "Rival Kaito", main: deck.main, extra: deck.extra, isHuman: false }
        ];

    DuelEngine.startDuel(participantes, 8000, tagMode);
    this.displayedPlayerLP = 8000;
    this.displayedEnemyLP = 8000;
    this.historyLogs = [];
    this.resetarSelecoes();
    this.abrirTela("screen-duel");
    this.registrarLog(tagMode ? "Tag Duel 2v2 iniciado!" : "Duelo 1v1 iniciado!");
    this.renderizar(true);
  },

  resetarSelecoes() {
    this.selectedHandIdx = null;
    this.pendingMode = null;
    this.requiredTributes = 0;
    this.selectedTributes = [];
    this.selectedAttackerSlot = null;
  },

  registrarLog(mensagem) {
    document.getElementById("duel-log").innerText = mensagem;
    this.historyLogs.unshift(mensagem);
    if (this.historyLogs.length > 15) this.historyLogs.pop();

    const histEl = document.getElementById("battle-history");
    if (histEl) {
      histEl.innerHTML = this.historyLogs
        .map(item => `<div class="history-entry">${item}</div>`)
        .join("");
    }
  },

  dispararCinematica(texto) {
    const layer = document.getElementById("cinematic-layer");
    const label = document.getElementById("cinematic-text");
    if (!layer || !label) return;

    label.innerText = texto;
    layer.classList.remove("hidden");
    // Reinicia animação CSS
    layer.style.animation = "none";
    layer.offsetHeight;
    layer.style.animation = "";

    setTimeout(() => {
      layer.classList.add("hidden");
    }, 1150);
  },

  sacudirArena() {
    const viewport = document.getElementById("arena-viewport");
    if (!viewport) return;
    viewport.classList.remove("arena-shake");
    viewport.offsetHeight;
    viewport.classList.add("arena-shake");
  },

  animarLP(elementId, barId, valorAtual, valorAlvo, isPlayer) {
    const el = document.getElementById(elementId);
    const bar = document.getElementById(barId);
    if (!el || !bar) return;

    const pct = Math.max(0, Math.min(100, (valorAlvo / 8000) * 100));
    bar.style.width = pct + "%";

    if (valorAtual === valorAlvo) {
      el.innerText = valorAlvo;
      return;
    }

    el.classList.remove("lp-hit-flash");
    el.offsetHeight;
    el.classList.add("lp-hit-flash");

    const diff = valorAlvo - valorAtual;
    const steps = 18;
    let step = 0;

    const timer = setInterval(() => {
      step++;
      const current = Math.round(valorAtual + (diff * (step / steps)));
      el.innerText = current;
      if (step >= steps) {
        clearInterval(timer);
        el.innerText = valorAlvo;
        if (isPlayer) this.displayedPlayerLP = valorAlvo;
        else this.displayedEnemyLP = valorAlvo;
      }
    }, 22);
  },

  inspecionarCarta(card) {
    const preview = document.getElementById("inspector-card-preview");
    const meta = document.getElementById("inspector-meta");
    const desc = document.getElementById("inspector-desc");

    let cls = "big-card-preview";
    if (card.type === "SPELL") cls += " spell";
    else if (card.type === "TRAP") cls += " trap";
    else if (card.subtype === "SYNCHRO") cls += " synchro";
    else if (card.subtype === "EFFECT") cls += " effect";

    const stars = card.level > 0 ? "★".repeat(Math.min(card.level, 12)) : "";

    preview.innerHTML = `
      <div class="${cls}">
        <div class="big-card-top">
          <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap; max-width:105px;">${card.name}</span>
          <span style="color:#00f0ff;">${card.attribute}</span>
        </div>
        <div class="big-card-stars">${stars}</div>
        <div class="big-card-art">
          <span>${card.race}</span>
          <small style="color:#ffd166; margin-top:4px;">${card.subtype}</small>
        </div>
        <div class="big-card-footer">
          ${card.type === "MONSTER" ? `ATK/${card.atk}  DEF/${card.def}` : card.type}
        </div>
      </div>
    `;

    meta.innerHTML = `
      <span class="tag-badge">${card.attribute}</span>
      <span class="tag-badge">${card.race}</span>
      ${card.archetype ? `<span class="tag-badge">${card.archetype}</span>` : ""}
    `;

    desc.innerText = card.desc;
  },

  mudarFase(fase) {
    if (DuelEngine.currentPlayer !== 0 || DuelEngine.duelOver) return;
    DuelEngine.currentPhase = fase;
    this.resetarSelecoes();
    this.registrarLog(`Fase alterada para ${fase}.`);
    this.renderizar();
  },

  encerrarTurno() {
    if (DuelEngine.currentPlayer !== 0 || DuelEngine.duelOver) return;
    this.resetarSelecoes();

    const avancarTurnosIA = () => {
      DuelEngine.nextTurn();
      this.renderizar();
      const atual = DuelEngine.players[DuelEngine.currentPlayer];
      if (!atual.isHuman && !DuelEngine.duelOver) {
        this.registrarLog(`${atual.name} está analisando o campo...`);
        DuelAI.executarTurnoIA(atual.id, (logIA) => {
          this.registrarLog(logIA);
          if (logIA.includes("-")) this.sacudirArena();
          this.renderizar();
          setTimeout(avancarTurnosIA, 950);
        });
      } else {
        this.registrarLog("Sua vez! Você comprou 1 card.");
        this.renderizar();
      }
    };

    avancarTurnosIA();
  },

  renderizar(animarMao = false) {
    const p0 = DuelEngine.players[0];
    const p1 = DuelEngine.players[1];
    const activePlayer = DuelEngine.players[DuelEngine.currentPlayer];

    document.getElementById("player-name").innerText = DuelEngine.isTagDuel ? "Time Você & Leo" : p0.name;
    document.getElementById("enemy-name").innerText = DuelEngine.isTagDuel ? "Time Kaito & Sombrio" : p1.name;

    this.animarLP("player-lp", "player-lp-bar", this.displayedPlayerLP, p0.lp, true);
    this.animarLP("enemy-lp", "enemy-lp-bar", this.displayedEnemyLP, p1.lp, false);

    document.getElementById("turn-indicator").innerText = `TURNO ${DuelEngine.turnCount} • ${activePlayer.name.toUpperCase()}`;

    document.getElementById("player-deck-count").innerText = p0.mainDeck.length;
    document.getElementById("enemy-deck-count").innerText = p1.mainDeck.length;
    document.getElementById("player-gy").querySelector(".zone-count").innerText = p0.graveyard.length;
    document.getElementById("enemy-gy").querySelector(".zone-count").innerText = p1.graveyard.length;
    document.getElementById("extra-count").innerText = p0.extraDeck.length;
    document.getElementById("board-extra-count").innerText = p0.extraDeck.length;
    document.getElementById("enemy-extra-count").innerText = p1.extraDeck.length;

    ["DP", "SP", "M1", "BP", "M2", "EP"].forEach(f => {
      document.getElementById(`phase-${f}`).classList.toggle("active", DuelEngine.currentPhase === f);
    });

    // Mão oponente
    const enemyHand = document.getElementById("enemy-hand");
    enemyHand.innerHTML = "";
    for (let i = 0; i < p1.hand.length; i++) enemyHand.innerHTML += `<div class="card-back"></div>`;

    // Zonas Oponente
    this.renderizarZonasST("enemy-st-row", p1.stZones, false);
    this.renderizarZonasMonstros("enemy-monster-row", p1.monsterZones, false);

    // Zonas Jogador
    this.renderizarZonasMonstros("player-monster-row", p0.monsterZones, true);
    this.renderizarZonasST("player-st-row", p0.stZones, true);

    // Mão Jogador
    const handDiv = document.getElementById("player-hand");
    handDiv.innerHTML = "";
    p0.hand.forEach((c, idx) => {
      const cardEl = this.criarElementoCarta(c, this.selectedHandIdx === idx);
      if (animarMao) {
        cardEl.classList.add("anim-draw");
        cardEl.style.animationDelay = `${idx * 0.08}s`;
      }
      cardEl.onmouseenter = () => this.inspecionarCarta(c);
      cardEl.onclick = () => {
        if (DuelEngine.currentPlayer !== 0) return;
        this.resetarSelecoes();
        this.selectedHandIdx = idx;
        this.inspecionarCarta(c);
        this.renderizar();
      };
      handDiv.appendChild(cardEl);
    });

    this.atualizarBarraAcoes();
    this.lastSummonedSlot = -1;
  },

  criarElementoCarta(c, isSelected = false) {
    const div = document.createElement("div");
    let cls = "card";
    if (c.type === "SPELL") cls += " spell";
    else if (c.type === "TRAP") cls += " trap";
    else if (c.subtype === "SYNCHRO") cls += " synchro";
    else if (c.subtype === "EFFECT") cls += " effect";
    if (isSelected) cls += " selected";

    div.className = cls;
    div.innerHTML = `
      <div class="card-header">
        <span class="card-title">${c.name}</span>
        <span class="card-level">${c.level > 0 ? "★" + c.level : c.attribute[0]}</span>
      </div>
      <div class="card-art">${c.subtype}</div>
      <div class="card-stats">${c.type === "MONSTER" ? `A:${c.atk} D:${c.def}` : c.type}</div>
    `;
    return div;
  },

  renderizarZonasMonstros(elId, zones, isPlayer) {
    const row = document.getElementById(elId);
    row.innerHTML = "";
    zones.forEach((m, idx) => {
      const slot = document.createElement("div");
      slot.className = "slot";

      if (isPlayer) {
        if (this.pendingMode && this.selectedTributes.length < this.requiredTributes && m) {
          slot.classList.add("tribute-target");
        } else if (this.pendingMode && this.selectedTributes.length === this.requiredTributes && !m) {
          slot.classList.add("clickable");
        } else if (DuelEngine.currentPhase === "BP" && m && m.position === "ATK" && !m.attacked) {
          slot.classList.add("clickable");
        }
      } else if (!isPlayer && this.selectedAttackerSlot !== null) {
        slot.classList.add("attack-target");
      }

      if (m) {
        if (m.faceDown) {
          const setDiv = document.createElement("div");
          setDiv.className = "card-set";
          if (isPlayer && idx === this.lastSummonedSlot) setDiv.classList.add("anim-summon");
          slot.appendChild(setDiv);
          if (isPlayer) slot.onmouseenter = () => this.inspecionarCarta(m.card);
        } else {
          const cardEl = this.criarElementoCarta(m.card, isPlayer && this.selectedAttackerSlot === idx);
          if (isPlayer && idx === this.lastSummonedSlot) cardEl.classList.add("anim-summon");
          if (m.position === "DEF") cardEl.style.transform = "rotate(90deg) scale(0.85)";
          cardEl.onmouseenter = () => this.inspecionarCarta(m.card);
          slot.appendChild(cardEl);
        }
      }

      slot.onclick = () => isPlayer ? this.clicarSlotJogador(idx) : this.clicarSlotOponente(idx);
      row.appendChild(slot);
    });
  },

  renderizarZonasST(elId, zones, isPlayer) {
    const row = document.getElementById(elId);
    row.innerHTML = "";
    zones.forEach(st => {
      const slot = document.createElement("div");
      slot.className = "slot";
      if (st) {
        slot.innerHTML = `<div class="card-back" style="width:62px; height:84px; border-color:#00f0ff;"></div>`;
        if (isPlayer) slot.onmouseenter = () => this.inspecionarCarta(st.card);
      }
      row.appendChild(slot);
    });
  },

  atualizarBarraAcoes() {
    const prompt = document.getElementById("action-prompt");
    const btns = document.getElementById("action-buttons");
    btns.innerHTML = "";

    if (DuelEngine.currentPlayer !== 0) {
      prompt.innerText = "Aguardando resolução do turno do oponente...";
      return;
    }

    if (DuelEngine.currentPhase === "BP") {
      prompt.innerText = this.selectedAttackerSlot !== null
        ? "Selecione um alvo no campo adversário para atacar!"
        : "Selecione um monstro em Modo de Ataque para declarar batalha.";
      return;
    }

    if (this.selectedHandIdx === null) {
      prompt.innerText = "Selecione um card da mão ou avance para a Battle Phase (BP).";
      return;
    }

    const c = DuelEngine.players[0].hand[this.selectedHandIdx];
    if (c.type === "MONSTER") {
      const req = getTributosNecessarios(c);
      prompt.innerText = `${c.name} (Nível ${c.level} • ${req} Tributo(s))`;
      btns.innerHTML = `
        <button onclick="UI.prepararInvocacao('ATK', ${req})">Invocar (ATK)</button>
        <button class="btn-set" onclick="UI.prepararInvocacao('SET', ${req})">Baixar (DEF)</button>
      `;
    } else {
      prompt.innerText = `${c.name} (${c.type})`;
      btns.innerHTML = `<button onclick="UI.usarMagiaArmadilha()">${c.type === "SPELL" ? "Ativar Magia" : "Baixar Armadilha"}</button>`;
    }
  },

  prepararInvocacao(modo, req) {
    const monstersCount = DuelEngine.players[0].monsterZones.filter(m => m !== null).length;
    if (DuelEngine.players[0].normalSummonUsed) {
      this.registrarLog("Você já realizou sua Invocação Normal neste turno!");
      return;
    }
    if (monstersCount < req) {
      this.registrarLog(`Requer ${req} monstro(s) no campo para oferecer como Tributo!`);
      return;
    }
    this.pendingMode = modo;
    this.requiredTributes = req;
    this.selectedTributes = [];
    this.registrarLog(req > 0
      ? `Selecione ${req} monstro(s) no seu campo para sacrificar.`
      : "Escolha uma zona iluminada no seu campo para invocar.");
    this.renderizar();
  },

  clicarSlotJogador(slotIdx) {
    if (DuelEngine.currentPlayer !== 0) return;

    if (DuelEngine.currentPhase === "BP") {
      const m = DuelEngine.players[0].monsterZones[slotIdx];
      if (m && m.position === "ATK" && !m.attacked) {
        this.selectedAttackerSlot = slotIdx;
        if (!DuelEngine.players[1].monsterZones.some(em => em !== null)) {
          const cardEl = document.getElementById("player-monster-row").children[slotIdx].querySelector(".card");
          if (cardEl) cardEl.classList.add("anim-attack");
          setTimeout(() => {
            const res = DuelEngine.declareAttack(0, slotIdx, 0);
            this.registrarLog(res.msg);
            this.sacudirArena();
            this.selectedAttackerSlot = null;
            this.renderizar();
          }, 300);
          return;
        }
        this.renderizar();
      }
      return;
    }

    if (!this.pendingMode) return;
    const zones = DuelEngine.players[0].monsterZones;

    if (this.selectedTributes.length < this.requiredTributes) {
      if (zones[slotIdx] && !this.selectedTributes.includes(slotIdx)) {
        this.selectedTributes.push(slotIdx);
        this.registrarLog(`Tributo ${this.selectedTributes.length}/${this.requiredTributes} selecionado.`);
        this.renderizar();
      }
      return;
    }

    if (zones[slotIdx] !== null && !this.selectedTributes.includes(slotIdx)) return;

    const cardInvocada = DuelEngine.players[0].hand[this.selectedHandIdx];
    const eraTributo = this.requiredTributes > 0;
    const res = DuelEngine.normalSummon(0, this.selectedHandIdx, slotIdx, this.pendingMode, this.selectedTributes);

    if (res.ok) {
      this.lastSummonedSlot = slotIdx;
      if (eraTributo) {
        this.dispararCinematica(`INVOCAÇÃO POR TRIBUTO: ${cardInvocada.name.toUpperCase()}!`);
      }
    }

    this.registrarLog(res.msg);
    this.resetarSelecoes();
    this.renderizar();
  },

  clicarSlotOponente(slotIdx) {
    if (DuelEngine.currentPhase === "BP" && this.selectedAttackerSlot !== null) {
      const atkSlot = this.selectedAttackerSlot;
      const cardEl = document.getElementById("player-monster-row").children[atkSlot].querySelector(".card");
      if (cardEl) cardEl.classList.add("anim-attack");

      setTimeout(() => {
        const res = DuelEngine.declareAttack(0, atkSlot, slotIdx);
        this.registrarLog(res.msg);
        if (res.msg.includes("CORRENTE")) {
          this.dispararCinematica("ARMADILHA ATIVADA!");
        }
        this.sacudirArena();
        this.selectedAttackerSlot = null;
        this.renderizar();
      }, 300);
    }
  },

  usarMagiaArmadilha() {
    const card = DuelEngine.players[0].hand[this.selectedHandIdx];
    const res = DuelEngine.activateSpellOrSetTrap(0, this.selectedHandIdx);
    if (res.ok && card.type === "SPELL") {
      this.dispararCinematica(`MAGIA ATIVADA: ${card.name.toUpperCase()}`);
    }
    this.registrarLog(res.msg);
    this.resetarSelecoes();
    this.renderizar();
  },

  abrirExtraDeck() {
    const modal = document.getElementById("extra-modal");
    const list = document.getElementById("extra-deck-list");
    list.innerHTML = "";

    DuelEngine.players[0].extraDeck.forEach((c, idx) => {
      const cardEl = this.criarElementoCarta(c);
      const canSummon = DuelEngine.canSynchroSummon(0, idx) !== null;
      cardEl.style.opacity = canSummon ? "1" : "0.45";
      cardEl.onmouseenter = () => this.inspecionarCarta(c);
      cardEl.onclick = () => {
        const res = DuelEngine.synchroSummon(0, idx);
        if (res.ok) {
          this.lastSummonedSlot = res.slot;
          this.dispararCinematica(`INVOCAÇÃO-SINCRO: ${c.name.toUpperCase()}!`);
        }
        this.registrarLog(res.msg);
        this.fecharExtraDeck();
        this.renderizar();
      };
      list.appendChild(cardEl);
    });

    modal.classList.remove("hidden");
  },

  fecharExtraDeck() {
    document.getElementById("extra-modal").classList.add("hidden");
  },

  // Partículas Holográficas Ambientais
  iniciarParticulasArena() {
    const canvas = document.getElementById("arena-particles");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const particles = Array.from({ length: 42 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 2 + 0.6,
      vx: (Math.random() - 0.5) * 0.35,
      vy: -Math.random() * 0.45 - 0.15,
      color: Math.random() > 0.45 ? "rgba(0, 240, 255, 0.45)" : "rgba(180, 70, 255, 0.4)"
    }));

    const loop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < 0) p.y = canvas.height;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
      }
      requestAnimationFrame(loop);
    };
    loop();
  }
};

window.onload = () => UI.init();