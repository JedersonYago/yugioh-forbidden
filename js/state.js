const SAVE_KEY = "legacy_tag_force_save_v2";

const GameState = {
  profile: {
    name: "Duelista",
    money: 1500,
    exp: 0,
    level: 1,
    day: 1,
    timeOfDay: "Manhã",
    decks: {
      principal: {
        main: [
          "MON_001", "MON_001", "MON_007", "MON_007", // Materiais de Fusão (Avian + Burstinatrix)
          "MON_002", "MON_002", "MON_002", // Clayman (Nível 4 para Xyz Utopia / Sincro)
          "MON_004", "MON_004", "MON_004", // Sincronizador Sucata (Nível 3 Regulador)
          "MON_005", "MON_005", "MON_006", "MON_003", // Tributos (Caveira, Mago Negro, Dragão Branco)
          "PEND_001", "PEND_001", "PEND_002", "PEND_002", // Escalas Pêndulo 1 e 8
          "RIT_001", "SPELL_RITUAL", // Ritual do Mago do Caos Negro
          "SPELL_FUSION", "SPELL_FUSION", // Polimerização
          "SPELL_001", "SPELL_002", "SPELL_002", "SPELL_003", "SPELL_003", // Buraco Negro, Reviver Monstro, Tufão
          "TRAP_001", "TRAP_001", "TRAP_002", // Força Espelho, Julgamento Solene
          "MON_001", "MON_002", "MON_004", "MON_007",
          "MON_002", "MON_004", "SPELL_002", "TRAP_001",
          "MON_001", "MON_002"
        ],
        extra: [
          "EXTRA_FUS_001",
          "EXTRA_001",
          "EXTRA_002",
          "EXTRA_XYZ_001",
          "EXTRA_LINK_001"
        ]
      }
    }
  },

  save() {
    localStorage.setItem(SAVE_KEY, JSON.stringify(this.profile));
  },

  load() {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    this.profile = JSON.parse(raw);
    return true;
  },

  hasSave() {
    return localStorage.getItem(SAVE_KEY) !== null;
  }
};