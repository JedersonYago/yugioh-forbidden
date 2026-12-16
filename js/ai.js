const DuelAI = {
  escolherRespostaCorrente(cpuId, legalResponses, currentStack) {
    if (!legalResponses || legalResponses.length === 0) return null;
    const cpu = DuelEngine.players[cpuId];
    const topLink = currentStack[currentStack.length - 1];

    const counter = legalResponses.find(r => r.speed === 3 && cpu.lp > 2000);
    if (counter && topLink && topLink.playerId !== cpuId) {
      return counter;
    }

    const battleResp = legalResponses.find(r =>
      r.effect && ["DESTROY_OPPONENT_ATK_MONSTERS", "MAGIC_CYLINDER", "DESTROY_ATTACKING_MONSTER", "PREVENT_BATTLE_DAMAGE"].includes(r.effect.action)
    );
    if (battleResp) return battleResp;

    const summonResp = legalResponses.find(r =>
      r.effect && ["DESTROY_ALL_MONSTERS", "BANISH_SUMMONED_MONSTER", "DESTROY_SUMMONED_MONSTER"].includes(r.effect.action)
    );
    if (summonResp) return summonResp;

    const stDestroy = legalResponses.find(r => r.effect?.action === "DESTROY_TARGET_ST");
    if (stDestroy && DuelEngine.players[0].stZones.some(z => z !== null)) {
      return stDestroy;
    }

    return null;
  },

  executarTurnoIA(playerId, onComplete) {
    let finished = false;
    const finalizarTurnoIA = (msgFinal) => {
      if (finished) return;
      finished = true;
      const p = DuelEngine.players[playerId];
      if (p) {
        while (p.hand.length > 6) {
          CardMovement.move(p.hand[p.hand.length - 1], "GY", { reason: "HAND_LIMIT" });
        }
      }
      if (onComplete) onComplete(msgFinal);
    };

    try {
      const p = DuelEngine.players[playerId];
      if (!p || DuelEngine.duelOver) return finalizarTurnoIA("Turno encerrado.");

      const fieldOwner = DuelEngine.players[DuelEngine.getTeamLeader(playerId)];
      const enemyField = DuelEngine.players[1 - DuelEngine.getTeamLeader(playerId)];
      let logs = [`Turno de ${p.name}`];

      const passo2_Invocacoes = () => {
        try {
          if (DuelEngine.duelOver) return finalizarTurnoIA(logs.join(" | "));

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
              return;
            }
          }

          // Invocação Normal Nível 1-4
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

          passo3_ArmadilhasEBatalha();
        } catch (err) {
          console.error("Erro na fase de invocação da IA:", err);
          passo3_ArmadilhasEBatalha();
        }
      };

      const passo3_ArmadilhasEBatalha = () => {
        try {
          if (DuelEngine.duelOver) return finalizarTurnoIA(logs.join(" | "));

          // Baixa Armadilhas disponíveis
          const trapCard = p.hand.find(c => c.type === "TRAP");
          if (trapCard) {
            const resTrap = DuelEngine.activateOrSetST(playerId, trapCard);
            if (resTrap.ok) logs.push(resTrap.msg);
          }

          // Battle Phase (a partir do turno 2)
          if (DuelEngine.turnCount > 1) {
            DuelEngine.currentPhase = "BP";
            const attackers = [];
            fieldOwner.monsterZones.forEach((m, slotIdx) => {
              if (m && m.position === "ATK" && !m.attacked) attackers.push({ m, slotIdx });
            });

            const executarProximoAtaque = (i) => {
              if (i >= attackers.length || DuelEngine.duelOver) {
                return finalizarTurnoIA(logs.join(" | "));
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
                const atkRes = DuelEngine.declareAttack(playerId, slotIdx, bestTargetIdx === -1 ? 0 : bestTargetIdx, () => {
                  setTimeout(() => executarProximoAtaque(i + 1), 320);
                });
                if (!atkRes.ok) {
                  executarProximoAtaque(i + 1);
                } else {
                  logs.push(atkRes.msg);
                }
              } else {
                executarProximoAtaque(i + 1);
              }
            };

            return executarProximoAtaque(0);
          }

          finalizarTurnoIA(logs.join(" | "));
        } catch (err) {
          console.error("Erro na fase de batalha da IA:", err);
          finalizarTurnoIA(logs.join(" | "));
        }
      };

      // Passo 1: Ativa Magia de Campo se tiver
      const fieldSpell = p.hand.find(c => c.type === "SPELL" && c.subtype === "FIELD");
      if (fieldSpell) {
        const resField = DuelEngine.activateOrSetST(playerId, fieldSpell);
        if (resField.ok) logs.push(resField.msg);
      }

      // Ativa Magias de Compra / Cura / Destruição
      const utilitySpell = p.hand.find(c =>
        c.type === "SPELL" && ["SPELL_POT_GREED", "SPELL_DIANKETO", "SPELL_RAIGEKI", "SPELL_001"].includes(c.id)
      );
      if (utilitySpell) {
        const resUtil = DuelEngine.activateOrSetST(playerId, utilitySpell, null, () => {
          passo2_Invocacoes();
        });
        if (resUtil.ok) return;
      }

      // Ativa Reviver Monstro se houver alvo no GY
      const monsterReborn = p.hand.find(c => c.id === "SPELL_002");
      if (monsterReborn && fieldOwner.monsterZones.some(z => z === null)) {
        const allGY = [...fieldOwner.graveyard, ...enemyField.graveyard].filter(c => c.type === "MONSTER");
        if (allGY.length > 0) {
          allGY.sort((a, b) => b.atk - a.atk);
          const resReborn = DuelEngine.activateOrSetST(playerId, monsterReborn, allGY[0], () => {
            passo2_Invocacoes();
          });
          if (resReborn.ok) return;
        }
      }

      setTimeout(() => passo2_Invocacoes(), 350);
    } catch (err) {
      console.error("Erro geral no turno da IA:", err);
      finalizarTurnoIA("Turno do adversário concluído.");
    }
  }
};