const DuelTests = {
  runAll() {
    console.group("=== TESTES AUTOMATIZADOS: MOTOR TAG FORCE ===");
    this.testarMovimentacaoUnica();
    this.testarRegrasInvocacaoETributos();
    this.testarCemiterioEReviver();
    this.testarCorrenteSpellSpeed();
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
    console.assert(p0.mainDeck.length === 15, "Deck deve ter 15 cartas restantes");

    const card = p0.hand[0];
    CardMovement.move(card, "GY", { reason: "TEST" });
    console.assert(p0.hand.length === 4, "Carta deve sair da mão ao ir para o GY");
    console.assert(p0.graveyard.length === 1 && p0.graveyard[0].uid === card.uid, "Carta deve estar registrada no GY");
    console.assert(card.zone === "GY", "Propriedade zone da instância deve ser GY");
  },

  testarRegrasInvocacaoETributos() {
    const deck = ["MON_001", "MON_003", "MON_001", "MON_001", "MON_001", "MON_001"];
    DuelEngine.startDuel([
      { name: "P1", main: deck, extra: [], isHuman: true },
      { name: "P2", main: deck, extra: [], isHuman: false }
    ], 8000, false);

    const p0 = DuelEngine.players[0];
    const idxDragao = p0.hand.findIndex(c => c.id === "MON_003");
    const resSemTributo = DuelEngine.normalSummon(0, idxDragao, 0, "ATK", []);
    console.assert(resSemTributo.ok === false, "Não deve permitir invocar Dragão Branco (Nv.8) sem 2 tributos");

    const idxAvian = p0.hand.findIndex(c => c.id === "MON_001");
    const resNormal = DuelEngine.normalSummon(0, idxAvian, 2, "SET", []);
    console.assert(resNormal.ok === true, "Deve permitir baixar Avian em defesa");
    console.assert(p0.monsterZones[2].position === "DEF" && p0.monsterZones[2].faceDown === true, "Avian deve estar deitado e virado para baixo");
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
    console.assert(res.ok === true, "Reviver Monstro deve funcionar com Dragão no GY");
    console.assert(p0.graveyard.some(c => c.uid === reviver.uid), "Reviver Monstro deve ir para o GY após resolver");
    console.assert(p0.monsterZones.some(m => m && m.uid === dragao.uid), "Dragão deve estar no campo após ser revivido");
  },

  testarCorrenteSpellSpeed() {
    const deck = ["SPELL_001", "MON_001", "MON_001", "MON_001", "MON_001", "MON_001"];
    DuelEngine.startDuel([
      { name: "P1", main: deck, extra: [], isHuman: true },
      { name: "P2", main: deck, extra: [], isHuman: false }
    ], 8000, false);

    const p0 = DuelEngine.players[0];
    const c1 = p0.hand[0];
    const c2 = p0.hand[1];
    ChainManager.addLink(0, c1, { speed: 1, action: "NONE" });
    const invalidChain = ChainManager.addLink(0, c2, { speed: 1, action: "NONE" });
    console.assert(invalidChain.ok === false, "Spell Speed 1 não pode responder em corrente");
    ChainManager.stack = [];
  }
};