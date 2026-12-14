const CARDS_DB = {
  MON_001: {
    id: "MON_001",
    konamiId: 21844576, // Herói Elemental Avian
    name: "Herói Elemental Avian",
    type: "MONSTER",
    subtype: "NORMAL",
    attribute: "VENTO",
    race: "Guerreiro",
    level: 3,
    atk: 1000,
    def: 1000,
    archetype: "Herói Elemental",
    desc: "Um HERÓI Elemental alado que gira pelos céus e manipula o vento."
  },
  MON_002: {
    id: "MON_002",
    konamiId: 84327329, // Herói Elemental Clayman
    name: "Herói Elemental Clayman",
    type: "MONSTER",
    subtype: "EFFECT",
    attribute: "TERRA",
    race: "Guerreiro",
    level: 4,
    atk: 800,
    def: 2000,
    archetype: "Herói Elemental",
    desc: "[Efeito] Quando este card é Invocado por Invocação-Normal em Ataque: compre 1 card.",
    effect: { trigger: "ON_NORMAL_SUMMON", speed: 1, action: "DRAW", value: 1 }
  },
  MON_003: {
    id: "MON_003",
    konamiId: 89631139, // Dragão Branco de Olhos Azuis
    name: "Dragão Branco de Olhos Azuis",
    type: "MONSTER",
    subtype: "EFFECT",
    attribute: "LUZ",
    race: "Dragão",
    level: 8,
    atk: 3000,
    def: 2500,
    archetype: "Olhos Azuis",
    desc: "Requer 2 Tributos. Ao ser Invocado por Invocação-Normal: destrua 1 monstro do oponente.",
    effect: { trigger: "ON_NORMAL_SUMMON", speed: 1, action: "DESTROY_ENEMY_MONSTER", value: 1 }
  },
  MON_004: {
    id: "MON_004",
    konamiId: 63977008, // Sincronizador Sucata (Junk Synchron)
    name: "Sincronizador Sucata",
    type: "MONSTER",
    subtype: "TUNER",
    attribute: "TREVAS",
    race: "Máquina",
    level: 3,
    atk: 1300,
    def: 500,
    archetype: "Sincronizador",
    desc: "[Regulador] Usado junto com monstros não-Reguladores para realizar Invocações-Sincro."
  },
  MON_005: {
    id: "MON_005",
    konamiId: 70781052, // Caveira Invocada
    name: "Caveira Invocada",
    type: "MONSTER",
    subtype: "NORMAL",
    attribute: "TREVAS",
    race: "Demônio",
    level: 6,
    atk: 2500,
    def: 1200,
    archetype: "Arquidemônio",
    desc: "Requer 1 Tributo. Um demônio com poderes das trevas para confundir os inimigos."
  },
  MON_006: {
    id: "MON_006",
    konamiId: 46986414, // Mago Negro
    name: "Mago Negro",
    type: "MONSTER",
    subtype: "NORMAL",
    attribute: "TREVAS",
    race: "Mago",
    level: 7,
    atk: 2500,
    def: 2100,
    archetype: "Mago Negro",
    desc: "Requer 2 Tributos. O mago definitivo em termos de ataque e defesa."
  },
  EXTRA_001: {
    id: "EXTRA_001",
    konamiId: 73580471, // Dragão da Rosa Negra (Black Rose Dragon - Nível 7 Sincro)
    name: "Dragão da Rosa Negra",
    type: "MONSTER",
    subtype: "SYNCHRO",
    attribute: "FOGO",
    race: "Dragão",
    level: 7,
    atk: 2400,
    def: 1800,
    archetype: "Dragão Rosa",
    desc: "1 Regulador (Nível 3) + 1 não-Regulador (Nível 4). Ao ser Invocado: ganhe 1000 LP.",
    effect: { trigger: "ON_SYNCHRO_SUMMON", speed: 1, action: "GAIN_LP", value: 1000 }
  },
  EXTRA_002: {
    id: "EXTRA_002",
    konamiId: 44508094, // Dragão Poeira Estelar (Stardust Dragon - Nível 8 Sincro)
    name: "Dragão Poeira Estelar",
    type: "MONSTER",
    subtype: "SYNCHRO",
    attribute: "VENTO",
    race: "Dragão",
    level: 8,
    atk: 2500,
    def: 2000,
    archetype: "Poeira Estelar",
    desc: "1 Regulador + 1 ou mais monstros não-Reguladores. Ao ser Invocado: ganhe 1500 LP.",
    effect: { trigger: "ON_SYNCHRO_SUMMON", speed: 1, action: "GAIN_LP", value: 1500 }
  },
  SPELL_001: {
    id: "SPELL_001",
    konamiId: 53129443, // Buraco Negro (Dark Hole)
    name: "Buraco Negro",
    type: "SPELL",
    subtype: "NORMAL",
    attribute: "MAGIA",
    race: "Normal",
    level: 0,
    atk: 0,
    def: 0,
    archetype: "Universal",
    desc: "Destrua 1 monstro que seu oponente controla.",
    effect: { trigger: "ACTIVATE", speed: 1, action: "DESTROY_ENEMY_MONSTER", value: 1 }
  },
  TRAP_001: {
    id: "TRAP_001",
    konamiId: 44095762, // Força Espelho (Mirror Force)
    name: "Força Espelho",
    type: "TRAP",
    subtype: "NORMAL",
    attribute: "ARMADILHA",
    race: "Normal",
    level: 0,
    atk: 0,
    def: 0,
    archetype: "Universal",
    desc: "Quando um monstro do oponente declarar um ataque: destrua o monstro atacante.",
    effect: { trigger: "ON_ATTACK_DECLARED", speed: 2, action: "DESTROY_ATTACKER", value: 1 }
  }
};

function getTributosNecessarios(card) {
  if (card.type !== "MONSTER" || card.subtype === "SYNCHRO") return 0;
  if (card.level >= 7) return 2;
  if (card.level >= 5) return 1;
  return 0;
}

// Carrega as imagens oficiais recortadas via API do YGOPRODeck
async function carregarImagensOficiais() {
  const ids = Object.values(CARDS_DB).map(c => c.konamiId).join(",");
  try {
    const resp = await fetch(`https://db.ygoprodeck.com/api/v7/cardinfo.php?id=${ids}&language=pt`);
    const json = await resp.json();
    if (!json.data) return;

    const mapPorKonamiId = {};
    json.data.forEach(item => {
      mapPorKonamiId[item.id] = item;
    });

    Object.values(CARDS_DB).forEach(card => {
      const apiCard = mapPorKonamiId[card.konamiId];
      if (apiCard && apiCard.card_images && apiCard.card_images.length > 0) {
        card.imageCropped = apiCard.card_images[0].image_url_cropped;
        card.imageFull = apiCard.card_images[0].image_url;
        if (apiCard.name) card.name = apiCard.name;
      }
    });
    console.log("Imagens oficiais carregadas com sucesso!");
  } catch (err) {
    console.warn("Modo offline: usando artes vetoriais de fallback.", err);
  }
}