const CARDS_DB = {
  MON_001: {
    id: "MON_001",
    konamiId: 21844576,
    name: "Herói Elemental Avian",
    type: "MONSTER",
    subtype: "NORMAL",
    attribute: "VENTO",
    race: "Guerreiro",
    level: 3,
    atk: 1000,
    def: 1000,
    archetype: "Herói Elemental",
    desc: "Um HERÓI Elemental alado que gira pelos céus e manipula o vento.",
    effects: []
  },
  MON_002: {
    id: "MON_002",
    konamiId: 84327329,
    name: "Herói Elemental Clayman",
    type: "MONSTER",
    subtype: "EFFECT",
    attribute: "TERRA",
    race: "Guerreiro",
    level: 4,
    atk: 800,
    def: 2000,
    archetype: "Herói Elemental",
    desc: "Quando este card é Invocado por Invocação-Normal em Ataque: compre 1 card.",
    effects: [
      { trigger: "ON_NORMAL_SUMMON", speed: 1, optional: true, targetType: "NONE", action: "DRAW", value: 1 }
    ]
  },
  MON_003: {
    id: "MON_003",
    konamiId: 89631139,
    name: "Dragão Branco de Olhos Azuis",
    type: "MONSTER",
    subtype: "NORMAL",
    attribute: "LUZ",
    race: "Dragão",
    level: 8,
    atk: 3000,
    def: 2500,
    archetype: "Olhos Azuis",
    desc: "Este dragão lendário é uma poderosa máquina de destruição.",
    effects: []
  },
  MON_004: {
    id: "MON_004",
    konamiId: 63977008,
    name: "Sincronizador Sucata",
    type: "MONSTER",
    subtype: "TUNER",
    attribute: "TREVAS",
    race: "Máquina",
    level: 3,
    atk: 1300,
    def: 500,
    archetype: "Sincronizador",
    desc: "[Regulador] Quando este card for Invocado por Invocação-Normal: você pode escolher 1 monstro de Nível 3 ou menos no seu Cemitério; Invoque-o por Invocação-Especial em Posição de Defesa.",
    effects: [
      { trigger: "ON_NORMAL_SUMMON", speed: 1, optional: true, targetType: "GY_MONSTER_LV3_OR_LESS", action: "SPECIAL_SUMMON_FROM_GY", position: "DEF" }
    ]
  },
  MON_005: {
    id: "MON_005",
    konamiId: 70781052,
    name: "Caveira Invocada",
    type: "MONSTER",
    subtype: "NORMAL",
    attribute: "TREVAS",
    race: "Demônio",
    level: 6,
    atk: 2500,
    def: 1200,
    archetype: "Arquidemônio",
    desc: "Um demônio com poderes das trevas para confundir os inimigos.",
    effects: []
  },
  MON_006: {
    id: "MON_006",
    konamiId: 46986414,
    name: "Mago Negro",
    type: "MONSTER",
    subtype: "NORMAL",
    attribute: "TREVAS",
    race: "Mago",
    level: 7,
    atk: 2500,
    def: 2100,
    archetype: "Mago Negro",
    desc: "O mago definitivo em termos de ataque e defesa.",
    effects: []
  },
  MON_007: {
    id: "MON_007",
    konamiId: 58932615,
    name: "Herói Elemental Burstinatrix",
    type: "MONSTER",
    subtype: "NORMAL",
    attribute: "FOGO",
    race: "Guerreiro",
    level: 3,
    atk: 1200,
    def: 800,
    archetype: "Herói Elemental",
    desc: "Uma manipuladora de chamas que é a única mulher entre os HERÓIS Elementais.",
    effects: []
  },
  // MONSTROS PÊNDULO
  PEND_001: {
    id: "PEND_001",
    konamiId: 94415058,
    name: "Mago Observador das Estrelas",
    type: "MONSTER",
    subtype: "PENDULUM",
    attribute: "TREVAS",
    race: "Mago",
    level: 5,
    pendulumScale: 1,
    atk: 1200,
    def: 2400,
    archetype: "Mago",
    desc: "[Escala Pêndulo 1] Pode ser ativado como Magia na Zona 1 para permitir Invocação-Pêndulo.",
    effects: []
  },
  PEND_002: {
    id: "PEND_002",
    konamiId: 20409757,
    name: "Mago Observador do Tempo",
    type: "MONSTER",
    subtype: "PENDULUM",
    attribute: "TREVAS",
    race: "Mago",
    level: 3,
    pendulumScale: 8,
    atk: 1200,
    def: 600,
    archetype: "Mago",
    desc: "[Escala Pêndulo 8] Pode ser ativado como Magia na Zona 5 para permitir Invocação-Pêndulo.",
    effects: []
  },
  // MONSTRO DE RITUAL
  RIT_001: {
    id: "RIT_001",
    konamiId: 30208479,
    name: "Mago do Caos Negro",
    type: "MONSTER",
    subtype: "RITUAL",
    attribute: "TREVAS",
    race: "Mago",
    level: 8,
    atk: 2800,
    def: 2600,
    archetype: "Caos",
    desc: "Você pode Invocar este card por Invocação-Ritual com 'Ritual da Magia Negra' oferecendo monstros cuja soma dos Níveis seja 8 ou mais.",
    effects: []
  },
  // EXTRA DECK: FUSÃO, SINCRO, XYZ E LINK
  EXTRA_FUS_001: {
    id: "EXTRA_FUS_001",
    konamiId: 35809262,
    name: "HERÓI Elemental Homem-Alado das Chamas",
    type: "MONSTER",
    subtype: "FUSION",
    attribute: "VENTO",
    race: "Guerreiro",
    level: 6,
    atk: 2100,
    def: 1200,
    archetype: "Herói Elemental",
    fusionMaterials: ["MON_001", "MON_007"], // Avian + Burstinatrix
    desc: "'Herói Elemental Avian' + 'Herói Elemental Burstinatrix'. Deve ser Invocado por Invocação-Fusão.",
    effects: []
  },
  EXTRA_001: {
    id: "EXTRA_001",
    konamiId: 73580471,
    name: "Dragão da Rosa Negra",
    type: "MONSTER",
    subtype: "SYNCHRO",
    attribute: "FOGO",
    race: "Dragão",
    level: 7,
    atk: 2400,
    def: 1800,
    archetype: "Dragão Rosa",
    desc: "1 Regulador + 1 ou mais monstros não-Reguladores. Quando Invocado por Invocação-Sincro: destrua todos os outros cards no campo.",
    effects: [
      { trigger: "ON_SYNCHRO_SUMMON", speed: 1, optional: true, targetType: "NONE", action: "DESTROY_ALL_FIELD" }
    ]
  },
  EXTRA_002: {
    id: "EXTRA_002",
    konamiId: 44508094,
    name: "Dragão Poeira Estelar",
    type: "MONSTER",
    subtype: "SYNCHRO",
    attribute: "VENTO",
    race: "Dragão",
    level: 8,
    atk: 2500,
    def: 2000,
    archetype: "Poeira Estelar",
    desc: "1 Regulador + 1 ou mais monstros não-Reguladores. Uma vez por turno: você pode ganhar 1000 LP.",
    effects: [
      { trigger: "IGNITION", speed: 1, optional: true, targetType: "NONE", action: "GAIN_LP", value: 1000 }
    ]
  },
  EXTRA_XYZ_001: {
    id: "EXTRA_XYZ_001",
    konamiId: 84013237,
    name: "Número 39: Utopia",
    type: "MONSTER",
    subtype: "XYZ",
    attribute: "LUZ",
    race: "Guerreiro",
    level: 4, // Rank 4
    xyzRank: 4,
    xyzCount: 2,
    atk: 2500,
    def: 2000,
    archetype: "Utopia",
    desc: "2 monstros de Nível 4. Você pode desanexar 1 Matéria Xyz deste card; este card ganha 500 de ATK e você ganha 500 LP.",
    effects: [
      { trigger: "IGNITION", speed: 1, cost: "DETACH_XYZ", targetType: "NONE", action: "XYZ_BOOST", value: 500 }
    ]
  },
  EXTRA_LINK_001: {
    id: "EXTRA_LINK_001",
    konamiId: 1861629,
    name: "Decodificador Transmissor",
    type: "MONSTER",
    subtype: "LINK",
    attribute: "TREVAS",
    race: "Ciberso",
    level: 3, // Link-3
    linkRating: 3,
    linkMaterialsCount: 2, // 2+ monstros de Efeito (simplificado para 2+ monstros no campo)
    atk: 2300,
    def: 0,
    archetype: "Codificar",
    desc: "Link-3 (2+ monstros). Ganha 500 de ATK para cada monstro que você controla.",
    effects: []
  },
  // MAGIAS E ARMADILHAS
  SPELL_001: {
    id: "SPELL_001",
    konamiId: 53129443,
    name: "Buraco Negro",
    type: "SPELL",
    subtype: "NORMAL",
    attribute: "MAGIA",
    race: "Normal",
    level: 0,
    atk: 0,
    def: 0,
    archetype: "Universal",
    desc: "Destrua todos os monstros no campo.",
    effects: [
      { trigger: "ACTIVATE", speed: 1, targetType: "NONE", action: "DESTROY_ALL_MONSTERS" }
    ]
  },
  SPELL_002: {
    id: "SPELL_002",
    konamiId: 83764718,
    name: "Reviver Monstro",
    type: "SPELL",
    subtype: "NORMAL",
    attribute: "MAGIA",
    race: "Normal",
    level: 0,
    atk: 0,
    def: 0,
    archetype: "Universal",
    desc: "Escolha 1 monstro em qualquer Cemitério; Invoque-o por Invocação-Especial.",
    effects: [
      { trigger: "ACTIVATE", speed: 1, targetType: "ANY_GY_MONSTER", action: "SPECIAL_SUMMON_FROM_GY", position: "ATK" }
    ]
  },
  SPELL_003: {
    id: "SPELL_003",
    konamiId: 5318639,
    name: "Tufão Espacial Místico",
    type: "SPELL",
    subtype: "QUICK_PLAY",
    attribute: "MAGIA",
    race: "Rápida",
    level: 0,
    atk: 0,
    def: 0,
    archetype: "Universal",
    desc: "Escolha 1 Magia/Armadilha no campo; destrua o alvo.",
    effects: [
      { trigger: "ACTIVATE", speed: 2, targetType: "FIELD_ST", action: "DESTROY_TARGET_ST" }
    ]
  },
  SPELL_FUSION: {
    id: "SPELL_FUSION",
    konamiId: 24094653,
    name: "Polimerização",
    type: "SPELL",
    subtype: "NORMAL",
    attribute: "MAGIA",
    race: "Normal",
    level: 0,
    atk: 0,
    def: 0,
    archetype: "Fusão",
    desc: "Invoque por Invocação-Fusão 1 Monstro de Fusão do seu Deck Adicional, usando monstros da sua mão ou do campo como Matérias de Fusão.",
    effects: [
      { trigger: "ACTIVATE", speed: 1, targetType: "FUSION_EXTRA", action: "PERFORM_FUSION" }
    ]
  },
  SPELL_RITUAL: {
    id: "SPELL_RITUAL",
    konamiId: 76792184,
    name: "Ritual da Magia Negra",
    type: "SPELL",
    subtype: "RITUAL",
    attribute: "MAGIA",
    race: "Ritual",
    level: 0,
    atk: 0,
    def: 0,
    archetype: "Caos",
    desc: "Este card é usado para Invocar por Invocação-Ritual 'Mago do Caos Negro' da sua mão oferecendo monstros da sua mão ou campo cuja soma dos Níveis seja 8 ou mais.",
    effects: [
      { trigger: "ACTIVATE", speed: 1, targetType: "NONE", action: "PERFORM_RITUAL" }
    ]
  },

  FIELD_UMI: {
    id: "FIELD_UMI",
    konamiId: 22702055,
    name: "Umi",
    type: "SPELL",
    subtype: "FIELD",
    attribute: "MAGIA",
    race: "Campo",
    level: 0,
    atk: 0,
    def: 0,
    fieldTheme: "field-theme-umi",
    archetype: "Oceano",
    desc: "[Magia de Campo] Transforma o campo em Oceano! Aumenta em 200 o ATK e a DEF de todos os monstros Peixe, Serpente Marinha, Trovão e Aqua, e diminui em 200 o ATK e a DEF de Máquina e Piro.",
    effects: [{ trigger: "ACTIVATE", speed: 1, action: "ACTIVATE_FIELD_SPELL" }]
  },
  FIELD_MOUNTAIN: {
    id: "FIELD_MOUNTAIN",
    konamiId: 50913601,
    name: "Montanha",
    type: "SPELL",
    subtype: "FIELD",
    attribute: "MAGIA",
    race: "Campo",
    level: 0,
    atk: 0,
    def: 0,
    fieldTheme: "field-theme-mountain",
    archetype: "Montanha",
    desc: "[Magia de Campo] Transforma o campo em Montanha! Aumenta em 200 o ATK e a DEF de todos os monstros Dragão, Besta Alada e Trovão.",
    effects: [{ trigger: "ACTIVATE", speed: 1, action: "ACTIVATE_FIELD_SPELL" }]
  },
  FIELD_YAMI: {
    id: "FIELD_YAMI",
    konamiId: 59197169,
    name: "Yami",
    type: "SPELL",
    subtype: "FIELD",
    attribute: "MAGIA",
    race: "Campo",
    level: 0,
    atk: 0,
    def: 0,
    fieldTheme: "field-theme-yami",
    archetype: "Trevas",
    desc: "[Magia de Campo] Envolve o campo em Trevas! Aumenta em 200 o ATK e a DEF de todos os monstros Demônio e Mago, e diminui em 200 o ATK e a DEF de Fada.",
    effects: [{ trigger: "ACTIVATE", speed: 1, action: "ACTIVATE_FIELD_SPELL" }]
  },
  
  TRAP_001: {
    id: "TRAP_001",
    konamiId: 44095762,
    name: "Força Espelho",
    type: "TRAP",
    subtype: "NORMAL",
    attribute: "ARMADILHA",
    race: "Normal",
    level: 0,
    atk: 0,
    def: 0,
    archetype: "Universal",
    desc: "Quando um monstro do oponente declarar um ataque: destrua todos os monstros em Posição de Ataque que seu oponente controla.",
    effects: [
      { trigger: "ON_ATTACK_DECLARED", speed: 2, targetType: "NONE", action: "DESTROY_OPPONENT_ATK_MONSTERS" }
    ]
  },
  TRAP_002: {
    id: "TRAP_002",
    konamiId: 41420027,
    name: "Julgamento Solene",
    type: "TRAP",
    subtype: "COUNTER",
    attribute: "ARMADILHA",
    race: "Resposta",
    level: 0,
    atk: 0,
    def: 0,
    archetype: "Universal",
    desc: "Quando um card for ativado: pague metade dos seus PV; negue a ativação e destrua esse card.",
    effects: [
      { trigger: "ON_CHAIN_LINK", speed: 3, cost: "HALF_LP", targetType: "LAST_CHAIN_LINK", action: "NEGATE_AND_DESTROY" }
    ]
  }
};

function getTributosNecessarios(card) {
  if (card.type !== "MONSTER") return 0;
  if (["FUSION", "SYNCHRO", "XYZ", "LINK", "RITUAL"].includes(card.subtype)) return 0;
  if (card.level >= 7) return 2;
  if (card.level >= 5) return 1;
  return 0;
}

async function carregarImagensOficiais() {
  const ids = Object.values(CARDS_DB).map(c => c.konamiId).join(",");
  try {
    const resp = await fetch(`https://db.ygoprodeck.com/api/v7/cardinfo.php?id=${ids}&language=pt`);
    const json = await resp.json();
    if (!json.data) return;

    const mapPorKonamiId = {};
    json.data.forEach(item => { mapPorKonamiId[item.id] = item; });

    Object.values(CARDS_DB).forEach(card => {
      const apiCard = mapPorKonamiId[card.konamiId];
      if (apiCard && apiCard.card_images && apiCard.card_images.length > 0) {
        card.imageCropped = apiCard.card_images[0].image_url_cropped;
        card.imageFull = apiCard.card_images[0].image_url;
        if (apiCard.name) card.name = apiCard.name;
      }
    });
  } catch (err) {
    console.warn("Modo offline: usando artes vetoriais de fallback.", err);
  }
}