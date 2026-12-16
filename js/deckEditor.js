const DeckEditor = {
  workingMain: [],
  workingExtra: [],
  currentFilter: "ALL",
  sandboxMode: true, // Começa no Modo Livre com todas as +13.000 cartas liberadas (x3)!
  currentPage: 1,
  pageSize: 60,

  open() {
    GameState.ensureTrunkInitialized();
    const saved = GameState.profile.decks.principal;
    this.workingMain = [...saved.main];
    this.workingExtra = [...saved.extra];
    this.currentFilter = "ALL";
    this.currentPage = 1;

    document.querySelectorAll(".filter-tab").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.filter === "ALL");
    });

    this.atualizarBotaoModo();
    this.setMensagem("Modo Livre ativo: todas as +13.000 cartas estão disponíveis (3 cópias cada)!", "#00e5ff");
    this.render();
  },

  alternarModoLivre() {
    this.sandboxMode = !this.sandboxMode;
    this.currentPage = 1;
    this.atualizarBotaoModo();
    this.setMensagem(
      this.sandboxMode
        ? "MODO LIVRE: Todas as +13.000 cartas liberadas para montar qualquer deck!"
        : "MODO BAÚ: Exibindo apenas as cartas conquistadas na Campanha e na Loja.",
      this.sandboxMode ? "#ffd166" : "#00e5ff"
    );
    this.render();
  },

  atualizarBotaoModo() {
    const btn = document.getElementById("btn-toggle-sandbox");
    if (!btn) return;
    if (this.sandboxMode) {
      btn.innerText = "MODO: LIVRE (TODAS x3)";
      btn.style.borderColor = "#ffd166";
      btn.style.color = "#ffd166";
    } else {
      btn.innerText = "MODO: BAÚ (CAMPANHA)";
      btn.style.borderColor = "#00e5ff";
      btn.style.color = "#00e5ff";
    }
  },

  setMensagem(texto, cor = "#00e5ff") {
    const el = document.getElementById("editor-status-msg");
    if (el) {
      el.innerText = texto;
      el.style.color = cor;
    }
  },

  onBuscaChange() {
    this.currentPage = 1;
    this.render();
  },

  mudarPagina(delta) {
    this.currentPage += delta;
    if (this.currentPage < 1) this.currentPage = 1;
    this.render();
  },

  setFiltro(filtro, btnEl) {
    this.currentFilter = filtro;
    this.currentPage = 1;
    document.querySelectorAll(".filter-tab").forEach(b => b.classList.remove("active"));
    if (btnEl) btnEl.classList.add("active");
    this.render();
  },

  isExtraDeckCard(card) {
    return card && ["FUSION", "SYNCHRO", "XYZ", "LINK"].includes(card.subtype);
  },

  contarNoDeckAtual(cardId) {
    const inMain = this.workingMain.filter(id => id === cardId).length;
    const inExtra = this.workingExtra.filter(id => id === cardId).length;
    return inMain + inExtra;
  },

  inspecionarCard(card) {
    if (!card) return;
    const preview = document.getElementById("editor-inspector-preview");
    const meta = document.getElementById("editor-inspector-meta");
    const desc = document.getElementById("editor-inspector-desc");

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
    const artHtml = card.imageCropped
      ? `<img src="${card.imageCropped}" alt="${card.name}" class="card-art-img">`
      : (CARD_SVGS[card.race] || CARD_SVGS.Normal);

    preview.innerHTML = `
      <div class="${cls}">
        <div class="big-card-top">
          <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap; max-width:92px;">${card.name}</span>
          <span style="color:#00e5ff;">${card.attribute}</span>
        </div>
        <div class="big-card-stars">${stars}</div>
        <div class="big-card-art">${artHtml}</div>
        <div class="big-card-footer">
          ${card.type === "MONSTER" ? `ATK/${card.atk} DEF/${card.def}` : card.type}
        </div>
      </div>
    `;

    meta.innerHTML = `
      <span class="psp-tag">${card.attribute}</span>
      <span class="psp-tag">${card.race}</span>
      <span class="psp-tag">${card.subtype}</span>
    `;
    desc.innerText = card.desc;
  },

  adicionarCard(cardId) {
    const card = CARDS_DB[cardId];
    if (!card) return;

    const owned = this.sandboxMode ? 3 : GameState.getOwnedCount(cardId);
    const inDeck = this.contarNoDeckAtual(cardId);

    if (inDeck >= owned) {
      this.setMensagem(`Você possui apenas ${owned} cópia(s) de ${card.name} no Baú!`, "#ff6b8b");
      return;
    }

    if (inDeck >= 3) {
      this.setMensagem(`Regra Oficial: Máximo de 3 cópias de "${card.name}" permitidas por Deck!`, "#ff6b8b");
      return;
    }

    if (this.isExtraDeckCard(card)) {
      if (this.workingExtra.length >= 15) {
        this.setMensagem("Extra Deck cheio! Máximo de 15 cards permitidos.", "#ff6b8b");
        return;
      }
      this.workingExtra.push(cardId);
    } else {
      if (this.workingMain.length >= 60) {
        this.setMensagem("Main Deck cheio! Máximo de 60 cards permitidos.", "#ff6b8b");
        return;
      }
      this.workingMain.push(cardId);
    }

    // Garante que o Baú registre as cartas escolhidas no Modo Livre para persistir no save
    if (this.sandboxMode && GameState.getOwnedCount(cardId) < this.contarNoDeckAtual(cardId)) {
      GameState.addCardToTrunk(cardId, 1);
    }

    SoundFX.playDraw();
    this.setMensagem(`+1 ${card.name} adicionado ao baralho.`, "#00e5ff");
    this.render();
  },

  removerDoMain(idx) {
    const removedId = this.workingMain.splice(idx, 1)[0];
    SoundFX.playDraw();
    this.setMensagem(`-1 ${CARDS_DB[removedId]?.name || "Card"} removido do Main Deck.`, "#ffd166");
    this.render();
  },

  removerDoExtra(idx) {
    const removedId = this.workingExtra.splice(idx, 1)[0];
    SoundFX.playDraw();
    this.setMensagem(`-1 ${CARDS_DB[removedId]?.name || "Card"} removido do Extra Deck.`, "#ffd166");
    this.render();
  },

  ordenarDeck() {
    const orderType = { MONSTER: 1, SPELL: 2, TRAP: 3 };
    const sortFn = (aId, bId) => {
      const a = CARDS_DB[aId];
      const b = CARDS_DB[bId];
      if (!a || !b) return 0;
      if (orderType[a.type] !== orderType[b.type]) return orderType[a.type] - orderType[b.type];
      if (b.level !== a.level) return b.level - a.level;
      if (b.atk !== a.atk) return b.atk - a.atk;
      return a.name.localeCompare(b.name);
    };
    this.workingMain.sort(sortFn);
    this.workingExtra.sort(sortFn);
    SoundFX.playDraw();
    this.setMensagem("Deck ordenado por Tipo, Nível e ATK!", "#00e5ff");
    this.render();
  },

  limparDeck() {
    this.workingMain = [];
    this.workingExtra = [];
    this.setMensagem("Deck esvaziado. Adicione entre 40 e 60 cards no Main Deck para salvar.", "#ffd166");
    this.render();
  },

  salvarDeck() {
    if (this.workingMain.length < 40 || this.workingMain.length > 60) {
      this.setMensagem(`Deck Inválido! O Main Deck precisa ter entre 40 e 60 cards (Atual: ${this.workingMain.length}).`, "#ff3366");
      return;
    }
    if (this.workingExtra.length > 15) {
      this.setMensagem("Extra Deck inválido! Máximo de 15 cards.", "#ff3366");
      return;
    }

    GameState.profile.decks.principal.main = [...this.workingMain];
    GameState.profile.decks.principal.extra = [...this.workingExtra];
    GameState.save();
    SoundFX.playSpellTrap();
    this.setMensagem("SUCESSO! Baralho salvo e pronto para os duelos!", "#00ff88");
  },

  criarMiniCarta(card, badgeTexto = null) {
    const div = document.createElement("div");
    let cls = "card";
    if (card.type === "SPELL") cls += " spell";
    else if (card.type === "TRAP") cls += " trap";
    else if (card.subtype === "SYNCHRO") cls += " synchro";
    else if (card.subtype === "XYZ") cls += " xyz";
    else if (card.subtype === "FUSION") cls += " fusion";
    else if (card.subtype === "LINK") cls += " link";
    else if (card.subtype === "RITUAL") cls += " ritual";
    else if (card.subtype === "PENDULUM") cls += " pendulum";
    else if (card.subtype === "EFFECT") cls += " effect";

    const artHtml = card.imageCropped
      ? `<img src="${card.imageCropped}" alt="${card.name}" class="card-art-img" loading="lazy">`
      : (CARD_SVGS[card.race] || CARD_SVGS.Normal);

    div.className = cls;
    div.style.width = "68px";
    div.style.height = "92px";
    div.innerHTML = `
      <div class="card-header">
        <span class="card-title">${card.name}</span>
        <span class="card-level">${card.level > 0 ? "★" + card.level : card.attribute[0]}</span>
      </div>
      <div class="card-art">${artHtml}</div>
      ${badgeTexto ? `<div class="trunk-qty-badge">${badgeTexto}</div>` : ""}
      <div class="card-stats">${card.type === "MONSTER" ? `A:${card.atk}` : card.subtype}</div>
    `;
    div.onmouseenter = () => this.inspecionarCard(card);
    return div;
  },

  render() {
    const mainGrid = document.getElementById("editor-main-grid");
    const extraGrid = document.getElementById("editor-extra-grid");
    const trunkGrid = document.getElementById("editor-trunk-grid");
    if (!mainGrid || !extraGrid || !trunkGrid) return;

    const mainCountEl = document.getElementById("editor-main-count");
    mainCountEl.innerText = `${this.workingMain.length} / 60`;
    mainCountEl.className = "count-pill " + (this.workingMain.length >= 40 && this.workingMain.length <= 60 ? "valid" : "invalid");

    const extraCountEl = document.getElementById("editor-extra-count");
    extraCountEl.innerText = `${this.workingExtra.length} / 15`;
    extraCountEl.className = "count-pill " + (this.workingExtra.length <= 15 ? "valid" : "invalid");

    // Renderiza Main Deck
    mainGrid.innerHTML = "";
    this.workingMain.forEach((id, idx) => {
      const card = CARDS_DB[id];
      if (!card) return;
      const el = this.criarMiniCarta(card);
      el.onclick = () => this.removerDoMain(idx);
      mainGrid.appendChild(el);
    });

    // Renderiza Extra Deck
    extraGrid.innerHTML = "";
    this.workingExtra.forEach((id, idx) => {
      const card = CARDS_DB[id];
      if (!card) return;
      const el = this.criarMiniCarta(card);
      el.onclick = () => this.removerDoExtra(idx);
      extraGrid.appendChild(el);
    });

    // Filtra catálogo (+13.000 cards) com paginação instantânea
    const searchVal = (document.getElementById("trunk-search-input")?.value || "").toLowerCase().trim();
    const trunkObj = GameState.profile.trunk || {};
    const filteredList = [];

    const allCards = Object.values(CARDS_DB);
    for (let i = 0; i < allCards.length; i++) {
      const card = allCards[i];
      const owned = this.sandboxMode ? 3 : (trunkObj[card.id] || 0);
      if (owned <= 0) continue;

      const isExtra = this.isExtraDeckCard(card);
      if (this.currentFilter === "EXTRA" && !isExtra) continue;
      if (this.currentFilter === "MONSTER" && (card.type !== "MONSTER" || isExtra)) continue;
      if (this.currentFilter === "SPELL" && card.type !== "SPELL") continue;
      if (this.currentFilter === "TRAP" && card.type !== "TRAP") continue;

      if (searchVal) {
        const matchName = card.name.toLowerCase().includes(searchVal);
        const matchArch = (card.archetype || "").toLowerCase().includes(searchVal);
        const matchDesc = (card.desc || "").toLowerCase().includes(searchVal);
        if (!matchName && !matchArch && !matchDesc) continue;
      }

      filteredList.push({ card, owned });
    }

    const totalPages = Math.max(1, Math.ceil(filteredList.length / this.pageSize));
    if (this.currentPage > totalPages) this.currentPage = totalPages;

    const startIdx = (this.currentPage - 1) * this.pageSize;
    const pageItems = filteredList.slice(startIdx, startIdx + this.pageSize);

    trunkGrid.innerHTML = "";
    pageItems.forEach(({ card, owned }) => {
      const inDeck = this.contarNoDeckAtual(card.id);
      const available = owned - inDeck;
      const el = this.criarMiniCarta(card, `${available}/${owned}`);
      if (available <= 0 || inDeck >= 3) el.style.opacity = "0.45";
      el.onclick = () => this.adicionarCard(card.id);
      trunkGrid.appendChild(el);
    });

    document.getElementById("editor-trunk-total").innerText = `${filteredList.length} CARDS`;
    const pageInfo = document.getElementById("trunk-page-info");
    if (pageInfo) pageInfo.innerText = `Página ${this.currentPage} de ${totalPages}`;

    const prevBtn = document.getElementById("btn-prev-page");
    const nextBtn = document.getElementById("btn-next-page");
    if (prevBtn) prevBtn.disabled = this.currentPage <= 1;
    if (nextBtn) nextBtn.disabled = this.currentPage >= totalPages;
  }
};