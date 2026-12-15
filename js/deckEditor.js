const DeckEditor = {
  workingMain: [],
  workingExtra: [],
  currentFilter: "ALL",

  open() {
    GameState.ensureTrunkInitialized();
    const saved = GameState.profile.decks.principal;
    this.workingMain = [...saved.main];
    this.workingExtra = [...saved.extra];
    this.currentFilter = "ALL";

    document.querySelectorAll(".filter-tab").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.filter === "ALL");
    });

    this.setMensagem("Clique em um card do Baú para adicionar ao Deck ou no Deck para remover.", "#00e5ff");
    this.render();
  },

  setMensagem(texto, cor = "#00e5ff") {
    const el = document.getElementById("editor-status-msg");
    if (el) {
      el.innerText = texto;
      el.style.color = cor;
    }
  },

  setFiltro(filtro, btnEl) {
    this.currentFilter = filtro;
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

    const owned = GameState.getOwnedCount(cardId);
    const inDeck = this.contarNoDeckAtual(cardId);

    if (inDeck >= owned) {
      this.setMensagem(`Você possui apenas ${owned} cópia(s) de ${card.name} no Baú! Compre mais na Loja.`, "#ff6b8b");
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

    // Atualiza contadores e status de validade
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

    // Renderiza Baú (Trunk) com filtros
    const searchVal = (document.getElementById("trunk-search-input")?.value || "").toLowerCase().trim();
    const trunkObj = GameState.profile.trunk || {};
    let totalOwned = 0;
    trunkGrid.innerHTML = "";

    Object.keys(CARDS_DB).forEach(cardId => {
      const owned = trunkObj[cardId] || 0;
      if (owned <= 0) return;
      totalOwned += owned;

      const card = CARDS_DB[cardId];
      const isExtra = this.isExtraDeckCard(card);

      if (this.currentFilter === "EXTRA" && !isExtra) return;
      if (this.currentFilter === "MONSTER" && (card.type !== "MONSTER" || isExtra)) return;
      if (this.currentFilter === "SPELL" && card.type !== "SPELL") return;
      if (this.currentFilter === "TRAP" && card.type !== "TRAP") return;

      if (searchVal && !card.name.toLowerCase().includes(searchVal) && !card.desc.toLowerCase().includes(searchVal)) {
        return;
      }

      const inDeck = this.contarNoDeckAtual(cardId);
      const available = owned - inDeck;
      const el = this.criarMiniCarta(card, `${available}/${owned}`);
      if (available <= 0 || inDeck >= 3) el.style.opacity = "0.45";
      el.onclick = () => this.adicionarCard(cardId);
      trunkGrid.appendChild(el);
    });

    document.getElementById("editor-trunk-total").innerText = `${totalOwned} CARDS NO BAÚ`;
  }
};