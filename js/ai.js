const DuelAI = {
  executarTurnoIA(playerId, onComplete) {
    const p = DuelEngine.players[playerId];
    const fieldOwner = DuelEngine.players[DuelEngine.getTeamLeader(playerId)];
    const enemyField = DuelEngine.players[1 - DuelEngine.getTeamLeader(playerId)];
    let logs = [`Turno de ${p.name}:`];

    // 1. Ativa Magia de Campo se tiver na mão
    const fieldSpell = p.hand.find(c => c.type === "SPELL" && c.subtype === "FIELD");
    if (fieldSpell) {
      const resField = DuelEngine.activateOrSetST(playerId, fieldSpell);
      if (resField.ok) logs.push(resField.msg);
    }

    // 2. Reviver Monstro se houver alvo no GY
    const monsterRebornIdx = p.hand.findIndex(c => c.id === "SPELL_002");
    if (monsterRebornIdx !== -1 && fieldOwner.monsterZones.some(z => z === null)) {
      const allGYMonsters = [...fieldOwner.graveyard, ...enemyField.graveyard].filter(c => c.type === "MONSTER");
      if (allGYMonsters.length > 0) {
        allGYMonsters.sort((a, b) => b.atk - a.atk);
        const res = DuelEngine.activateOrSetST(playerId, p.hand[monsterRebornIdx], allGYMonsters[0]);
        if (res.ok) logs.push(res.msg);
      }
    }

    // 3. Invocação por Tributo (Chefes invocam Caveira Invocada, Mago Negro ou Dragão Branco!)
    const occupiedSlots = [];
    fieldOwner.monsterZones.forEach((m, idx) => {
      if (m) occupiedSlots.push({ idx, atk: m.atk });
    });
    occupiedSlots.sort((a, b) => a.atk - b.atk);

    let tributeSummoned = false;
    let bestTributeIdx = -1;
    let bestTributeAtk = -1;

    p.hand.forEach((c, idx) => {
      if (c.type === "MONSTER") {
        const req = getTributosNecessarios(c);
        if (req > 0 && occupiedSlots.length >= req && c.atk > bestTributeAtk) {
          bestTributeAtk = c.atk;
          bestTributeIdx = idx;
        }
      }
    });

    if (bestTributeIdx !== -1) {
      const bossCard = p.hand[bestTributeIdx];
      const req = getTributosNecessarios(bossCard);
      const tributes = occupiedSlots.slice(0, req).map(o => o.idx);
      const targetSlot = tributes[0];
      const resTrib = DuelEngine.normalSummon(playerId, bestTributeIdx, targetSlot, "ATK", tributes);
      if (resTrib.ok) {
        logs.push(resTrib.msg);
        tributeSummoned = true;
      }
    }

    // 4. Invocação Normal Nível 1-4 (se não usou Tributo)
    if (!tributeSummoned) {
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
    }

    // 5. Baixa Armadilhas disponíveis
    const trapCard = p.hand.find(c => c.type === "TRAP");
    if (trapCard) {
      const resTrap = DuelEngine.activateOrSetST(playerId, trapCard);
      if (resTrap.ok) logs.push(resTrap.msg);
    }

    // 6. Battle Phase (a partir do turno 2)
    if (DuelEngine.turnCount > 1) {
      fieldOwner.monsterZones.forEach((m, slotIdx) => {
        if (m && m.position === "ATK" && !m.attacked && !DuelEngine.duelOver) {
          const myAtk = DuelEngine.getEffectiveStats(m).atk;
          let bestTargetIdx = -1;
          let lowestVal = 99999;

          enemyField.monsterZones.forEach((em, eIdx) => {
            if (em) {
              const eStats = DuelEngine.getEffectiveStats(em);
              const val = em.faceDown ? 1500 : (em.position === "ATK" ? eStats.atk : eStats.def);
              if (myAtk > val && val < lowestVal) {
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