const SAVE_KEY = "legacy_tag_force_save_v1";

const GameState = {
  profile: {
    name: "Duelista",
    money: 1000,
    exp: 0,
    level: 1,
    day: 1,
    timeOfDay: "Manhã",
    decks: {
      principal: {
        main: [
          "MON_001", "MON_001", "MON_001",
          "MON_002", "MON_002", "MON_002",
          "MON_004", "MON_004", "MON_004",
          "MON_005", "MON_005", "MON_006",
          "MON_003", "MON_003", "SPELL_001",
          "SPELL_001", "SPELL_001", "TRAP_001",
          "TRAP_001", "TRAP_001", "MON_001",
          "MON_002", "MON_004", "MON_005",
          "MON_001", "MON_002", "MON_004",
          "SPELL_001", "TRAP_001", "MON_001",
          "MON_002", "MON_004", "MON_006",
          "MON_002", "MON_004", "MON_005",
          "SPELL_001", "TRAP_001", "MON_001",
          "MON_003"
        ],
        extra: ["EXTRA_001", "EXTRA_002"]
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