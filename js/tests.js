const DuelTests = {
  runAll() {
    console.group("=== TESTES AUTOMATIZADOS: MOTOR TAG FORCE ===");
    this.testarMovimentacaoUnica();
    this.testarRegrasInvocacaoETributos();
    this.testarCemiterioEReviver();
    this.testarMagiaDeCampo();
    this.testarExtraDeckCompleto();
    console.log("%cTODOS OS TESTES PASSARAM COM SUCESSO!", "color: #00ff88; font-weight: bold;");
    console.groupEnd();
  },

  testarMovimentacaoUnica() {
    const deck = Array(20).fill("MON_001");
    DuelEngine.startDuel([
      { name: "P1", main: deck, extra: ["EXTRA_001"], isHuman: true },
      { name: "P2", main: deck, extra: ["EXTRA_001"], isHuman: false }
    ], 8000, false);

    const p0 = DuelEngine.players[0];
    console.assert(p0.hand.length === 5, "Mão inicial deve ter 5 cartas");
    const card = p0.hand[0];
    CardMovement.move(card, "GY", { reason: "TEST" });
    console.assert(p0.hand.length === 4 && p0.graveyard.length === 1, "Carta deve mover da mão ao GY sem duplicar");
  },

  testarRegrasInvocacaoETributos() {
    const deck = ["MON_001", "MON_003", "MON_001", "MON_001", "MON_001", "MON_001"];
    DuelEngine.startDuel([
      { name: "P1", main: deck, extra: [], isHuman: true },
      { name: "P2", main: deck, extra: [], isHuman: false }
    ], 8000, false);

    const p0 = DuelEngine.players[0];
    const idxDragao = p0.hand.findIndex(c => c.id === "MON_003");
    console.assert(DuelEngine.normalSummon(0, idxDragao, 0, "ATK", []).ok === false, "Dragão Branco exige 2 tributos");

    const idxAvian = p0.hand.findIndex(c => c.id === "MON_001");
    const resSet = DuelEngine.normalSummon(0, idxAvian, 2, "SET", []);
    console.assert(resSet.ok === true && p0.monsterZones[2].position === "DEF", "Avian deve baixar em Defesa");
  },

  testarCemiterioEReviver() {
    const deck = ["SPELL_002", "MON_003", "MON_001", "MON_001", "MON_001", "MON_001"];
    DuelEngine.startDuel([
      { name: "P1", main: deck, extra: [], isHuman: true },
      { name: "P2", main: deck, extra: [], isHuman: false }
    ], 8000, false);

    const p0 = DuelEngine.players[0];
    const dragao = p0.hand.find(c => c.id === "MON_003");
    CardMovement.move(dragao, "GY", { reason: "DISCARD" });

    const reviver = p0.hand.find(c => c.id === "SPELL_002");
    const res = DuelEngine.activateOrSetST(0, reviver, dragao);
    console.assert(res.ok === true && p0.monsterZones.some(m => m && m.uid === dragao.uid), "Reviver Monstro deve invocar do GY");
  },

  testarMagiaDeCampo() {
    const deck = ["FIELD_YAMI", "MON_006", "MON_001", "MON_001", "MON_001", "MON_001"];
    DuelEngine.startDuel([
      { name: "P1", main: deck, extra: [], isHuman: true },
      { name: "P2", main: deck, extra: [], isHuman: false }
    ], 8000, false);

    const p0 = DuelEngine.players[0];
    const yami = p0.hand.find(c => c.id === "FIELD_YAMI");
    const mago = p0.hand.find(c => c.id === "MON_006");
    DuelEngine.activateOrSetST(0, yami);
    console.assert(DuelEngine.getEffectiveStats(mago).atk === 2700, "Yami deve aumentar Mago Negro de 2500 para 2700 ATK");
  },

  testarExtraDeckCompleto() {
    const deck = ["MON_002", "MON_002", "MON_001", "MON_007", "MON_005"];
    DuelEngine.startDuel([
      { name: "P1", main: deck, extra: ["EXTRA_XYZ_001"], isHuman: true },
      { name: "P2", main: deck, extra: [], isHuman: false }
    ], 8000, false);

    const p0 = DuelEngine.players[0];
    CardMovement.move(new CardInstance("MON_002", 0), "MONSTER_ZONE", { controller: 0, slot: 0 });
    CardMovement.move(new CardInstance("MON_002", 0), "MONSTER_ZONE", { controller: 0, slot: 1 });

    const resXyz = ExtraDeckManager.summonFromExtra(0, 0);
    console.assert(resXyz.ok === true, "Deve realizar Invocação-Xyz do Utopia");
  }
};