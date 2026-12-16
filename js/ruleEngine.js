const RuleEngine = {
  canNormalSummon(playerId, card) {
    if (DuelEngine.duelOver) return { ok: false, reason: "O duelo já terminou." };
    if (DuelEngine.currentPlayer !== playerId) return { ok: false, reason: "Não é o seu turno." };
    if (!["M1", "M2"].includes(DuelEngine.currentPhase)) {
      return { ok: false, reason: "Invocação Normal permitida apenas na Main Phase." };
    }
    const p = DuelEngine.players[playerId];
    if (p.normalSummonUsed) return { ok: false, reason: "Você já realizou sua Invocação Normal neste turno." };
    if (!card || card.type !== "MONSTER") return { ok: false, reason: "Card selecionado não é um monstro." };
    if (["FUSION", "SYNCHRO", "XYZ", "LINK", "RITUAL"].includes(card.subtype)) {
      return { ok: false, reason: "Este monstro exige Invocação Especial ou Ritual." };
    }

    const reqTributes = getTributosNecessarios(card);
    const fieldMonsters = DuelEngine.getFieldMonsters(playerId);
    if (fieldMonsters.length < reqTributes) {
      return { ok: false, reason: `Requer ${reqTributes} tributo(s) no campo.` };
    }
    if (reqTributes === 0 && fieldMonsters.length >= 5) {
      return { ok: false, reason: "Suas Zonas de Monstros estão cheias." };
    }
    return { ok: true, requiredTributes: reqTributes };
  },

  canActivateSpellOrTrap(playerId, card, fromZone = "HAND", contextEvent = "MAIN_PHASE") {
    if (DuelEngine.duelOver) return { ok: false, reason: "O duelo já terminou." };
    const fieldOwner = DuelEngine.players[DuelEngine.getTeamLeader(playerId)];

    if (card.type === "SPELL") {
      if (card.subtype === "FIELD") {
        if (DuelEngine.currentPlayer !== playerId || !["M1", "M2"].includes(DuelEngine.currentPhase)) {
          return { ok: false, reason: "Magias de Campo só podem ser ativadas na sua Main Phase." };
        }
        return { ok: true };
      }

      if (card.subtype === "QUICK_PLAY") {
        if (fromZone === "HAND" && DuelEngine.currentPlayer !== playerId) {
          return { ok: false, reason: "Magias Rápidas só podem ser ativadas da mão no seu próprio turno." };
        }
        if (fromZone === "ST_ZONE" && card.setTurn === DuelEngine.turnCount) {
          return { ok: false, reason: "Magias Rápidas baixadas não podem ser ativadas no mesmo turno." };
        }
      } else {
        if (DuelEngine.currentPlayer !== playerId || !["M1", "M2"].includes(DuelEngine.currentPhase)) {
          return { ok: false, reason: "Magias Normais/Contínuas/Equipamento só podem ser ativadas na sua Main Phase." };
        }
      }

      if (fromZone === "HAND" && fieldOwner.stZones.every(z => z !== null)) {
        return { ok: false, reason: "Zona de Magias/Armadilhas cheia." };
      }

      // Validação de alvos obrigatórios
      const eff = card.effects[0];
      if (eff) {
        if (eff.targetType === "ANY_GY_MONSTER" || eff.targetType === "OWN_GY_MONSTER") {
          const gyList = eff.targetType === "OWN_GY_MONSTER"
            ? DuelEngine.players[DuelEngine.getTeamLeader(playerId)].graveyard
            : [...DuelEngine.players[0].graveyard, ...DuelEngine.players[1].graveyard];
          if (!gyList.some(c => c.type === "MONSTER")) {
            return { ok: false, reason: "Não há monstros no Cemitério para reviver!" };
          }
        }
        if (eff.targetType === "FIELD_ST") {
          const hasST = DuelEngine.players.some(pl => pl.stZones.some(z => z && z.uid !== card.uid));
          if (!hasST) return { ok: false, reason: "Não há Magias/Armadilhas no campo para destruir." };
        }
        if (eff.targetType === "FACEUP_MONSTER") {
          const hasFaceUp = DuelEngine.players.some(pl => pl.monsterZones.some(m => m && !m.faceDown));
          if (!hasFaceUp) return { ok: false, reason: "Não há monstros virados para cima no campo." };
        }
        if (eff.targetType === "ANY_MONSTER") {
          const hasAny = DuelEngine.players.some(pl => pl.monsterZones.some(m => m !== null));
          if (!hasAny) return { ok: false, reason: "Não há monstros no campo para selecionar como alvo." };
        }
      }

      return { ok: true };
    }

    if (card.type === "TRAP") {
      if (fromZone === "HAND") {
        if (DuelEngine.currentPlayer !== playerId || !["M1", "M2"].includes(DuelEngine.currentPhase)) {
          return { ok: false, reason: "Armadilhas só podem ser baixadas na sua Main Phase." };
        }
        if (fieldOwner.stZones.every(z => z !== null)) {
          return { ok: false, reason: "Zona de Magias/Armadilhas cheia." };
        }
        return { ok: true, actionType: "SET" };
      }

      if (fromZone === "ST_ZONE") {
        if (card.setTurn === DuelEngine.turnCount) {
          return { ok: false, reason: "Armadilhas não podem ser ativadas no mesmo turno em que foram baixadas." };
        }
        const eff = card.effects[0];
        if (eff) {
          if (eff.trigger === "ON_ATTACK_DECLARED" && contextEvent !== "ATTACK_DECLARED") {
            return { ok: false, reason: "Esta armadilha só pode ser ativada quando um ataque é declarado." };
          }
          if (eff.trigger === "ON_ANY_SUMMON" && contextEvent !== "SUMMON_OCCURRED") {
            return { ok: false, reason: "Esta armadilha só pode ser ativada quando um monstro é invocado." };
          }
          if (eff.trigger === "ON_CHAIN_LINK" && ChainManager.stack.length === 0) {
            return { ok: false, reason: "Armadilhas de Resposta exigem um card/efeito ativo na Corrente." };
          }
        }
        return { ok: true, actionType: "ACTIVATE" };
      }
    }

    return { ok: false, reason: "Ação não permitida." };
  },

  canDeclareAttack(playerId, slotIdx) {
    if (DuelEngine.duelOver) return { ok: false, reason: "Duelo encerrado." };
    if (DuelEngine.currentPlayer !== playerId) return { ok: false, reason: "Não é o seu turno." };
    if (DuelEngine.currentPhase !== "BP") return { ok: false, reason: "Entre na Battle Phase (BP) para atacar." };
    if (DuelEngine.turnCount === 1) return { ok: false, reason: "Regra Oficial: Não é permitido atacar no 1º turno do duelo." };

    const fieldOwner = DuelEngine.players[DuelEngine.getTeamLeader(playerId)];
    const mon = fieldOwner.monsterZones[slotIdx];
    if (!mon) return { ok: false, reason: "Nenhum monstro neste slot." };
    if (mon.position !== "ATK") return { ok: false, reason: "Monstros em Posição de Defesa não podem atacar." };
    if (mon.attacked) return { ok: false, reason: "Este monstro já atacou neste turno." };

    // Verifica se há efeito contínuo bloqueando ataques (ex: Espadas da Luz Reveladora)
    const enemyField = DuelEngine.players[1 - DuelEngine.getTeamLeader(playerId)];
    const hasAttackLock = enemyField.stZones.some(st => st && !st.faceDown && st.blocksAttacks);
    if (hasAttackLock) {
      return { ok: false, reason: "Um efeito contínuo do oponente impede seus monstros de declarar ataque!" };
    }

    return { ok: true };
  },

  // Retorna todas as cartas/efeitos válidos que um jogador pode encadear neste momento
  getLegalChainResponses(playerId, eventContext = "CHAIN_LINK") {
    if (DuelEngine.duelOver) return [];
    const p = DuelEngine.players[playerId];
    const fieldLeader = DuelEngine.getTeamLeader(playerId);
    const fieldOwner = DuelEngine.players[fieldLeader];
    const topLink = ChainManager.stack[ChainManager.stack.length - 1];
    const minSpeed = topLink ? Math.max(2, topLink.speed) : 2;
    const responses = [];

    // 1. Cartas baixadas na Zona S/T (Armadilhas ou Magias Rápidas baixadas em turnos anteriores)
    fieldOwner.stZones.forEach(st => {
      if (st && st.faceDown && st.setTurn < DuelEngine.turnCount) {
        const eff = st.effects[0];
        const speed = eff?.speed || (st.subtype === "COUNTER" ? 3 : 2);
        if (speed >= minSpeed) {
          const check = this.canActivateSpellOrTrap(playerId, st, "ST_ZONE", eventContext);
          if (check.ok) {
            responses.push({ card: st, effect: eff, speed });
          }
        }
      }
    });

    // 2. Magias Rápidas na mão (apenas durante o próprio turno do jogador)
    if (DuelEngine.currentPlayer === playerId) {
      p.hand.forEach(c => {
        if (c.type === "SPELL" && c.subtype === "QUICK_PLAY") {
          const eff = c.effects[0];
          const speed = eff?.speed || 2;
          if (speed >= minSpeed) {
            const check = this.canActivateSpellOrTrap(playerId, c, "HAND", eventContext);
            if (check.ok) {
              responses.push({ card: c, effect: eff, speed });
            }
          }
        }
      });
    }

    // 3. Monstros na mão com Efeito Rápido de descarte (ex: Kuriboh no ataque)
    p.hand.forEach(c => {
      if (c.type === "MONSTER" && c.effects?.length > 0) {
        const quickEff = c.effects.find(e => e.speed >= minSpeed && e.fromHand && e.trigger === "ON_ATTACK_DECLARED" && eventContext === "ATTACK_DECLARED");
        if (quickEff) {
          responses.push({ card: c, effect: quickEff, speed: quickEff.speed });
        }
      }
    });

    return responses;
  }
};

// =========================================================
// GERENCIADOR INTERATIVO DE CORRENTES (CHAIN MANAGER - LIFO)
// =========================================================
const ChainManager = {
  stack: [],
  isResolving: false,

  addLink(playerId, card, effect, target = null) {
    const speed = effect?.speed || 1;
    if (this.stack.length > 0) {
      const top = this.stack[this.stack.length - 1];
      if (speed < 2 || speed < top.speed) {
        return { ok: false, reason: `Velocidade de Magia (${speed}) insuficiente para encadear ao Elo ${top.linkNumber} (Velocidade ${top.speed}).` };
      }
    }

    // Paga custos imediatamente na ativação
    if (effect?.cost === "HALF_LP") {
      const leaderId = DuelEngine.getTeamLeader(playerId);
      const costAmount = Math.floor(DuelEngine.players[leaderId].lp / 2);
      DuelEngine.changeLP(leaderId, -costAmount, "COST");
      DuelLogger.log(`${DuelEngine.players[playerId].name} pagou ${costAmount} LP como custo de ${card.name}!`);
    } else if (effect?.cost === "DISCARD_SELF") {
      CardMovement.move(card, "GY", { reason: "DISCARD_COST" });
    }

    // Se a carta estava baixada no campo, vira para cima agora
    if (card.zone === "ST_ZONE") {
      card.faceDown = false;
    } else if (card.zone === "HAND" && (card.type === "SPELL" || card.type === "TRAP")) {
      CardMovement.move(card, "ST_ZONE", {
        controller: DuelEngine.getTeamLeader(playerId),
        faceDown: false,
        reason: "ACTIVATE_CHAIN"
      });
    }

    const linkObj = {
      linkNumber: this.stack.length + 1,
      playerId,
      card,
      effect,
      speed,
      target,
      negated: false
    };
    this.stack.push(linkObj);
    DuelLogger.log(`⚡ Corrente Elo ${linkObj.linkNumber}: ${card.name} (Spell Speed ${speed})!`);

    if (typeof UI !== "undefined" && UI.atualizarVisualCorrente) {
      UI.atualizarVisualCorrente(this.stack);
    }
    return { ok: true, link: linkObj };
  },

  // Inicia o fluxo de prioridade entre Jogador e CPU até ambos passarem, e então resolve LIFO!
  runChainWindow(lastResponderId, eventContext, onFinished) {
    const nextPlayerId = 1 - DuelEngine.getTeamLeader(lastResponderId);
    const legalResponses = RuleEngine.getLegalChainResponses(nextPlayerId, eventContext);

    if (legalResponses.length === 0) {
      // Verifica se o outro jogador ainda quer encadear algo após a última resposta
      const otherResponses = RuleEngine.getLegalChainResponses(DuelEngine.getTeamLeader(lastResponderId), eventContext);
      if (otherResponses.length === 0 || this.stack.length >= 4) {
        const logs = this.resolveAll();
        if (onFinished) onFinished(logs);
        return;
      }
    }

    // Caso 1: É a vez da CPU responder
    if (!DuelEngine.players[nextPlayerId].isHuman) {
      const chosen = DuelAI.escolherRespostaCorrente(nextPlayerId, legalResponses, this.stack);
      if (chosen) {
        const topLink = this.stack[this.stack.length - 1] || null;
        this.addLink(nextPlayerId, chosen.card, chosen.effect, topLink);
        if (typeof UI !== "undefined") {
          SoundFX.playSpellTrap();
          UI.dispararCinematica(`CORRENTE ELO ${this.stack.length}: ${chosen.card.name.toUpperCase()}!`);
          UI.renderizar();
        }
        // Passa a prioridade de volta ao jogador humano para ver se quer encadear!
        setTimeout(() => this.runChainWindow(nextPlayerId, eventContext, onFinished), 550);
        return;
      } else {
        // CPU passou prioridade -> Resolve a corrente!
        const logs = this.resolveAll();
        if (onFinished) onFinished(logs);
        return;
      }
    }

    // Caso 2: É a vez do Jogador Humano responder!
    if (DuelEngine.players[nextPlayerId].isHuman && legalResponses.length > 0 && typeof UI !== "undefined" && UI.perguntarRespostaCorrente) {
      UI.perguntarRespostaCorrente(this.stack, legalResponses, (selectedResponse) => {
        if (selectedResponse) {
          const topLink = this.stack[this.stack.length - 1] || null;
          this.addLink(nextPlayerId, selectedResponse.card, selectedResponse.effect, topLink);
          SoundFX.playSpellTrap();
          UI.renderizar();
          setTimeout(() => this.runChainWindow(nextPlayerId, eventContext, onFinished), 400);
        } else {
          // Jogador escolheu "Não Encadear" -> Resolve a corrente!
          const logs = this.resolveAll();
          if (onFinished) onFinished(logs);
        }
      });
      return;
    }

    const logs = this.resolveAll();
    if (onFinished) onFinished(logs);
  },

  resolveAll() {
    if (this.stack.length === 0) return [];
    this.isResolving = true;
    const logs = [];

    // Resolução oficial LIFO: do maior Elo até o Elo 1
    while (this.stack.length > 0) {
      const link = this.stack.pop();
      if (link.negated) {
        const negMsg = `Elo ${link.linkNumber} (${link.card.name}) foi negado!`;
        DuelLogger.log(negMsg);
        logs.push(negMsg);
      } else if (link.effect) {
        const resMsg = DuelEngine.executeEffect(link.playerId, link.card, link.effect, link.target);
        if (resMsg) {
          DuelLogger.log(`Elo ${link.linkNumber} resolve: ${resMsg}`);
          logs.push(resMsg);
        }
      }

      // Envia Magias/Armadilhas não-permanentes para o Cemitério após resolverem
      if (link.card.zone === "ST_ZONE" && !["CONTINUOUS", "FIELD", "EQUIP"].includes(link.card.subtype)) {
        CardMovement.move(link.card, "GY", { reason: "RESOLVE" });
      }
    }

    this.isResolving = false;
    if (typeof UI !== "undefined" && UI.atualizarVisualCorrente) {
      UI.atualizarVisualCorrente([]);
    }
    return logs;
  }
};