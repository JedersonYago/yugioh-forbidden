const BOOSTER_PACKS = [
  {
    id: "PACK_ACADEMY",
    name: "Pacote Clássico do Palácio",
    price: 300,
    emblem: "🏛️",
    gradient: "linear-gradient(155deg, #0077b6, #023e8a)",
    desc: "Guardião Celta, Elfa Mística, Dragão Bebê, Mago do Tempo, Dian Keto e Magias de Campo.",
    pool: [
      { id: "MON_CELTIC", rarity: "COMUM", weight: 24 },
      { id: "MON_ELF", rarity: "COMUM", weight: 24 },
      { id: "MON_BABY_DRAGON", rarity: "COMUM", weight: 22 },
      { id: "MON_TIME_WIZARD", rarity: "RARA", weight: 18 },
      { id: "MON_AXE_RAIDER", rarity: "RARA", weight: 18 },
      { id: "SPELL_DIANKETO", rarity: "COMUM", weight: 20 },
      { id: "FIELD_UMI", rarity: "COMUM", weight: 15 },
      { id: "FIELD_MOUNTAIN", rarity: "COMUM", weight: 15 },
      { id: "FIELD_YAMI", rarity: "COMUM", weight: 15 },
      { id: "EXTRA_FLAME_SWORDSMAN", rarity: "ULTRA_RARA", weight: 6 }
    ]
  },
  {
    id: "PACK_LEGENDS",
    name: "Lendas de Seto, Jono & Yami",
    price: 550,
    emblem: "🐉",
    gradient: "linear-gradient(155deg, #9d4edd, #3c096c)",
    desc: "Dragão Branco, Dragão Negro de Olhos Vermelhos, Pequena Maga Negra, Saqueador Vorse e Fusões!",
    pool: [
      { id: "MON_VORSE_RAIDER", rarity: "RARA", weight: 22 },
      { id: "MON_LA_JINN", rarity: "COMUM", weight: 25 },
      { id: "MON_DARK_MAGICIAN_GIRL", rarity: "SUPER_RARA", weight: 14 },
      { id: "MON_RED_EYES", rarity: "SUPER_RARA", weight: 12 },
      { id: "MON_003", rarity: "ULTRA_RARA", weight: 8 },
      { id: "MON_006", rarity: "SUPER_RARA", weight: 12 },
      { id: "SPELL_FUSION", rarity: "RARA", weight: 18 },
      { id: "EXTRA_METEOR_BLACK", rarity: "ULTRA_RARA", weight: 5 },
      { id: "EXTRA_BEUD", rarity: "ULTRA_RARA", weight: 4 }
    ]
  },
  {
    id: "PACK_ELEMENTAL_TEMPLES",
    name: "Templos Elementais & Labirinto",
    price: 650,
    emblem: "⚡",
    gradient: "linear-gradient(155deg, #17a37d, #083d2e)",
    desc: "Dragão do Trovão de Duas Cabeças, Parede Labirinto, Sanga, Kazejin, Suijin e Guardião do Portão.",
    pool: [
      { id: "MON_THUNDER_DRAGON", rarity: "COMUM", weight: 26 },
      { id: "MON_CURSE_DRAGON", rarity: "RARA", weight: 20 },
      { id: "MON_7COLOR_FISH", rarity: "COMUM", weight: 24 },
      { id: "MON_LABYRINTH_WALL", rarity: "RARA", weight: 18 },
      { id: "MON_SANGA", rarity: "SUPER_RARA", weight: 12 },
      { id: "MON_KAZEJIN", rarity: "SUPER_RARA", weight: 12 },
      { id: "MON_SUIJIN", rarity: "SUPER_RARA", weight: 12 },
      { id: "EXTRA_TWIN_THUNDER", rarity: "ULTRA_RARA", weight: 7 },
      { id: "MON_GATE_GUARDIAN", rarity: "ULTRA_RARA", weight: 5 }
    ]
  },
  {
    id: "PACK_FORBIDDEN_RELICS",
    name: "Relíquias Proibidas de DarkNite",
    price: 850,
    emblem: "🌌",
    gradient: "linear-gradient(155deg, #c9184a, #590d22)",
    desc: "Cards proibidos e supremos: Raigeki, Pote da Ganância, Reviver Monstro, Julgamento Solene e Xyz/Link.",
    pool: [
      { id: "SPELL_003", rarity: "RARA", weight: 20 },
      { id: "SPELL_001", rarity: "SUPER_RARA", weight: 14 },
      { id: "SPELL_POT_GREED", rarity: "ULTRA_RARA", weight: 6 },
      { id: "SPELL_RAIGEKI", rarity: "ULTRA_RARA", weight: 5 },
      { id: "SPELL_002", rarity: "ULTRA_RARA", weight: 7 },
      { id: "TRAP_002", rarity: "ULTRA_RARA", weight: 6 },
      { id: "EXTRA_XYZ_001", rarity: "ULTRA_RARA", weight: 7 },
      { id: "EXTRA_LINK_001", rarity: "ULTRA_RARA", weight: 7 }
    ]
  }
];

const Shop = {
  currentPulledCards: [],

  open() {
    GameState.ensureTrunkInitialized();
    this.render();
  },

  render() {
    const dpEl = document.getElementById("shop-dp-balance");
    const pctEl = document.getElementById("shop-collection-pct");
    const grid = document.getElementById("shop-packs-grid");
    if (!grid) return;

    if (dpEl) dpEl.innerText = `${GameState.profile.money} DP`;

    const totalCatalog = Object.keys(CARDS_DB).length;
    const ownedUnique = Object.keys(CARDS_DB).filter(id => GameState.getOwnedCount(id) > 0).length;
    const pct = Math.round((ownedUnique / totalCatalog) * 100);
    if (pctEl) pctEl.innerText = `${pct}% (${ownedUnique}/${totalCatalog})`;

    grid.innerHTML = "";
    BOOSTER_PACKS.forEach(pack => {
      const canAfford = GameState.profile.money >= pack.price;
      const cardDiv = document.createElement("div");
      cardDiv.className = "booster-pack-card";
      cardDiv.innerHTML = `
        <div class="pack-foil-art" style="background: ${pack.gradient};">
          <div class="pack-foil-header">TAG FORCE BOOSTER</div>
          <div class="pack-foil-emblem">${pack.emblem}</div>
          <div class="pack-foil-footer">5 CARDS / PACK</div>
        </div>
        <div class="pack-title">${pack.name}</div>
        <div class="pack-desc">${pack.desc}</div>
        <div class="pack-price-tag">${pack.price} DP</div>
        <button class="btn-primary" style="width:100%;" ${canAfford ? "" : "disabled"} onclick="Shop.comprarPacote('${pack.id}')">
          ${canAfford ? "COMPRAR PACOTE" : "DP INSUFICIENTE"}
        </button>
      `;
      grid.appendChild(cardDiv);
    });
  },

  sortearCartaDoPool(pool) {
    const totalWeight = pool.reduce((acc, item) => acc + item.weight, 0);
    let roll = Math.random() * totalWeight;
    for (const item of pool) {
      roll -= item.weight;
      if (roll <= 0) return item;
    }
    return pool[0];
  },

  comprarPacote(packId) {
    const pack = BOOSTER_PACKS.find(p => p.id === packId);
    if (!pack) return;

    if (GameState.profile.money < pack.price) {
      document.getElementById("shop-feedback-msg").innerText = "DP insuficiente! Vença duelos para acumular mais pontos.";
      return;
    }

    SoundFX.init();
    SoundFX.playSpellTrap();

    GameState.profile.money -= pack.price;
    this.currentPulledCards = [];

    for (let i = 0; i < 5; i++) {
      const pulled = this.sortearCartaDoPool(pack.pool);
      GameState.addCardToTrunk(pulled.id, 1);
      this.currentPulledCards.push({
        card: CARDS_DB[pulled.id],
        rarity: pulled.rarity,
        revealed: false
      });
    }

    GameState.save();
    this.render();
    this.abrirModalRevelacao(pack.name);
  },

  abrirModalRevelacao(packName) {
    const modal = document.getElementById("pack-reveal-modal");
    document.getElementById("pack-reveal-title").innerText = packName.toUpperCase();
    this.renderizarCartasRevelacao();
    modal.classList.remove("hidden");
  },

  renderizarCartasRevelacao() {
    const container = document.getElementById("pack-reveal-cards");
    container.innerHTML = "";

    this.currentPulledCards.forEach(entry => {
      const slot = document.createElement("div");
      slot.className = "reveal-slot";

      if (!entry.revealed) {
        const back = document.createElement("div");
        back.className = "reveal-card-back";
        back.innerText = "REVELAR";
        back.onclick = () => {
          SoundFX.playDraw();
          entry.revealed = true;
          this.renderizarCartasRevelacao();
        };
        slot.appendChild(back);
        const qBadge = document.createElement("span");
        qBadge.className = "rarity-label rarity-COMUM";
        qBadge.innerText = "???";
        slot.appendChild(qBadge);
      } else {
        const c = entry.card;
        const cardEl = DeckEditor.criarMiniCarta(c);
        cardEl.style.width = "92px";
        cardEl.style.height = "126px";
        cardEl.classList.add("anim-draw");
        slot.appendChild(cardEl);

        const badge = document.createElement("span");
        badge.className = `rarity-label rarity-${entry.rarity}`;
        badge.innerText = entry.rarity.replace("_", " ");
        slot.appendChild(badge);
      }

      container.appendChild(slot);
    });
  },

  revelarTodos() {
    SoundFX.playSynchro();
    this.currentPulledCards.forEach(e => { e.revealed = true; });
    this.renderizarCartasRevelacao();
  },

  fecharModalPacote() {
    document.getElementById("pack-reveal-modal").classList.add("hidden");
    document.getElementById("shop-feedback-msg").innerText = "Cards adicionados ao seu Baú! Acesse o Editor de Decks para equipá-los.";
  }
};