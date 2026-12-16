const DuelAI = {
  // Decide se a CPU deve encadear uma carta na Corrente atual
  escolherRespostaCorrente(cpuId, legalResponses, currentStack) {
    if (!legalResponses || legalResponses.length === 0) return null;
    const cpu = DuelEngine.players[cpuId];
    const topLink = currentStack[currentStack.length - 1];

    // 1. Prioriza Counter Trap (Spell Speed 3) se o oponente ativou algo forte
    const counter = legalResponses.find(r => r.speed === 3 && cpu.lp > 2000);
    if (counter && topLink && topLink.playerId !== cpuId) {
      return counter;
    }

    // 2. Armadilhas de Ataque (Força Espelho / Cilindro Mágico) ou Kuriboh
    const battleResp = legalResponses.find(r =>
      r.effect && ["DESTROY_OPPONENT_ATK_MONSTERS", "MAGIC_CYLINDER", "DESTROY_ATTACKING_MONSTER", "PREVENT_BATTLE_DAMAGE"].includes(r.effect.action)
    );
    if (battleResp) return battleResp;

    // 3. Armadilhas de Invocação (Tributo Torrencial / Buraco Armadilha)
    const summonResp = legalResponses.find(r =>
      r.effect && ["DESTROY_ALL_MONSTERS", "BANISH_SUMMONED_MONSTER", "DESTROY_SUMMONED_MONSTER"].includes(r.effect.action)
    );
    if (summonResp) return summonResp;

    // 4. Magia Rápida / Armadilha de destruição de alvo (ex: Tufão Espacial Místico)
    const stDestroy = legalResponses.find(r => r.effect?.action === "DESTROY_TARGET_ST");
    if (stDestroy && DuelEngine.players[0].stZones.some(z => z !== null)) {
      return stDestroy;
    }

    return null;
  },

  executarTurnoIA(playerId, onComplete) {
    const p = DuelEngine.players[playerId];
    const fieldOwner = DuelEngine.players[DuelEngine.getTeamLeader(playerId)];
    const enemyField = DuelEngine.players[1 - DuelEngine.getTeamLeader(playerId)];
    let logs = [`Turno de ${p.name}:`];

    const passo2_Invocacoes = () => {
      if (DuelEngine.duelOver) return onComplete(logs.join(" | "));

      // Tenta Fusão se tiver Polimerização e materiais
      const polyCard = p.hand.find(c => c.id === "SPELL_FUSION");
      if (polyCard && typeof ExtraDeckManager !== "undefined") {
        const canFuse = p.extraDeck.some(ec => ec.subtype === "FUSION" && ExtraDeckManager.canSummonFromExtra(playerId, ec));
        if (canFuse) {
          DuelEngine.activateOrSetST(playerId, polyCard);
        }
      }

      // Tenta Invocação por Tributo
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
        const resTrib = DuelEngine.normalSummon(playerId, bestTributeIdx, tributes[0], "ATK", tributes, null, () => {
          passo3_ArmadilhasEBatalha();
        });
        if (resTrib.ok) {
          logs.push(resTrib.msg);
          tributeSummoned = true;
          return;
        }
      }

      // Invocação Normal Nível 1-4
      if (!tributeSummoned) {
        let bestIdx = -1;
        let bestScore = -1;
        p.hand.forEach((c, idx) => {
          if (c.type === "MONSTER" && getTributosNecessarios(c) === 0) {
            const score = Math.max(c.atk, c.def * 0.8);
            if (score > bestScore) {
              bestScore = score;
              bestIdx = idx;
            }
          }
        });

        if (bestIdx !== -1) {
          const monCard = p.hand[bestIdx];
          const freeSlot = fieldOwner.monsterZones.findIndex(z => z === null);
          if (freeSlot !== -1) {
            const pos = (monCard.def >= 2000 && monCard.atk <= 1000) ? "SET" : "ATK";
            const res = DuelEngine.normalSummon(playerId, bestIdx, freeSlot, pos, [], null, () => {
              passo3_ArmadilhasEBatalha();
            });
            if (res.ok) {
              logs.push(res.msg);
              return;
            }
          }
        }
      }

      passo3_ArmadilhasEBatalha();
    };

    const passo3_ArmadilhasEBatalha = () => {
      if (DuelEngine.duelOver) return onComplete(logs.join(" | "));

      // Baixa Armadilhas disponíveis
      const trapCard = p.hand.find(c => c.type === "TRAP");
      if (trapCard) {
        const resTrap = DuelEngine.activateOrSetST(playerId, trapCard);
        if (resTrap.ok) logs.push(resTrap.msg);
      }

      // Battle Phase (a partir do turno 2)
      if (DuelEngine.turnCount > 1) {
        const attackers = [];
        fieldOwner.monsterZones.forEach((m, slotIdx) => {
          if (m && m.position === "ATK" && !m.attacked) attackers.push({ m, slotIdx });
        });

        const executarProximoAtaque = (i) => {
          if (i >= attackers.length || DuelEngine.duelOver) {
            // Limite de 6 cards na mão da CPU na End Phase
            while (p.hand.length > 6) {
              CardMovement.move(p.hand[p.hand.length - 1], "GY", { reason: "HAND_LIMIT" });
            }
            return onComplete(logs.join(" | "));
          }

          const { m, slotIdx } = attackers[i];
          if (!fieldOwner.monsterZones[slotIdx] || m.attacked) {
            return executarProximoAtaque(i + 1);
          }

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
            DuelEngine.declareAttack(playerId, slotIdx, bestTargetIdx === -1 ? 0 : bestTargetIdx, () => {
              setTimeout(() => executarProximoAtaque(i + 1), 350);
            });
          } else {
            executarProximoAtaque(i + 1);
          }
        };

        return executarProximoAtaque(0);
      }

      while (p.hand.length > 6) {
        CardMovement.move(p.hand[p.hand.length - 1], "GY", { reason: "HAND_LIMIT" });
      }
      onComplete(logs.join(" | "));
    };

    // Passo 1: Magias de Utilidade / Campo / Destruição
    const fieldSpell = p.hand.find(c => c.type === "SPELL" && c.subtype === "FIELD");
    if (fieldSpell) {
      const resField = DuelEngine.activateOrSetST(playerId, fieldSpell);
      if (resField.ok) logs.push(resField.msg);
    }

    const utilitySpell = p.hand.find(c =>
      c.type === "SPELL" && ["SPELL_POT_GREED", "SPELL_DIANKETO", "SPELL_RAIGEKI", "SPELL_001"].includes(c.id)
    );
    if (utilitySpell) {
      DuelEngine.activateOrSetST(playerId, utilitySpell, null, () => {
        passo2_Invocacoes();
      });
      return;
    }

    const monsterReborn = p.hand.find(c => c.id === "SPELL_002");
    if (monsterReborn && fieldOwner.monsterZones.some(z => z === null)) {
      const allGY = [...fieldOwner.graveyard, ...enemyField.graveyard].filter(c => c.type === "MONSTER");
      if (allGY.length > 0) {
        allGY.sort((a, b) => b.atk - a.atk);
        DuelEngine.activateOrSetST(playerId, monsterReborn, allGY[0], () => {
          passo2_Invocacoes();
        });
        return;
      }
    }

    passo2_Invocacoes();
  }
};