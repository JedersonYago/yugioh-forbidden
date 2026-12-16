const CARD_SVGS = {
  Guerreiro: `<svg class="card-svg" viewBox="0 0 64 64" fill="none" stroke="#ff9e66" stroke-width="3"><path d="M48 8L16 40M12 36l16 16M16 48l-8 8M42 8h14v14"/></svg>`,
  Dragão: `<svg class="card-svg" viewBox="0 0 64 64" fill="none" stroke="#ffd166" stroke-width="3"><path d="M14 46C14 26 28 14 48 12c-4 10-2 18 4 24-12 2-20 8-22 18-6-4-12-6-16-8z"/><circle cx="38" cy="22" r="2.5" fill="#fff"/></svg>`,
  Rocha: `<svg class="card-svg" viewBox="0 0 64 64" fill="none" stroke="#a3b18a" stroke-width="3"><polygon points="32,8 54,22 48,52 16,52 10,22"/><polyline points="16,52 32,32 48,52"/></svg>`,
  Máquina: `<svg class="card-svg" viewBox="0 0 64 64" fill="none" stroke="#00f0ff" stroke-width="3"><circle cx="32" cy="32" r="14"/><circle cx="32" cy="32" r="5"/><path d="M32 6v8M32 50v8M6 32h8M50 32h8M14 14l6 6M44 44l6 6M50 14l-6 6M14 50l6-6"/></svg>`,
  Normal: `<svg class="card-svg" viewBox="0 0 64 64" fill="none" stroke="#52e8bf" stroke-width="3"><polygon points="32,8 56,32 32,56 8,32"/><circle cx="32" cy="32" r="8"/></svg>`
};

const FIELD_THEME_BY_ID = {
  FIELD_MOUNTAIN: "field-theme-mountain",
  FIELD_UMI: "field-theme-umi",
  FIELD_YAMI: "field-theme-yami"
};

const ACE_SHOWCASE_IDS = ["MON_003", "MON_006", "EXTRA_002", "EXTRA_XYZ_001"];

const UI = {
  selectedHandIdx: null,
  pendingMode: null,
  requiredTributes: 0,
  selectedTributes: [],
  selectedAttackerSlot: null,
  displayedPlayerLP: 8000,
  displayedEnemyLP: 8000,
  historyLogs: [],
  activeBeams: [],
  aceCardIndex: 0,
  _chainCallback: null,

  async init() {
    const status = document.getElementById("save-status");
    const btnCont = document.getElementById("btn-continue");
    status.innerText = "A carregar catálogo oficial (+13.000 cards)...";

    if (GameState.hasSave()) {
      GameState.load();
      status.innerText = "Save encontrado! Pronto para continuar.";
      btnCont.disabled = false;
    } else {
      GameState.ensureTrunkInitialized();
      GameState.ensureCampaignInitialized();
      status.innerText = "Nenhum save encontrado. Inicie um Novo Jogo.";
      btnCont.disabled = true;
    }

    this.atualizarMenuPrincipal();
    await carregarImagensOficiais();
    status.innerText = `Catálogo pronto: ${Object.keys(CARDS_DB).length} cards oficiais!`;
    this.atualizarMenuPrincipal();

    this.vincularCliquesZonasAuxiliares();
    this.iniciarMotorVisualCanvas();
  },

  atualizarMenuPrincipal() {
    const p = GameState.profile;
    const nameEl = document.getElementById("menu-player-name");
    const lvEl = document.getElementById("menu-level-display");
    const dpEl = document.getElementById("menu-dp-display");
    const stageEl = document.getElementById("menu-ace-stage");

    if (nameEl) nameEl.innerText = p.name;
    if (lvEl) lvEl.innerText = p.level;
    if (dpEl) dpEl.innerText = `${p.money} DP`;

    if (stageEl && typeof CARDS_DB !== "undefined") {
      const cardId = ACE_SHOWCASE_IDS[this.aceCardIndex % ACE_SHOWCASE_IDS.length];
      const card = CARDS_DB[cardId];
      if (card) {
        let cls = "ace-showcase-card";
        if (card.subtype === "SYNCHRO") cls += " synchro";
        else if (card.subtype === "XYZ") cls += " xyz";

        const stars = card.level > 0 ? "★".repeat(Math.min(card.level, 12)) : "";
        const artHtml = card.imageCropped
          ? `<img src="${card.imageCropped}" alt="${card.name}" class="card-art-img">`
          : (CARD_SVGS[card.race] || CARD_SVGS.Normal);

        stageEl.innerHTML = `
          <div class="${cls}">
            <div class="big-card-top">
              <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap; max-width:105px;">${card.name}</span>
              <span style="color:#00e5ff;">${card.attribute}</span>
            </div>
            <div class="big-card-stars">${stars}</div>
            <div class="big-card-art">${artHtml}</div>
            <div class="big-card-footer">ATK/${card.atk}  DEF/${card.def}</div>
          </div>
        `;
      }
    }
  },

  ciclarCartaDestaque() {
    SoundFX.playDraw();
    this.aceCardIndex = (this.aceCardIndex + 1) % ACE_SHOWCASE_IDS.length;
    this.atualizarMenuPrincipal();
  },

  // =========================================================
  // HUD DE CORRENTE (CHAIN LINKS) E JANELA DE RESPOSTA INTERATIVA
  // =========================================================
  atualizarVisualCorrente(chainStack) {
    const hud = document.getElementById("chain-stack-hud");
    const list = document.getElementById("chain-links-visual");
    if (!hud || !list) return;

    if (!chainStack || chainStack.length === 0) {
      hud.classList.add("hidden");
      list.innerHTML = "";
      return;
    }

    hud.classList.remove("hidden");
    list.innerHTML = chainStack.map(link => `
      <div class="chain-link-pill ${link.playerId !== 0 ? "enemy-link" : ""}">
        <span class="chain-link-num">ELO ${link.linkNumber}</span>
        <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${link.card.name}</span>
      </div>
    `).join("");
  },

  perguntarRespostaCorrente(chainStack, validResponses, onDecision) {
    const modal = document.getElementById("chain-response-modal");
    const strip = document.getElementById("chain-current-links");
    const listEl = document.getElementById("chain-response-cards");
    if (!modal || !listEl) return onDecision(null);

    this._chainCallback = onDecision;

    strip.innerHTML = chainStack.length > 0
      ? chainStack.map(l => `<span class="chain-chip-item">Elo ${l.linkNumber}: ${l.card.name} (Vel.${l.speed})</span>`).join(" ➔ ")
      : `<span class="chain-chip-item">Evento Declarado • Você tem prioridade de resposta!</span>`;

    listEl.innerHTML = "";
    validResponses.forEach(resp => {
      const cardEl = this.criarElementoCarta(resp.card, false);
      cardEl.onmouseenter = () => this.inspecionarCarta(resp.card);
      cardEl.onclick = () => this.responderCorrente(resp);
      listEl.appendChild(cardEl);
    });

    modal.classList.remove("hidden");
  },

  responderCorrente(selectedResp) {
    const modal = document.getElementById("chain-response-modal");
    if (modal) modal.classList.add("hidden");
    const cb = this._chainCallback;
    this._chainCallback = null;
    if (cb) cb(selectedResp);
  },

  vincularCliquesZonasAuxiliares() {
    const pGY = document.getElementById("player-gy");
    const eGY = document.getElementById("enemy-gy");
    const pDeck = document.getElementById("player-deck-box");

    if (pGY) pGY.onclick = () => this.abrirVisualizadorZona("SEU CEMITÉRIO (GY)", DuelEngine.players[0].graveyard);
    if (eGY) eGY.onclick = () => this.abrirVisualizadorZona("CEMITÉRIO DO ADVERSÁRIO (GY)", DuelEngine.players[1].graveyard);
    if (pDeck) pDeck.onclick = () => this.abrirVisualizadorZona("SEU DECK PRINCIPAL", DuelEngine.players[0].mainDeck);
  },

  sincronizarCenarioDeCampo() {
    const screen = document.getElementById("screen-duel");
    const badge = document.getElementById("active-field-badge");
    if (!screen) return;

    const activeField = DuelEngine.players[0]?.fieldZone || DuelEngine.players[1]?.fieldZone;
    screen.classList.remove("field-theme-default", "field-theme-umi", "field-theme-mountain", "field-theme-yami");

    if (activeField) {
      const themeClass = activeField.fieldTheme || FIELD_THEME_BY_ID[activeField.id] || "field-theme-mountain";
      screen.classList.add(themeClass);
      if (badge) badge.innerText = `CAMPO: ${activeField.name.toUpperCase()}`;
    } else {
      screen.classList.add("field-theme-default");
      if (badge) badge.innerText = "CAMPO: PADRÃO";
    }
  },

  abrirVisualizadorZona(titulo, listaCartas, onSelectCallback = null) {
    const modal = document.getElementById("zone-viewer-modal");
    const titleEl = document.getElementById("zone-viewer-title");
    const subEl = document.getElementById("zone-viewer-subtitle");
    const listEl = document.getElementById("zone-viewer-list");
    const closeBtn = document.getElementById("zone-viewer-close-btn");

    titleEl.innerText = `${titulo} (${listaCartas.length})`;
    subEl.innerText = onSelectCallback
      ? "Selecione um card para resolver o efeito!"
      : "Clique em um card para visualizar detalhes";

    listEl.innerHTML = "";
    if (listaCartas.length === 0) {
      listEl.innerHTML = `<p style="color:#8ba3c7; padding:20px;">Nenhum card nesta zona no momento.</p>`;
    } else {
      listaCartas.forEach(c => {
        c.sincronizarImagem();
        const cardEl = this.criarElementoCarta(c, false);
        cardEl.onmouseenter = () => this.inspecionarCarta(c);
        cardEl.onclick = () => {
          this.inspecionarCarta(c);
          if (onSelectCallback) {
            this.fecharVisualizadorZona();
            onSelectCallback(c);
          }
        };
        listEl.appendChild(cardEl);
      });
    }

    closeBtn.style.display = onSelectCallback ? "none" : "inline-block";
    modal.classList.remove("hidden");
  },

  fecharVisualizadorZona() {
    document.getElementById("zone-viewer-modal").classList.add("hidden");
  },

  alternarAudio() {
    const muted = SoundFX.toggleMute();
    document.getElementById("btn-audio-toggle").innerText = muted ? "🔇" : "🔊";
  },

  abrirTela(screenId) {
    document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
    document.getElementById(screenId).classList.add("active");

    if (screenId === "screen-deck-editor" && typeof DeckEditor !== "undefined") {
      DeckEditor.open();
    } else if (screenId === "screen-shop" && typeof Shop !== "undefined") {
      Shop.open();
    } else if (screenId === "screen-campaign" && typeof CampaignMode !== "undefined") {
      CampaignMode.open();
    } else if (screenId === "screen-menu") {
      this.atualizarMenuPrincipal();
    }
  },

  iniciarNovoJogo() {
    SoundFX.init();
    GameState.ensureTrunkInitialized();
    GameState.ensureCampaignInitialized();
    GameState.save();
    document.getElementById("btn-continue").disabled = false;
    document.getElementById("save-status").innerText = "Save ativo! Progresso salvo.";
    this.abrirTela("screen-campaign");
  },

  continuarJogo() {
    SoundFX.init();
    if (GameState.load()) {
      this.abrirTela("screen-campaign");
    }
  },

  iniciarDueloRapido(tagMode) {
    SoundFX.init();
    SoundFX.playDraw();
    document.getElementById("result-modal").classList.add("hidden");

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
    this.renderizar(true);
  },

  revanche() {
    if (DuelEngine.campaignStage && typeof CampaignMode !== "undefined") {
      CampaignMode.selectedStage = DuelEngine.campaignStage;
      CampaignMode.iniciarDueloCampanha();
      return;
    }
    this.iniciarDueloRapido(DuelEngine.isTagDuel);
  },

  voltarMenuPosDuelo() {
    document.getElementById("result-modal").classList.add("hidden");
    if (DuelEngine.campaignStage) {
      this.abrirTela("screen-campaign");
    } else {
      this.abrirTela("screen-menu");
    }
  },

  resetarSelecoes() {
    this.selectedHandIdx = null;
    this.pendingMode = null;
    this.requiredTributes = 0;
    this.selectedTributes = [];
    this.selectedAttackerSlot = null;
  },

  registrarLog(mensagem) {
    const logBanner = document.getElementById("duel-log");
    if (logBanner) logBanner.innerText = mensagem;
    this.historyLogs.unshift(mensagem);
    if (this.historyLogs.length > 30) this.historyLogs.pop();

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
    layer.style.animation = "none";
    layer.offsetHeight;
    layer.style.animation = "";

    setTimeout(() => layer.classList.add("hidden"), 1100);
  },

  dispararRaioAtaque(fromEl, toEl, cor = "#00e5ff") {
    if (!fromEl || !toEl) return;
    const r1 = fromEl.getBoundingClientRect();
    const r2 = toEl.getBoundingClientRect();
    this.activeBeams.push({
      x1: r1.left + r1.width / 2,
      y1: r1.top + r1.height / 2,
      x2: r2.left + r2.width / 2,
      y2: r2.top + r2.height / 2,
      color: cor,
      life: 1.0
    });
  },

  mostrarDanoFlutuante(isPlayer, delta) {
    const anchor = document.getElementById(isPlayer ? "player-lp-float" : "enemy-lp-float");
    if (!anchor) return;
    const tag = document.createElement("div");
    tag.className = "floating-delta " + (delta < 0 ? "damage" : "heal");
    tag.innerText = delta < 0 ? `${delta}` : `+${delta}`;
    anchor.appendChild(tag);
    setTimeout(() => tag.remove(), 1250);
  },

  mostrarResultadoDuelo(playerWon, reason, rewardDP, campaignData = null) {
    SoundFX.playVictory(playerWon);
    const modal = document.getElementById("result-modal");
    const box = document.getElementById("result-card-box");
    const title = document.getElementById("result-title");
    const rank = document.getElementById("result-rank");
    const dropBox = document.getElementById("result-campaign-drop");
    const backBtn = document.getElementById("result-back-btn");

    box.classList.toggle("defeat", !playerWon);
    title.innerText = playerWon ? "DUEL WINNER" : "YOU LOSE";
    document.getElementById("result-reason").innerText = reason;
    document.getElementById("result-turns").innerText = DuelEngine.turnCount;
    document.getElementById("result-dp").innerText = `+${rewardDP} DP`;

    if (campaignData) {
      rank.innerText = campaignData.rank;
      if (backBtn) backBtn.innerText = "MAPA DA CAMPANHA";

      if (dropBox) {
        dropBox.classList.remove("hidden");
        if (playerWon && campaignData.droppedCard) {
          dropBox.innerHTML = `
            <div class="drop-quote">"${campaignData.dialogue}"</div>
            <div class="drop-reward-banner">
              <span>🎁 CARD CONQUISTADO:</span>
              <strong>${campaignData.droppedCard.name}</strong>
            </div>
          `;
        } else {
          dropBox.innerHTML = `<div class="drop-quote">"${campaignData.dialogue}"</div>`;
        }
      }
    } else {
      if (backBtn) backBtn.innerText = "MENU PRINCIPAL";
      if (dropBox) dropBox.classList.add("hidden");
      if (!playerWon) rank.innerText = "C";
      else if (DuelEngine.turnCount <= 5) rank.innerText = "S";
      else if (DuelEngine.turnCount <= 9) rank.innerText = "A";
      else rank.innerText = "B";
    }

    modal.classList.remove("hidden");
  },

  sacudirArena() {
    const viewport = document.getElementById("arena-viewport");
    if (!viewport) return;
    viewport.classList.remove("arena-shake");
    viewport.offsetHeight;
    viewport.classList.add("arena-shake");
  },

  animarLP(elementId, barId, valorAtual, valorAlvo, isPlayer, maxLp = 8000) {
    const el = document.getElementById(elementId);
    const bar = document.getElementById(barId);
    if (!el) return;

    if (bar) {
      const pct = Math.max(0, Math.min(100, (valorAlvo / maxLp) * 100));
      bar.style.width = pct + "%";
    }

    if (valorAtual === valorAlvo) {
      el.innerText = valorAlvo;
      return;
    }

    el.classList.remove("lp-hit-flash");
    el.offsetHeight;
    el.classList.add("lp-hit-flash");

    const diff = valorAlvo - valorAtual;
    const steps = 16;
    let step = 0;

    const timer = setInterval(() => {
      step++;
      SoundFX.playLPTick();
      const current = Math.round(valorAtual + (diff * (step / steps)));
      el.innerText = current;
      if (step >= steps) {
        clearInterval(timer);
        el.innerText = valorAlvo;
        if (isPlayer) this.displayedPlayerLP = valorAlvo;
        else this.displayedEnemyLP = valorAlvo;
      }
    }, 28);
  },

  renderizarArteCarta(card) {
    card.sincronizarImagem();
    if (card.imageCropped) {
      return `<img src="${card.imageCropped}" alt="${card.name}" class="card-art-img" loading="lazy">`;
    }
    return CARD_SVGS[card.race] || CARD_SVGS.Normal;
  },

  inspecionarCarta(card) {
    const preview = document.getElementById("inspector-card-preview");
    const meta = document.getElementById("inspector-meta");
    const desc = document.getElementById("inspector-desc");

    let cls = "big-card-preview";
    if (card.type === "SPELL") cls += " spell";
    else if (card.type === "TRAP") cls += " trap";
    else if (card.subtype === "SYNCHRO") cls += " synchro";
    else if (card.subtype === "XYZ") cls += " xyz";
    else if (card.subtype === "FUSION") cls += " fusion";
    else if (card.subtype === "LINK") cls += " link";
    else if (card.subtype === "RITUAL") cls += " ritual";
    else if (card.subtype === "PENDULUM") cls += " pendulum";
    else if (card.subtype === "EFFECT") cls += " effect";

    const stars = card.level > 0 ? "★".repeat(Math.min(card.level, 12)) : "";
    const arteHTML = this.renderizarArteCarta(card);

    preview.innerHTML = `
      <div class="${cls}">
        <div class="big-card-top">
          <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap; max-width:92px;">${card.name}</span>
          <span style="color:#00e5ff;">${card.attribute}</span>
        </div>
        <div class="big-card-stars">${stars}</div>
        <div class="big-card-art">${arteHTML}</div>
        <div class="big-card-footer">
          ${card.type === "MONSTER" ? `ATK/${card.atk} DEF/${card.def}` : card.type}
        </div>
      </div>
    `;

    meta.innerHTML = `
      <span class="psp-tag">${card.attribute}</span>
      <span class="psp-tag">${card.race}</span>
      <span class="psp-tag">${card.zone}</span>
    `;

    desc.innerText = card.desc;
  },

  mudarFase(fase) {
    if (DuelEngine.currentPlayer !== 0 || DuelEngine.duelOver) return;
    if (fase === "BP" && DuelEngine.turnCount === 1) {
      DuelLogger.log("Regra Oficial: Não é possível entrar na Battle Phase no 1º turno!");
      return;
    }
    DuelEngine.currentPhase = fase;
    this.resetarSelecoes();
    DuelLogger.log(`Fase alterada para ${fase}.`);
    this.renderizar();
  },

  encerrarTurno() {
    if (DuelEngine.currentPlayer !== 0 || DuelEngine.duelOver) return;
    this.resetarSelecoes();

    const p0 = DuelEngine.players[0];
    // Regra Oficial: Limite de 6 cards na mão ao final do turno (End Phase)
    if (p0.hand.length > 6) {
      this.abrirVisualizadorZona(`END PHASE: DESCARTE 1 CARD (MÃO: ${p0.hand.length}/6)`, p0.hand, (cardToDiscard) => {
        CardMovement.move(cardToDiscard, "GY", { reason: "HAND_LIMIT" });
        this.renderizar();
        this.encerrarTurno();
      });
      return;
    }

    const avancarTurnosIA = () => {
      if (DuelEngine.duelOver) return;
      DuelEngine.nextTurn();
      SoundFX.playDraw();
      this.renderizar();
      const atual = DuelEngine.players[DuelEngine.currentPlayer];
      if (!atual.isHuman && !DuelEngine.duelOver) {
        this.registrarLog(`${atual.name} está analisando o campo...`);
        DuelAI.executarTurnoIA(atual.id, (logIA) => {
          this.registrarLog(logIA);
          this.renderizar();
          setTimeout(avancarTurnosIA, 950);
        });
      } else if (!DuelEngine.duelOver) {
        this.renderizar();
      }
    };

    avancarTurnosIA();
  },

  renderizar(animarMao = false) {
    this.sincronizarCenarioDeCampo();

    const p0 = DuelEngine.players[0];
    const p1 = DuelEngine.players[1];
    const activePlayer = DuelEngine.players[DuelEngine.currentPlayer];

    document.getElementById("player-name").innerText = DuelEngine.isTagDuel ? "Time Você & Leo" : p0.name;
    document.getElementById("enemy-name").innerText = DuelEngine.isTagDuel ? "Time Kaito & Sombrio" : p1.name;

    this.animarLP("player-lp", "player-lp-bar", this.displayedPlayerLP, p0.lp, true, p0.maxLp || 8000);
    this.animarLP("enemy-lp", "enemy-lp-bar", this.displayedEnemyLP, p1.lp, false, p1.maxLp || 8000);

    document.getElementById("turn-indicator").innerText = `TURN ${DuelEngine.turnCount} • ${activePlayer.name.toUpperCase()}`;

    document.getElementById("p1-hand-count").innerText = p0.hand.length;
    document.getElementById("p2-hand-count").innerText = p1.hand.length;
    document.getElementById("player-deck-count").innerText = p0.mainDeck.length;
    document.getElementById("enemy-deck-count").innerText = p1.mainDeck.length;
    document.getElementById("player-gy-count").innerText = p0.graveyard.length;
    document.getElementById("sys-gy-count").innerText = p0.graveyard.length;
    document.getElementById("enemy-gy-count").innerText = p1.graveyard.length;
    document.getElementById("player-ban-count").innerText = p0.banished.length;
    document.getElementById("extra-count").innerText = p0.extraDeck.length;
    document.getElementById("board-extra-count").innerText = p0.extraDeck.length;
    document.getElementById("enemy-extra-count").innerText = p1.extraDeck.length;

    const pFieldSlot = document.getElementById("player-field-card-slot");
    const eFieldSlot = document.getElementById("enemy-field-card-slot");
    if (pFieldSlot) {
      pFieldSlot.innerHTML = p0.fieldZone ? this.renderizarArteCarta(p0.fieldZone) : "✦";
      pFieldSlot.onmouseenter = p0.fieldZone ? () => this.inspecionarCarta(p0.fieldZone) : null;
    }
    if (eFieldSlot) {
      eFieldSlot.innerHTML = p1.fieldZone ? this.renderizarArteCarta(p1.fieldZone) : "✦";
      eFieldSlot.onmouseenter = p1.fieldZone ? () => this.inspecionarCarta(p1.fieldZone) : null;
    }

    ["DP", "SP", "M1", "BP", "M2", "EP"].forEach(f => {
      const btn = document.getElementById(`phase-${f}`);
      if (btn) btn.classList.toggle("active", DuelEngine.currentPhase === f);
    });

    const enemyHand = document.getElementById("enemy-hand");
    enemyHand.innerHTML = "";
    for (let i = 0; i < p1.hand.length; i++) enemyHand.innerHTML += `<div class="card-back"></div>`;

    this.renderizarZonasST("enemy-st-row", p1.stZones, false);
    this.renderizarZonasMonstros("enemy-monster-row", p1.monsterZones, false);
    this.renderizarZonasMonstros("player-monster-row", p0.monsterZones, true);
    this.renderizarZonasST("player-st-row", p0.stZones, true);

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
        if (DuelEngine.currentPlayer !== 0 || DuelEngine.duelOver) return;
        SoundFX.playDraw();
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
    else if (c.subtype === "XYZ") cls += " xyz";
    else if (c.subtype === "FUSION") cls += " fusion";
    else if (c.subtype === "LINK") cls += " link";
    else if (c.subtype === "RITUAL") cls += " ritual";
    else if (c.subtype === "PENDULUM") cls += " pendulum";
    else if (c.subtype === "EFFECT") cls += " effect";
    if (isSelected) cls += " selected";

    const arteHTML = this.renderizarArteCarta(c);

    div.className = cls;
    div.innerHTML = `
      <div class="card-header">
        <span class="card-title">${c.name}</span>
        <span class="card-level">${c.level > 0 ? "★" + c.level : c.attribute[0]}</span>
      </div>
      <div class="card-art">${arteHTML}</div>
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
          setDiv.className = "card-set-horizontal";
          slot.appendChild(setDiv);
          if (isPlayer) slot.onmouseenter = () => this.inspecionarCarta(m);
        } else {
          const cardEl = this.criarElementoCarta(m, isPlayer && this.selectedAttackerSlot === idx);
          if (m.position === "DEF") cardEl.classList.add("in-defense-horizontal");
          cardEl.onmouseenter = () => this.inspecionarCarta(m);
          slot.appendChild(cardEl);

          const effStats = DuelEngine.getEffectiveStats(m);
          const xyzTag = (m.subtype === "XYZ" && m.xyzMaterials?.length > 0) ? ` [${m.xyzMaterials.length}]` : "";
          const crown = document.createElement("div");
          crown.className = "holo-crown-badge";
          crown.innerText = m.position === "ATK" ? `ATK ${effStats.atk}${xyzTag}` : `DEF ${effStats.def}${xyzTag}`;
          slot.appendChild(crown);

          // Indica se o monstro está equipado com alguma Magia de Equipamento
          const isEquipped = DuelEngine.players.some(pl => pl.stZones.some(st => st && st.equippedToUid === m.uid));
          if (isEquipped) {
            const eqTag = document.createElement("div");
            eqTag.className = "equip-badge-tag";
            eqTag.innerText = "EQUIP";
            slot.appendChild(eqTag);
          }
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
        if (!st.faceDown) {
          // Magias/Armadilhas Contínuas, Equipamento ou Escala Pêndulo ficam visíveis viradas para cima!
          const faceUpCard = this.criarElementoCarta(st, false);
          slot.appendChild(faceUpCard);
        } else {
          slot.innerHTML = `<div class="card-back" style="width:60px; height:80px;"></div>`;
        }

        if (isPlayer) {
          slot.onmouseenter = () => this.inspecionarCarta(st);
          slot.onclick = () => {
            if (DuelEngine.currentPlayer !== 0) return;
            if (st.faceDown && (st.subtype === "QUICK_PLAY" || st.type === "TRAP")) {
              this.ativarCardComSelecaoAlvo(st);
            } else if (!st.faceDown && st.effects?.some(e => e.trigger === "IGNITION")) {
              const res = DuelEngine.activateFieldIgnition(0, st);
              this.registrarLog(res.msg);
              this.renderizar();
            }
          };
        }
      }
      row.appendChild(slot);
    });
  },

  atualizarBarraAcoes() {
    const prompt = document.getElementById("action-prompt");
    const btns = document.getElementById("action-buttons");
    btns.innerHTML = "";

    if (DuelEngine.duelOver) {
      prompt.innerText = "Duelo encerrado.";
      return;
    }

    if (DuelEngine.currentPlayer !== 0) {
      prompt.innerText = "Aguardando resolução do turno do adversário...";
      return;
    }

    if (DuelEngine.currentPhase === "BP") {
      prompt.innerText = this.selectedAttackerSlot !== null
        ? "Selecione um alvo no campo adversário para atacar!"
        : "Selecione um monstro em Modo de Ataque para declarar batalha.";
      return;
    }

    const pendCheck = typeof ExtraDeckManager !== "undefined" ? ExtraDeckManager.canPendulumSummon(0) : { ok: false };

    if (this.selectedHandIdx === null) {
      prompt.innerText = pendCheck.ok
        ? "Escalas Pêndulo prontas! Você pode realizar Invocação-Pêndulo."
        : "Selecione um card da mão ou clique em um monstro no campo (Posição / Efeito).";
      if (pendCheck.ok) {
        btns.innerHTML = `<button onclick="UI.executarInvocacaoPendulo()">Invocação-Pêndulo</button>`;
      }
      return;
    }

    const c = DuelEngine.players[0].hand[this.selectedHandIdx];
    if (c.type === "MONSTER") {
      const req = getTributosNecessarios(c);
      prompt.innerText = `${c.name} (Nv.${c.level} • ${req} Tributo(s))`;
      let htmlBtns = `
        <button onclick="UI.prepararInvocacao('ATK', ${req})">Invocar (ATK)</button>
        <button class="btn-set" onclick="UI.prepararInvocacao('SET', ${req})">Baixar (DEF)</button>
      `;
      if (c.subtype === "PENDULUM") {
        htmlBtns += `<button style="background:#17a37d; color:#fff;" onclick="UI.colocarEscalaPendulo()">Escala ${c.pendulumScale}</button>`;
      }
      if (c.effects?.some(e => e.fromHand && e.trigger === "IGNITION")) {
        htmlBtns += `<button style="background:#ffd166; color:#02060d;" onclick="UI.ativarEfeitoDaMao()">Efeito</button>`;
      }
      btns.innerHTML = htmlBtns;
    } else {
      prompt.innerText = `${c.name} (${c.subtype === "FIELD" ? "Magia de Campo" : c.type})`;
      btns.innerHTML = `<button onclick="UI.usarMagiaArmadilha()">${c.type === "SPELL" ? "Ativar Magia" : "Baixar Armadilha"}</button>`;
    }
  },

  ativarEfeitoDaMao() {
    const c = DuelEngine.players[0].hand[this.selectedHandIdx];
    const eff = c.effects?.find(e => e.fromHand && e.trigger === "IGNITION");
    if (!eff) return;
    ChainManager.addLink(0, c, eff);
    ChainManager.runChainWindow(0, "CHAIN_LINK", () => this.renderizar());
    this.resetarSelecoes();
    this.renderizar();
  },

  colocarEscalaPendulo() {
    const res = ExtraDeckManager.activatePendulumScale(0, this.selectedHandIdx);
    if (res.ok) {
      SoundFX.playSpellTrap();
      this.dispararCinematica("ESCALA PÊNDULO DEFINIDA!");
    }
    this.registrarLog(res.msg);
    this.resetarSelecoes();
    this.renderizar();
  },

  executarInvocacaoPendulo() {
    const res = ExtraDeckManager.performPendulumSummon(0);
    if (res.ok) {
      SoundFX.playSynchro();
      this.dispararCinematica("INVOCAÇÃO-PÊNDULO!");
    }
    this.registrarLog(res.msg);
    this.renderizar();
  },

  prepararInvocacao(modo, req) {
    const c = DuelEngine.players[0].hand[this.selectedHandIdx];
    const check = RuleEngine.canNormalSummon(0, c);
    if (!check.ok) {
      DuelLogger.log(check.reason);
      return;
    }
    this.pendingMode = modo;
    this.requiredTributes = req;
    this.selectedTributes = [];
    DuelLogger.log(req > 0
      ? `Selecione ${req} monstro(s) no seu campo para sacrificar.`
      : "Escolha uma zona livre no seu campo para invocar.");
    this.renderizar();
  },

  clicarSlotJogador(slotIdx) {
    if (DuelEngine.currentPlayer !== 0 || DuelEngine.duelOver) return;

    if (DuelEngine.currentPhase === "BP") {
      const m = DuelEngine.players[0].monsterZones[slotIdx];
      if (m && m.position === "ATK" && !m.attacked) {
        this.selectedAttackerSlot = slotIdx;
        const atkSlotEl = document.getElementById("player-monster-row").children[slotIdx];
        const enemyHudEl = document.getElementById("hud-enemy-box");
        const cardEl = atkSlotEl.querySelector(".card");

        if (!DuelEngine.players[1].monsterZones.some(em => em !== null)) {
          if (cardEl) cardEl.classList.add("anim-attack");
          SoundFX.playAttack();
          this.dispararRaioAtaque(atkSlotEl, enemyHudEl, "#00e5ff");

          setTimeout(() => {
            DuelEngine.declareAttack(0, slotIdx, 0, () => {
              this.sacudirArena();
              this.renderizar();
            });
            this.selectedAttackerSlot = null;
            this.renderizar();
          }, 300);
          return;
        }
        this.renderizar();
      }
      return;
    }

    if (!this.pendingMode) {
      const m = DuelEngine.players[0].monsterZones[slotIdx];
      if (m) {
        // Se o monstro virado para cima tem Efeito de Ignição / Xyz disponível e ainda não usou no turno
        if (!m.faceDown && !m.usedEffectThisTurn && ((m.subtype === "XYZ" && m.xyzMaterials?.length > 0) || m.effects?.some(e => e.trigger === "IGNITION"))) {
          const resIgn = DuelEngine.activateFieldIgnition(0, m);
          SoundFX.playSpellTrap();
          this.registrarLog(resIgn.msg);
          this.renderizar();
          return;
        }
        const res = DuelEngine.changeBattlePosition(0, slotIdx);
        if (res.ok) SoundFX.playDraw();
        this.registrarLog(res.msg);
        this.renderizar();
      }
      return;
    }

    const zones = DuelEngine.players[0].monsterZones;

    if (this.selectedTributes.length < this.requiredTributes) {
      if (zones[slotIdx] && !this.selectedTributes.includes(slotIdx)) {
        this.selectedTributes.push(slotIdx);
        DuelLogger.log(`Tributo ${this.selectedTributes.length}/${this.requiredTributes} selecionado.`);
        this.renderizar();
      }
      return;
    }

    if (zones[slotIdx] !== null && !this.selectedTributes.includes(slotIdx)) return;

    const cardInvocada = DuelEngine.players[0].hand[this.selectedHandIdx];
    const eraTributo = this.requiredTributes > 0;
    const eff = cardInvocada.effects[0];

    if (this.pendingMode === "ATK" && eff && (eff.targetType === "GY_MONSTER_LV3_OR_LESS" || eff.targetType === "OWN_GY_MONSTER")) {
      const validTargets = DuelEngine.players[0].graveyard.filter(c =>
        c.type === "MONSTER" && (eff.targetType === "OWN_GY_MONSTER" || c.level <= 3)
      );
      if (validTargets.length > 0) {
        const handIdx = this.selectedHandIdx;
        const mode = this.pendingMode;
        const tribs = [...this.selectedTributes];
        this.abrirVisualizadorZona("ESCOLHA 1 MONSTRO NO SEU CEMITÉRIO", validTargets, (chosenGYCard) => {
          const res = DuelEngine.normalSummon(0, handIdx, slotIdx, mode, tribs, chosenGYCard);
          if (res.ok) SoundFX.playSummon(eraTributo);
          this.resetarSelecoes();
          this.renderizar();
        });
        return;
      }
    }

    const res = DuelEngine.normalSummon(0, this.selectedHandIdx, slotIdx, this.pendingMode, this.selectedTributes);

    if (res.ok) {
      SoundFX.playSummon(eraTributo);
      if (eraTributo) this.dispararCinematica(`INVOCAÇÃO POR TRIBUTO: ${cardInvocada.name.toUpperCase()}!`);
    }

    this.registrarLog(res.msg);
    this.resetarSelecoes();
    this.renderizar();
  },

  clicarSlotOponente(slotIdx) {
    if (DuelEngine.currentPhase === "BP" && this.selectedAttackerSlot !== null && !DuelEngine.duelOver) {
      const atkSlot = this.selectedAttackerSlot;
      const atkSlotEl = document.getElementById("player-monster-row").children[atkSlot];
      const defSlotEl = document.getElementById("enemy-monster-row").children[slotIdx];
      const cardEl = atkSlotEl.querySelector(".card");
      if (cardEl) cardEl.classList.add("anim-attack");

      SoundFX.playAttack();
      this.dispararRaioAtaque(atkSlotEl, defSlotEl, "#ffd166");

      setTimeout(() => {
        DuelEngine.declareAttack(0, atkSlot, slotIdx, () => {
          this.sacudirArena();
          this.renderizar();
        });
        this.selectedAttackerSlot = null;
        this.renderizar();
      }, 300);
    }
  },

  usarMagiaArmadilha() {
    const card = DuelEngine.players[0].hand[this.selectedHandIdx];
    this.ativarCardComSelecaoAlvo(card);
  },

  ativarCardComSelecaoAlvo(card) {
    const check = RuleEngine.canActivateSpellOrTrap(0, card, card.zone);
    if (!check.ok) {
      DuelLogger.log(check.reason);
      return;
    }

    const eff = card.effects[0];

    // Seleção de Alvo no Cemitério
    if (eff && (eff.targetType === "ANY_GY_MONSTER" || eff.targetType === "OWN_GY_MONSTER")) {
      const gyMonsters = eff.targetType === "OWN_GY_MONSTER"
        ? DuelEngine.players[0].graveyard.filter(c => c.type === "MONSTER")
        : [...DuelEngine.players[0].graveyard.filter(c => c.type === "MONSTER"), ...DuelEngine.players[1].graveyard.filter(c => c.type === "MONSTER")];

      this.abrirVisualizadorZona("ESCOLHA 1 MONSTRO NO CEMITÉRIO", gyMonsters, (targetMonster) => {
        DuelEngine.activateOrSetST(0, card, targetMonster);
        SoundFX.playSpellTrap();
        this.resetarSelecoes();
        this.renderizar();
      });
      return;
    }

    // Seleção de Magia/Armadilha no Campo
    if (eff && eff.targetType === "FIELD_ST") {
      const fieldSTs = [
        ...DuelEngine.players[1].stZones.filter(z => z !== null),
        ...DuelEngine.players[0].stZones.filter(z => z && z.uid !== card.uid)
      ];
      this.abrirVisualizadorZona("ESCOLHA 1 MAGIA/ARMADILHA NO CAMPO", fieldSTs, (targetST) => {
        DuelEngine.activateOrSetST(0, card, targetST);
        SoundFX.playSpellTrap();
        this.resetarSelecoes();
        this.renderizar();
      });
      return;
    }

    // Seleção de Monstro no Campo (Equipamento / Livro da Lua / Destruição de Alvo / Banimento)
    if (eff && (eff.targetType === "FACEUP_MONSTER" || eff.targetType === "ANY_MONSTER")) {
      const allMonsters = [
        ...DuelEngine.players[0].monsterZones.filter(m => m && (eff.targetType === "ANY_MONSTER" || !m.faceDown)),
        ...DuelEngine.players[1].monsterZones.filter(m => m && (eff.targetType === "ANY_MONSTER" || !m.faceDown))
      ];
      this.abrirVisualizadorZona("SELECIONE O MONSTRO ALVO NO CAMPO", allMonsters, (targetMon) => {
        DuelEngine.activateOrSetST(0, card, targetMon);
        SoundFX.playSpellTrap();
        this.resetarSelecoes();
        this.renderizar();
      });
      return;
    }

    // Seleção de Carta no Deck (Buscadores)
    if (eff && eff.targetType === "DECK_CARD") {
      this.abrirVisualizadorZona("ESCOLHA 1 CARD DO SEU DECK PARA ADICIONAR À MÃO", DuelEngine.players[0].mainDeck, (chosenDeckCard) => {
        DuelEngine.activateOrSetST(0, card, chosenDeckCard);
        SoundFX.playSpellTrap();
        this.resetarSelecoes();
        this.renderizar();
      });
      return;
    }

    const res = DuelEngine.activateOrSetST(0, card);
    if (res.ok) {
      SoundFX.playSpellTrap();
      if (res.isFieldSpell) {
        this.dispararCinematica(`CAMPO ATIVADO: ${card.name.toUpperCase()}!`);
      }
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
      const canSummon = ExtraDeckManager.canSummonFromExtra(0, c) !== null;
      cardEl.style.opacity = canSummon ? "1" : "0.45";
      cardEl.onmouseenter = () => this.inspecionarCarta(c);
      cardEl.onclick = () => {
        const res = ExtraDeckManager.summonFromExtra(0, idx);
        if (res.ok) {
          SoundFX.playSynchro();
          this.dispararCinematica(`${res.msg.toUpperCase()}`);
          ChainManager.runChainWindow(0, "SUMMON_OCCURRED", () => this.renderizar());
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

  iniciarMotorVisualCanvas() {
    const canvas = document.getElementById("arena-particles");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const particles = Array.from({ length: 30 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 2 + 0.8,
      vx: (Math.random() - 0.5) * 0.3,
      vy: -Math.random() * 0.3 - 0.1,
      color: "rgba(255, 255, 255, 0.32)"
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

      for (let i = this.activeBeams.length - 1; i >= 0; i--) {
        const b = this.activeBeams[i];
        ctx.save();
        ctx.globalAlpha = b.life;
        ctx.strokeStyle = b.color;
        ctx.shadowColor = b.color;
        ctx.shadowBlur = 22;
        ctx.lineWidth = 8 * b.life;

        ctx.beginPath();
        ctx.moveTo(b.x1, b.y1);
        ctx.lineTo(b.x2, b.y2);
        ctx.stroke();

        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 3 * b.life;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(b.x2, b.y2, (1 - b.life) * 48, 0, Math.PI * 2);
        ctx.strokeStyle = b.color;
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.restore();

        b.life -= 0.035;
        if (b.life <= 0) this.activeBeams.splice(i, 1);
      }

      requestAnimationFrame(loop);
    };
    loop();
  }
};

window.onload = () => UI.init();