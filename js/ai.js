const DuelAI = {
  executarTurnoIA(playerId, onComplete) {
    const p = DuelEngine.players[playerId];
    const fieldOwner = DuelEngine.players[DuelEngine.getTeamLeader(playerId)];
    const enemyField = DuelEngine.players[1 - DuelEngine.getTeamLeader(playerId)];
    let logs = [`Turno de ${p.name}:`];

    // 1. Se o oponente tem monstros fortes e a IA tem Buraco Negro ou Reviver Monstro
    const monsterRebornIdx = p.hand.findIndex(c => c.id === "SPELL_002");
    if (monsterRebornIdx !== -1 && fieldOwner.monsterZones.some(z => z === null)) {
      const allGYMonsters = [...fieldOwner.graveyard, ...enemyField.graveyard].filter(c => c.type === "MONSTER");
      if (allGYMonsters.length > 0) {
        allGYMonsters.sort((a, b) => b.atk - a.atk);
        const res = DuelEngine.activateOrSetST(playerId, p.hand[monsterRebornIdx], allGYMonsters[0]);
        if (res.ok) logs.push(res.msg);
      }
    }

    // 2. Invocação Normal (prioriza tributar se tiver monstro nível 6+ na mão e vantagem)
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

    // 3. Baixa Armadilhas disponíveis na mão
    const trapCard = p.hand.find(c => c.type === "TRAP");
    if (trapCard) {
      const resTrap = DuelEngine.activateOrSetST(playerId, trapCard);
      if (resTrap.ok) logs.push(resTrap.msg);
    }

    // 4. Battle Phase (a partir do turno 2)
    if (DuelEngine.turnCount > 1) {
      fieldOwner.monsterZones.forEach((m, slotIdx) => {
        if (m && m.position === "ATK" && !m.attacked && !DuelEngine.duelOver) {
          // Escolhe alvo mais fraco que o atacante
          let bestTargetIdx = -1;
          let lowestVal = 99999;

          enemyField.monsterZones.forEach((em, eIdx) => {
            if (em) {
              const val = em.faceDown ? 1500 : (em.position === "ATK" ? em.atk : em.def);
              if (m.atk > val && val < lowestVal) {
                lowestVal = val;
                bestTargetIdx = eIdx;
              }
            }
          });

          const hasAnyEnemy = enemyField.monsterZones.some(em => em !== null);
          if (!hasAnyEnemy || bestTargetIdx !== -1) {
            const atkRes = DuelEngine.declareAttack(playerId, slotIdx, bestTargetIdx === -1 ? 0 : bestTargetIdx);
            if (atkRes.ok) logs.push(atkRes.msg);
          }
        }
      });
    }

    setTimeout(() => {
      onComplete(logs.join(" | "));
    }, 650);
  }
};