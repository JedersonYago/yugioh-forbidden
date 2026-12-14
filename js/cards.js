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
      {
        trigger: "ON_NORMAL_SUMMON",
        speed: 1,
        optional: true,
        targetType: "NONE",
        action: "DRAW",
        value: 1
      }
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
    desc: "Este dragão lendário é uma poderosa máquina de destruição. Praticamente invencível, muito poucos enfrentaram esta magnífica criatura e viveram para contar a história.",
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
      {
        trigger: "ON_NORMAL_SUMMON",
        speed: 1,
        optional: true,
        targetType: "GY_MONSTER_LV3_OR_LESS",
        action: "SPECIAL_SUMMON_FROM_GY",
        position: "DEF"
      }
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
    desc: "Um demônio com poderes das trevas para confundir os inimigos. Entre os monstros do tipo Demônio, é dos mais fortes.",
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
    desc: "1 Regulador + 1 ou mais monstros não-Reguladores. Quando este card for Invocado por Invocação-Sincro: você pode destruir todos os cards no campo.",
    effects: [
      {
        trigger: "ON_SYNCHRO_SUMMON",
        speed: 1,
        optional: true,
        targetType: "NONE",
        action: "DESTROY_ALL_FIELD"
      }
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
      {
        trigger: "IGNITION",
        speed: 1,
        optional: true,
        targetType: "NONE",
        action: "GAIN_LP",
        value: 1000
      }
    ]
  },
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
      {
        trigger: "ACTIVATE",
        speed: 1,
        targetType: "NONE",
        action: "DESTROY_ALL_MONSTERS"
      }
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
      {
        trigger: "ACTIVATE",
        speed: 1,
        targetType: "ANY_GY_MONSTER",
        action: "SPECIAL_SUMMON_FROM_GY",
        position: "ATK"
      }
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
      {
        trigger: "ACTIVATE",
        speed: 2,
        targetType: "FIELD_ST",
        action: "DESTROY_TARGET_ST"
      }
    ]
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
      {
        trigger: "ON_ATTACK_DECLARED",
        speed: 2,
        targetType: "NONE",
        action: "DESTROY_OPPONENT_ATK_MONSTERS"
      }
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
    desc: "Quando um ou mais monstros seriam Invocados, OU um Card de Magia/Armadilha for ativado: pague metade dos seus PV; negue a Invocação ou ativação e, se isso acontecer, destrua esse card.",
    effects: [
      {
        trigger: "ON_CHAIN_LINK",
        speed: 3,
        cost: "HALF_LP",
        targetType: "LAST_CHAIN_LINK",
        action: "NEGATE_AND_DESTROY"
      }
    ]
  }
};

function getTributosNecessarios(card) {
  if (card.type !== "MONSTER") return 0;
  if (["FUSION", "SYNCHRO", "XYZ", "LINK"].includes(card.subtype)) return 0;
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