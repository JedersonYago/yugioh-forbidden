const UI = {
  selectedHandIdx: null,
  pendingMode: null, // 'ATK' ou 'SET'
  requiredTributes: 0,
  selectedTributes: [],
  selectedAttackerSlot: null,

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
    this.resetarSelecoes();
    this.abrirTela("screen-duel");
    this.renderizar(true);
  },

  resetarSelecoes() {
    this.selectedHandIdx = null;
    this.pendingMode = null;
    this.requiredTributes = 0;
    this.selectedTributes = [];
    this.selectedAttackerSlot = null;
  },

  inspecionarCarta(card) {
    const preview = document.getElementById("inspector-card-preview");
    const desc = document.getElementById("inspector-desc");
    preview.innerHTML = `
      <strong style="color:#ffd700; font-size:14px;">${card.name}</strong>
      <small style="color:#00e5ff; margin:4px 0;">[${card.attribute} / ${card.race}] ${card.level > 0 ? "★" + card.level : ""}</small>
      <div style="margin-top:8px; font-weight:bold;">${card.type === "MONSTER" ? `ATK ${card.atk} / DEF ${card.def}` : card.type}</div>
    `;
    desc.innerText = card.desc;
  },

  mudarFase(fase) {
    if (DuelEngine.currentPlayer !== 0 || DuelEngine.duelOver) return;
    DuelEngine.currentPhase = fase;
    this.resetarSelecoes();
    document.getElementById("duel-log").innerText = `Fase alterada para ${fase}.`;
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
        document.getElementById("duel-log").innerText = `${atual.name} está pensando...`;
        DuelAI.executarTurnoIA(atual.id, (logIA) => {
          document.getElementById("duel-log").innerText = logIA;
          this.renderizar();
          setTimeout(avancarTurnosIA, 900);
        });
      } else {
        document.getElementById("duel-log").innerText = "Sua vez! Você comprou 1 carta.";
        this.renderizar();
      }
    };

    avancarTurnosIA();
  },

  renderizar(animarMao = false) {
    const p0 = DuelEngine.players[0]; // Time Jogador (Líder)
    const p1 = DuelEngine.players[1]; // Time Oponente (Líder)
    const activePlayer = DuelEngine.players[DuelEngine.currentPlayer];

    document.getElementById("player-name").innerText = DuelEngine.isTagDuel ? "Time Você & Leo" : p0.name;
    document.getElementById("enemy-name").innerText = DuelEngine.isTagDuel ? "Time Kaito & Sombrio" : p1.name;
    document.getElementById("player-lp").innerText = p0.lp;
    document.getElementById("enemy-lp").innerText = p1.lp;
    document.getElementById("turn-indicator").innerText = `TURNO ${DuelEngine.turnCount} - ${activePlayer.name.toUpperCase()}`;

    document.getElementById("player-deck-count").innerText = p0.mainDeck.length;
    document.getElementById("enemy-deck-count").innerText = p1.mainDeck.length;
    document.getElementById("player-gy").innerText = `💀 ${p0.graveyard.length}`;
    document.getElementById("enemy-gy").innerText = `💀 ${p1.graveyard.length}`;
    document.getElementById("extra-count").innerText = p0.extraDeck.length;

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
      if (animarMao) cardEl.classList.add("anim-draw");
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
          slot.innerHTML = `<div class="card-set"></div>`;
          if (isPlayer) slot.onmouseenter = () => this.inspecionarCarta(m.card);
        } else {
          const cardEl = this.criarElementoCarta(m.card, isPlayer && this.selectedAttackerSlot === idx);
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
        slot.innerHTML = `<div class="card-back" style="transform:scale(0.95)"></div>`;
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
      prompt.innerText = "Aguardando jogada do oponente...";
      return;
    }

    if (DuelEngine.currentPhase === "BP") {
      prompt.innerText = this.selectedAttackerSlot !== null
        ? "Clique em um monstro inimigo (ou espaço vazio) para atacar!"
        : "Clique em um monstro seu em Modo de Ataque.";
      return;
    }

    if (this.selectedHandIdx === null) {
      prompt.innerText = "Selecione uma carta na mão ou clique em BP para batalhar.";
      return;
    }

    const c = DuelEngine.players[0].hand[this.selectedHandIdx];
    if (c.type === "MONSTER") {
      const req = getTributosNecessarios(c);
      prompt.innerText = `${c.name} (★${c.level} - ${req} Tributo(s))`;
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
      document.getElementById("duel-log").innerText = "Você já fez sua Invocação Normal neste turno!";
      return;
    }
    if (monstersCount < req) {
      document.getElementById("duel-log").innerText = `Você precisa de ${req} monstro(s) no campo para tributar!`;
      return;
    }
    this.pendingMode = modo;
    this.requiredTributes = req;
    this.selectedTributes = [];
    document.getElementById("duel-log").innerText = req > 0
      ? `Selecione ${req} monstro(s) no seu campo para sacrificar.`
      : "Clique em um espaço vazio do seu campo.";
    this.renderizar();
  },

  clicarSlotJogador(slotIdx) {
    if (DuelEngine.currentPlayer !== 0) return;

    if (DuelEngine.currentPhase === "BP") {
      const m = DuelEngine.players[0].monsterZones[slotIdx];
      if (m && m.position === "ATK" && !m.attacked) {
        this.selectedAttackerSlot = slotIdx;
        // Se o inimigo não tem monstros, ataca direto imediatamente
        if (!DuelEngine.players[1].monsterZones.some(em => em !== null)) {
          const res = DuelEngine.declareAttack(0, slotIdx, 0);
          document.getElementById("duel-log").innerText = res.msg;
          this.selectedAttackerSlot = null;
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
        document.getElementById("duel-log").innerText = `Tributo ${this.selectedTributes.length}/${this.requiredTributes} marcado. Agora clique onde invocar.`;
        this.renderizar();
      }
      return;
    }

    // Permite invocar no slot vazio ou no próprio slot que acabou de ser tributado
    if (zones[slotIdx] !== null && !this.selectedTributes.includes(slotIdx)) return;

    const res = DuelEngine.normalSummon(0, this.selectedHandIdx, slotIdx, this.pendingMode, this.selectedTributes);
    document.getElementById("duel-log").innerText = res.msg;
    this.resetarSelecoes();
    this.renderizar();
  },

  clicarSlotOponente(slotIdx) {
    if (DuelEngine.currentPhase === "BP" && this.selectedAttackerSlot !== null) {
      const res = DuelEngine.declareAttack(0, this.selectedAttackerSlot, slotIdx);
      document.getElementById("duel-log").innerText = res.msg;
      this.selectedAttackerSlot = null;
      this.renderizar();
    }
  },

  usarMagiaArmadilha() {
    const res = DuelEngine.activateSpellOrSetTrap(0, this.selectedHandIdx);
    document.getElementById("duel-log").innerText = res.msg;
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
      cardEl.style.opacity = canSummon ? "1" : "0.5";
      cardEl.onclick = () => {
        const res = DuelEngine.synchroSummon(0, idx);
        document.getElementById("duel-log").innerText = res.msg;
        this.fecharExtraDeck();
        this.renderizar();
      };
      list.appendChild(cardEl);
    });

    modal.classList.remove("hidden");
  },

  fecharExtraDeck() {
    document.getElementById("extra-modal").classList.add("hidden");
  }
};

window.onload = () => UI.init();