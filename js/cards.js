const CARDS_DB = {
  MON_001: {
    id: "MON_001",
    name: "Cavaleiro da Chama Eterna",
    type: "MONSTER",
    subtype: "NORMAL",
    attribute: "FOGO",
    race: "Guerreiro",
    level: 4,
    atk: 1800,
    def: 1200,
    archetype: "Chama Eterna",
    desc: "Um espadachim disciplinado da Academia cuja lâmina arde com a determinação do duelista."
  },
  MON_002: {
    id: "MON_002",
    name: "Guardião de Pedra Antigo",
    type: "MONSTER",
    subtype: "EFFECT",
    attribute: "TERRA",
    race: "Rocha",
    level: 4,
    atk: 800,
    def: 2000,
    archetype: "Guardião",
    desc: "[Efeito] Quando este card é Invocado por Invocação-Normal em Ataque: compre 1 card.",
    effect: { trigger: "ON_NORMAL_SUMMON", speed: 1, action: "DRAW", value: 1 }
  },
  MON_003: {
    id: "MON_003",
    name: "Dragão Soberano de Aço",
    type: "MONSTER",
    subtype: "EFFECT",
    attribute: "LUZ",
    race: "Dragão",
    level: 7,
    atk: 2600,
    def: 2100,
    archetype: "Soberano",
    desc: "Requer 2 Tributos. Quando Invocado por Invocação-Normal: destrua 1 monstro do oponente.",
    effect: { trigger: "ON_NORMAL_SUMMON", speed: 1, action: "DESTROY_ENEMY_MONSTER", value: 1 }
  },
  MON_004: {
    id: "MON_004",
    name: "Sincronizador Astral",
    type: "MONSTER",
    subtype: "TUNER",
    attribute: "VENTO",
    race: "Máquina",
    level: 3,
    atk: 1300,
    def: 900,
    archetype: "Astral",
    desc: "[Regulador] Usado junto com monstros não-Reguladores para realizar Invocações-Sincro."
  },
  MON_005: {
    id: "MON_005",
    name: "Paladino Solar",
    type: "MONSTER",
    subtype: "NORMAL",
    attribute: "LUZ",
    race: "Guerreiro",
    level: 6,
    atk: 2400,
    def: 1800,
    archetype: "Solar",
    desc: "Requer 1 Tributo. Um veterano lendário dos torneios da Academia."
  },
  EXTRA_001: {
    id: "EXTRA_001",
    name: "Dragão Sincro da Aurora",
    type: "MONSTER",
    subtype: "SYNCHRO",
    attribute: "LUZ",
    race: "Dragão",
    level: 7,
    atk: 2800,
    def: 2200,
    archetype: "Astral",
    desc: "1 Regulador (Nível 3) + 1 não-Regulador (Nível 4). Ao ser Invocado: ganhe 1000 LP.",
    effect: { trigger: "ON_SYNCHRO_SUMMON", speed: 1, action: "GAIN_LP", value: 1000 }
  },
  SPELL_001: {
    id: "SPELL_001",
    name: "Raio Purificador",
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
    name: "Barreira Espelhada Arcana",
    type: "TRAP",
    subtype: "NORMAL",
    attribute: "ARMADILHA",
    race: "Normal",
    level: 0,
    atk: 0,
    def: 0,
    archetype: "Universal",
    desc: "Quando um monstro do oponente atacar: destrua o monstro atacante.",
    effect: { trigger: "ON_ATTACK_DECLARED", speed: 2, action: "DESTROY_ATTACKER", value: 1 }
  }
};

function getTributosNecessarios(card) {
  if (card.type !== "MONSTER" || card.subtype === "SYNCHRO") return 0;
  if (card.level >= 7) return 2;
  if (card.level >= 5) return 1;
  return 0;
}