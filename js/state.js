const SAVE_KEY = "legacy_tag_force_save_v3";

const GameState = {
  profile: {
    name: "Duelista",
    money: 1500,
    exp: 0,
    level: 1,
    day: 1,
    timeOfDay: "Manhã",
    trunk: null,
    campaign: {
      unlockedIndex: 0,
      defeatedIds: [],
      winsByStage: {}
    },
    decks: {
      principal: {
        main: [
          "FIELD_MOUNTAIN", "FIELD_YAMI", "FIELD_UMI",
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

  ensureTrunkInitialized() {
    if (!this.profile.trunk) {
      this.profile.trunk = {};
      const deck = this.profile.decks.principal;
      [...deck.main, ...deck.extra].forEach(cardId => {
        this.profile.trunk[cardId] = (this.profile.trunk[cardId] || 0) + 1;
      });
      this.save();
    }
  },

  ensureCampaignInitialized() {
    if (!this.profile.campaign) {
      this.profile.campaign = {
        unlockedIndex: 0,
        defeatedIds: [],
        winsByStage: {}
      };
      this.save();
    }
  },

  getOwnedCount(cardId) {
    this.ensureTrunkInitialized();
    return this.profile.trunk[cardId] || 0;
  },

  addCardToTrunk(cardId, qty = 1) {
    this.ensureTrunkInitialized();
    this.profile.trunk[cardId] = (this.profile.trunk[cardId] || 0) + qty;
  },

  save() {
    localStorage.setItem(SAVE_KEY, JSON.stringify(this.profile));
  },

  load() {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    this.profile = JSON.parse(raw);
    this.ensureTrunkInitialized();
    this.ensureCampaignInitialized();
    return true;
  },

  hasSave() {
    return localStorage.getItem(SAVE_KEY) !== null;
  }
};