const SAVE_KEY = "legacy_tag_force_save_v3";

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
          "FIELD_MOUNTAIN", "FIELD_YAMI", "FIELD_UMI", // Cartas de Campo que mudam a arena!
          "MON_001", "MON_001", "MON_007", "MON_007",
          "MON_002", "MON_002", "MON_002",
          "MON_004", "MON_004", "MON_004",
          "MON_005", "MON_005", "MON_006", "MON_003",
          "PEND_001", "PEND_001", "PEND_002", "PEND_002",
          "RIT_001", "SPELL_RITUAL",
          "SPELL_FUSION", "SPELL_FUSION",
          "SPELL_001", "SPELL_002", "SPELL_002", "SPELL_003", "SPELL_003",
          "TRAP_001", "TRAP_001", "TRAP_002",
          "MON_001", "MON_002", "MON_004", "MON_007",
          "MON_005", "MON_006", "MON_003"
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