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
    if (["FUSION", "SYNCHRO", "XYZ", "LINK"].includes(card.subtype)) {
      return { ok: false, reason: "Monstros do Extra Deck devem ser Invocados por Invocação-Especial." };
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

  canActivateSpellOrTrap(playerId, card, fromZone = "HAND") {
    if (DuelEngine.duelOver) return { ok: false, reason: "O duelo já terminou." };
    const fieldOwner = DuelEngine.players[DuelEngine.getTeamLeader(playerId)];

    if (card.type === "SPELL") {
      if (card.subtype === "QUICK_PLAY") {
        // Magia Rápida: da mão só no próprio turno; baixada no campo pode no turno do oponente (exceto no turno em que foi baixada)
        if (fromZone === "HAND" && DuelEngine.currentPlayer !== playerId) {
          return { ok: false, reason: "Magias Rápidas só podem ser ativadas da mão no seu próprio turno." };
        }
        if (fromZone === "ST_ZONE" && card.setTurn === DuelEngine.turnCount) {
          return { ok: false, reason: "Magias Rápidas baixadas não podem ser ativadas no mesmo turno." };
        }
      } else {
        if (DuelEngine.currentPlayer !== playerId || !["M1", "M2"].includes(DuelEngine.currentPhase)) {
          return { ok: false, reason: "Magias Normais só podem ser ativadas na sua Main Phase." };
        }
      }

      if (fromZone === "HAND" && fieldOwner.stZones.every(z => z !== null)) {
        return { ok: false, reason: "Zona de Magias/Armadilhas cheia." };
      }

      // Validação específica de alvo (ex: Reviver Monstro precisa de monstro no GY)
      const eff = card.effects[0];
      if (eff && eff.targetType === "ANY_GY_MONSTER") {
        const anyGY = DuelEngine.players.some(pl => pl.graveyard.some(c => c.type === "MONSTER"));
        if (!anyGY) return { ok: false, reason: "Não há monstros em nenhum Cemitério para reviver!" };
      }
      if (eff && eff.targetType === "FIELD_ST") {
        const hasST = DuelEngine.players.some(pl => pl.stZones.some(z => z && z.uid !== card.uid));
        if (!hasST) return { ok: false, reason: "Não há Magias/Armadilhas no campo para destruir." };
      }

      return { ok: true };
    }

    if (card.type === "TRAP") {
      if (fromZone === "HAND") {
        // Da mão, só pode baixar (Set) na própria Main Phase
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
          return { ok: false, reason: "Armadilhas não podem ser ativadas no turno em que foram baixadas." };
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
    if (DuelEngine.turnCount === 1) return { ok: false, reason: "Não é permitido atacar no 1º turno do duelo." };

    const fieldOwner = DuelEngine.players[DuelEngine.getTeamLeader(playerId)];
    const mon = fieldOwner.monsterZones[slotIdx];
    if (!mon) return { ok: false, reason: "Nenhum monstro neste slot." };
    if (mon.position !== "ATK") return { ok: false, reason: "Monstros em Posição de Defesa não podem atacar." };
    if (mon.attacked) return { ok: false, reason: "Este monstro já atacou neste turno." };

    return { ok: true };
  }
};

const ChainManager = {
  stack: [], // [{ linkNumber, playerId, card, effect, speed, target, negated }]

  addLink(playerId, card, effect, target = null) {
    const speed = effect.speed || 1;
    if (this.stack.length > 0) {
      const top = this.stack[this.stack.length - 1];
      // Regra oficial: Spell Speed 1 nunca pode encadear; respostas exigem speed >= top.speed (mínimo 2)
      if (speed < 2 || speed < top.speed) {
        return { ok: false, reason: `Velocidade de Magia (${speed}) insuficiente para responder ao Elo ${top.linkNumber} (Velocidade ${top.speed}).` };
      }
    }

    // Paga custos de ativação imediatamente (ex: metade dos LP no Julgamento Solene)
    if (effect.cost === "HALF_LP") {
      const leaderId = DuelEngine.getTeamLeader(playerId);
      const costAmount = Math.floor(DuelEngine.players[leaderId].lp / 2);
      DuelEngine.changeLP(leaderId, -costAmount, "COST");
      DuelLogger.log(`${DuelEngine.players[playerId].name} pagou ${costAmount} LP como custo de ${card.name}!`);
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
    DuelLogger.log(`Corrente Elo ${linkObj.linkNumber}: ${card.name} (Spell Speed ${speed}) ativado!`);
    return { ok: true, link: linkObj };
  },

  resolveAll() {
    if (this.stack.length === 0) return [];
    const logs = [];
    // Resolução LIFO (Último a entrar -> Primeiro a resolver)
    while (this.stack.length > 0) {
      const link = this.stack.pop();
      if (link.negated) {
        logs.push(`Elo ${link.linkNumber} (${link.card.name}) teve seu efeito negado!`);
      } else {
        const resMsg = DuelEngine.executeEffect(link.playerId, link.card, link.effect, link.target);
        if (resMsg) logs.push(resMsg);
      }

      // Magias e Armadilhas Normais/Rápidas/Resposta vão para o Cemitério após resolverem a corrente
      if (link.card.zone === "ST_ZONE" && !["CONTINUOUS", "FIELD", "EQUIP"].includes(link.card.subtype)) {
        CardMovement.move(link.card, "GY", { reason: "RESOLVE" });
      }
    }
    return logs;
  }
};