const DuelAI = {
  executarTurnoIA(playerId, onComplete) {
    const p = DuelEngine.players[playerId];
    const fieldOwner = DuelEngine.players[DuelEngine.getTeamLeader(playerId)];
    let logs = [`Turno de ${p.name}:`];

    // 1. Invoca o monstro mais forte de Nível <= 4 disponível na mão
    let bestIdx = -1;
    let bestAtk = -1;
    p.hand.forEach((c, idx) => {
      if (c.type === "MONSTER" && getTributosNecessarios(c) === 0 && c.atk > bestAtk) {
        bestAtk = c.atk;
        bestIdx = idx;
      }
    });

    if (bestIdx !== -1) {
      const freeSlot = fieldOwner.monsterZones.findIndex(z => z === null);
      if (freeSlot !== -1) {
        const res = DuelEngine.normalSummon(playerId, bestIdx, freeSlot, "ATK", []);
        if (res.ok) logs.push(res.msg);
      }
    }

    // 2. Baixa uma Armadilha se tiver na mão
    const trapIdx = p.hand.findIndex(c => c.type === "TRAP");
    if (trapIdx !== -1) {
      const resTrap = DuelEngine.activateSpellOrSetTrap(playerId, trapIdx);
      if (resTrap.ok) logs.push(resTrap.msg);
    }

    // 3. Battle Phase (a partir do turno 2)
    if (DuelEngine.turnCount > 1) {
      const enemyField = DuelEngine.players[1 - DuelEngine.getTeamLeader(playerId)];
      fieldOwner.monsterZones.forEach((m, slotIdx) => {
        if (m && m.position === "ATK" && !m.attacked && !DuelEngine.duelOver) {
          const targetIdx = enemyField.monsterZones.findIndex(em => em !== null);
          const atkRes = DuelEngine.declareAttack(playerId, slotIdx, targetIdx);
          if (atkRes.ok) logs.push(atkRes.msg);
        }
      });
    }

    setTimeout(() => {
      onComplete(logs.join(" | "));
    }, 650);
  }
};