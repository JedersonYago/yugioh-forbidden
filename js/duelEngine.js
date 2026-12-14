const DuelLogger = {
  entries: [],
  clear() {
    this.entries = [];
  },
  log(msg) {
    this.entries.unshift(msg);
    if (this.entries.length > 40) this.entries.pop();
    if (typeof UI !== "undefined" && UI.registrarLog) {
      UI.registrarLog(msg);
    }
  }
};

const DuelEngine = {
  isTagDuel: false,
  turnCount: 1,
  currentPlayer: 0,
  currentPhase: "M1",
  duelOver: false,
  players: [],

  startDuel(configs, startingLP = 8000, tagMode = false) {
    this.isTagDuel = tagMode;
    this.turnCount = 1;
    this.currentPlayer = 0;
    this.currentPhase = "M1";
    this.duelOver = false;
    DuelLogger.clear();
    CardMovement.history = [];
    ChainManager.stack = [];

    this.players = configs.map((cfg, idx) => {
      const mainInstances = cfg.main.map(id => {
        const inst = new CardInstance(id, idx);
        inst.zone = "DECK";
        return inst;
      }).sort(() => Math.random() - 0.5);

      const extraInstances = cfg.extra.map(id => {
        const inst = new CardInstance(id, idx);
        inst.zone = "EXTRA_DECK";
        return inst;
      });

      return {
        id: idx,
        name: cfg.name,
        team: idx % 2,
        isHuman: cfg.isHuman || false,
        lp: startingLP,
        mainDeck: mainInstances,
        extraDeck: extraInstances,
        hand: [],
        monsterZones: [null, null, null, null, null],
        stZones: [null, null, null, null, null],
        fieldZone: null,
        graveyard: [],
        banished: [],
        normalSummonUsed: false
      };
    });

    // Compra inicial de 5 cartas para cada jogador
    this.players.forEach((_, idx) => {
      for (let i = 0; i < 5; i++) this.drawCard(idx, false);
    });

    DuelLogger.log(tagMode ? "Tag Duel 2v2 iniciado! Fase Principal 1." : "Duelo iniciado! Fase Principal 1.");
  },

  getTeamLeader(playerId) {
    return this.isTagDuel ? (playerId % 2) : playerId;
  },

  getFieldMonsters(playerId) {
    const fieldOwner = this.players[this.getTeamLeader(playerId)];
    return fieldOwner.monsterZones.filter(m => m !== null);
  },

  drawCard(playerId, checkDeckOut = true) {
    if (this.duelOver) return null;
    const p = this.players[playerId];
    if (p.mainDeck.length === 0) {
      if (checkDeckOut) {
        DuelLogger.log(`${p.name} não possui cards no Deck para comprar!`);
        this.endDuel(1 - p.team, `Deck Out de ${p.name}!`);
      }
      return null;
    }
    const card = p.mainDeck[0];
    CardMovement.move(card, "HAND", { controller: playerId, reason: "DRAW" });
    if (checkDeckOut) {
      DuelLogger.log(`${p.name} comprou 1 card.`);
    }
    return card;
  },

  normalSummon(playerId, handIdx, targetSlot, position = "ATK", tributeSlots = [], targetForEffect = null) {
    const p = this.players[playerId];
    const card = p.hand[handIdx];
    const check = RuleEngine.canNormalSummon(playerId, card);
    if (!check.ok) return { ok: false, msg: check.reason };

    if (tributeSlots.length !== check.requiredTributes) {
      return { ok: false, msg: `Selecione exatamente ${check.requiredTributes} tributo(s).` };
    }

    const fieldOwner = this.players[this.getTeamLeader(playerId)];
    // Envia tributos ao Cemitério via CardMovement
    for (const s of tributeSlots) {
      const tribMon = fieldOwner.monsterZones[s];
      if (!tribMon) return { ok: false, msg: "Tributo inválido." };
      CardMovement.move(tribMon, "GY", { reason: "TRIBUTE" });
    }

    if (fieldOwner.monsterZones[targetSlot] !== null) {
      return { ok: false, msg: "Zona de Monstros ocupada!" };
    }

    const isSet = position === "SET";
    const finalPos = (isSet || position === "DEF") ? "DEF" : "ATK";

    CardMovement.move(card, "MONSTER_ZONE", {
      controller: this.getTeamLeader(playerId),
      slot: targetSlot,
      position: finalPos,
      faceDown: isSet,
      reason: "NORMAL_SUMMON"
    });

    p.normalSummonUsed = true;

    const summonMsg = isSet
      ? `${p.name} baixou um monstro em Posição de Defesa.`
      : `${p.name} invocou ${card.name} em Posição de Ataque!`;
    DuelLogger.log(summonMsg);

    // Dispara efeitos de Invocação Normal (se virado para cima)
    if (!isSet && card.effects.length > 0) {
      const trig = card.effects.find(e => e.trigger === "ON_NORMAL_SUMMON");
      if (trig) {
        ChainManager.addLink(playerId, card, trig, targetForEffect);
        ChainManager.resolveAll();
      }
    }

    return { ok: true, msg: summonMsg };
  },

  changeBattlePosition(playerId, slotIdx) {
    if (this.currentPlayer !== playerId || !["M1", "M2"].includes(this.currentPhase)) {
      return { ok: false, msg: "Mudança de posição permitida apenas na Main Phase." };
    }
    const fieldOwner = this.players[this.getTeamLeader(playerId)];
    const mon = fieldOwner.monsterZones[slotIdx];
    if (!mon) return { ok: false, msg: "Nenhum monstro neste slot." };
    if (mon.changedPosThisTurn) {
      return { ok: false, msg: "Este monstro já mudou de posição ou foi invocado neste turno." };
    }

    mon.changedPosThisTurn = true;
    if (mon.faceDown) {
      mon.faceDown = false;
      mon.position = "ATK";
      const msg = `Invocação-Virar! ${mon.name} mudou para Posição de Ataque!`;
      DuelLogger.log(msg);
      return { ok: true, msg };
    }

    mon.position = (mon.position === "ATK") ? "DEF" : "ATK";
    const msg = `${mon.name} mudou para Posição de ${mon.position === "ATK" ? "Ataque" : "Defesa"}!`;
    DuelLogger.log(msg);
    return { ok: true, msg };
  },

  canSynchroSummon(playerId, extraIdx) {
    const fieldOwner = this.players[this.getTeamLeader(playerId)];
    const synchroCard = this.players[playerId].extraDeck[extraIdx];
    if (!synchroCard || synchroCard.subtype !== "SYNCHRO") return null;

    let tunerSlot = -1;
    let nonTunerSlot = -1;

    fieldOwner.monsterZones.forEach((m, idx) => {
      if (m && !m.faceDown) {
        if (m.subtype === "TUNER") tunerSlot = idx;
        else nonTunerSlot = idx;
      }
    });

    if (tunerSlot !== -1 && nonTunerSlot !== -1) {
      const totalLevel = fieldOwner.monsterZones[tunerSlot].level + fieldOwner.monsterZones[nonTunerSlot].level;
      if (totalLevel === synchroCard.level) {
        return { tunerSlot, nonTunerSlot };
      }
    }
    return null;
  },

  synchroSummon(playerId, extraIdx) {
    const materials = this.canSynchroSummon(playerId, extraIdx);
    if (!materials) return { ok: false, msg: "Materiais no campo incompatíveis (Requer Regulador + Não-Regulador com soma exata)." };

    const p = this.players[playerId];
    const fieldOwner = this.players[this.getTeamLeader(playerId)];
    const synchroCard = p.extraDeck[extraIdx];

    CardMovement.move(fieldOwner.monsterZones[materials.tunerSlot], "GY", { reason: "SYNCHRO_MATERIAL" });
    CardMovement.move(fieldOwner.monsterZones[materials.nonTunerSlot], "GY", { reason: "SYNCHRO_MATERIAL" });

    const freeSlot = fieldOwner.monsterZones.findIndex(z => z === null);
    CardMovement.move(synchroCard, "MONSTER_ZONE", {
      controller: this.getTeamLeader(playerId),
      slot: freeSlot,
      position: "ATK",
      faceDown: false,
      reason: "SYNCHRO_SUMMON"
    });

    DuelLogger.log(`INVOCAÇÃO-SINCRO: ${synchroCard.name}!`);

    const trig = synchroCard.effects.find(e => e.trigger === "ON_SYNCHRO_SUMMON");
    if (trig) {
      ChainManager.addLink(playerId, synchroCard, trig);
      ChainManager.resolveAll();
    }

    return { ok: true, slot: freeSlot, msg: `INVOCAÇÃO-SINCRO: ${synchroCard.name}!` };
  },

  activateOrSetST(playerId, card, target = null) {
    const check = RuleEngine.canActivateSpellOrTrap(playerId, card, card.zone);
    if (!check.ok) return { ok: false, msg: check.reason };

    const fieldLeader = this.getTeamLeader(playerId);

    // Baixar Armadilha (Set)
    if (card.type === "TRAP" && card.zone === "HAND") {
      const moved = CardMovement.move(card, "ST_ZONE", {
        controller: fieldLeader,
        faceDown: true,
        reason: "SET_TRAP"
      });
      if (!moved) return { ok: false, msg: "Zona de Magias/Armadilhas cheia." };
      const msg = `${this.players[playerId].name} baixou um card na Zona de Magias/Armadilhas.`;
      DuelLogger.log(msg);
      return { ok: true, msg };
    }

    // Ativar Magia (da mão vai para ST_ZONE durante a corrente e depois para o GY)
    if (card.zone === "HAND") {
      const moved = CardMovement.move(card, "ST_ZONE", {
        controller: fieldLeader,
        faceDown: false,
        reason: "ACTIVATE_SPELL"
      });
      if (!moved) return { ok: false, msg: "Zona de Magias/Armadilhas cheia." };
    } else {
      card.faceDown = false;
    }

    const eff = card.effects[0];
    ChainManager.addLink(playerId, card, eff, target);

    // Janela de Resposta da CPU: Se o oponente tiver Julgamento Solene (Spell Speed 3) baixada
    this._verificarRespostaCPU(1 - fieldLeader);

    const resolvedLogs = ChainManager.resolveAll();
    return { ok: true, msg: resolvedLogs[0] || `${card.name} ativado!` };
  },

  _verificarRespostaCPU(cpuLeaderId) {
    const cpuField = this.players[cpuLeaderId];
    if (cpuField.isHuman) return;

    // Verifica se a CPU tem Counter Trap (Spell Speed 3) baixada de turnos anteriores
    const counterTrap = cpuField.stZones.find(st =>
      st && st.faceDown && st.subtype === "COUNTER" && st.setTurn < this.turnCount && cpuField.lp > 1500
    );

    if (counterTrap && ChainManager.stack.length > 0) {
      counterTrap.faceDown = false;
      const topLink = ChainManager.stack[ChainManager.stack.length - 1];
      ChainManager.addLink(cpuLeaderId, counterTrap, counterTrap.effects[0], topLink);
      if (typeof UI !== "undefined") UI.dispararCinematica(`CORRENTE: ${counterTrap.name.toUpperCase()}!`, "TRAP");
    }
  },

  declareAttack(attackerId, atkSlot, defSlot) {
    const check = RuleEngine.canDeclareAttack(attackerId, atkSlot);
    if (!check.ok) return { ok: false, msg: check.reason };

    const atkField = this.players[this.getTeamLeader(attackerId)];
    const enemyLeaderId = 1 - this.getTeamLeader(attackerId);
    const defField = this.players[enemyLeaderId];
    const atkMon = atkField.monsterZones[atkSlot];

    atkMon.attacked = true;
    DuelLogger.log(`${atkMon.name} declarou ataque!`);

    // Battle Step: Verifica Armadilhas de Resposta a Ataque (ex: Força Espelho)
    const battleTrap = defField.stZones.find(st =>
      st && st.faceDown && st.setTurn < this.turnCount && st.effects.some(e => e.trigger === "ON_ATTACK_DECLARED")
    );

    if (battleTrap) {
      battleTrap.faceDown = false;
      const eff = battleTrap.effects.find(e => e.trigger === "ON_ATTACK_DECLARED");
      ChainManager.addLink(enemyLeaderId, battleTrap, eff, atkMon);
      const logs = ChainManager.resolveAll();
      return { ok: true, trapActivated: true, msg: logs[0] || `${battleTrap.name} ativada!` };
    }

    // Ataque Direto
    const hasEnemyMonsters = defField.monsterZones.some(m => m !== null);
    if (!hasEnemyMonsters) {
      this.changeLP(enemyLeaderId, -atkMon.atk, "BATTLE");
      const msg = `${atkMon.name} atacou diretamente! (-${atkMon.atk} LP)`;
      DuelLogger.log(msg);
      return { ok: true, direct: true, msg };
    }

    // Damage Step
    const defMon = defField.monsterZones[defSlot];
    if (!defMon) return { ok: false, msg: "Selecione um monstro alvo do oponente!" };

    if (defMon.faceDown) {
      defMon.faceDown = false;
      DuelLogger.log(`${defMon.name} foi revelado em Posição de Defesa!`);
    }

    const defVal = defMon.position === "ATK" ? defMon.atk : defMon.def;

    if (atkMon.atk > defVal) {
      CardMovement.move(defMon, "GY", { reason: "DESTROY_BATTLE" });
      if (defMon.position === "ATK") {
        const dmg = atkMon.atk - defVal;
        this.changeLP(enemyLeaderId, -dmg, "BATTLE");
        const msg = `${atkMon.name} destruiu ${defMon.name} em batalha! (-${dmg} LP)`;
        DuelLogger.log(msg);
        return { ok: true, msg };
      }
      const msg = `${atkMon.name} destruiu ${defMon.name} em Posição de Defesa!`;
      DuelLogger.log(msg);
      return { ok: true, msg };
    } else if (atkMon.atk < defVal) {
      const dmg = defVal - atkMon.atk;
      this.changeLP(this.getTeamLeader(attackerId), -dmg, "BATTLE");
      if (defMon.position === "ATK") {
        CardMovement.move(atkMon, "GY", { reason: "DESTROY_BATTLE" });
      }
      const msg = `Ataque repelido por ${defMon.name}! (-${dmg} LP)`;
      DuelLogger.log(msg);
      return { ok: true, msg };
    } else {
      if (defMon.position === "ATK") {
        CardMovement.move(atkMon, "GY", { reason: "DESTROY_BATTLE" });
        CardMovement.move(defMon, "GY", { reason: "DESTROY_BATTLE" });
      }
      const msg = `Empate na batalha entre ${atkMon.name} e ${defMon.name}!`;
      DuelLogger.log(msg);
      return { ok: true, msg };
    }
  },

  executeEffect(playerId, sourceCard, effect, target = null) {
    const teamLeader = this.getTeamLeader(playerId);
    const enemyLeader = 1 - teamLeader;

    switch (effect.action) {
      case "DRAW": {
        const c = this.drawCard(playerId, true);
        return c ? `Efeito de ${sourceCard.name}: comprou ${c.name}.` : "";
      }

      case "GAIN_LP": {
        this.changeLP(teamLeader, effect.value, "EFFECT");
        return `Efeito de ${sourceCard.name}: recuperou +${effect.value} LP!`;
      }

      case "DESTROY_ALL_MONSTERS": {
        let count = 0;
        this.players.forEach(pl => {
          pl.monsterZones.forEach(m => {
            if (m) {
              CardMovement.move(m, "GY", { reason: "DESTROY_EFFECT" });
              count++;
            }
          });
        });
        return `${sourceCard.name} destruiu ${count} monstro(s) no campo!`;
      }

      case "DESTROY_ALL_FIELD": {
        this.players.forEach(pl => {
          pl.monsterZones.forEach(m => {
            if (m && m.uid !== sourceCard.uid) CardMovement.move(m, "GY", { reason: "DESTROY_EFFECT" });
          });
          pl.stZones.forEach(st => {
            if (st) CardMovement.move(st, "GY", { reason: "DESTROY_EFFECT" });
          });
        });
        return `${sourceCard.name} arrasou todos os outros cards no campo!`;
      }

      case "DESTROY_OPPONENT_ATK_MONSTERS": {
        const enemyField = this.players[enemyLeader];
        let count = 0;
        enemyField.monsterZones.forEach(m => {
          if (m && m.position === "ATK") {
            CardMovement.move(m, "GY", { reason: "DESTROY_EFFECT" });
            count++;
          }
        });
        return `CORRENTE! ${sourceCard.name} destruiu ${count} monstro(s) em Ataque do oponente!`;
      }

      case "DESTROY_TARGET_ST": {
        if (target && target.zone === "ST_ZONE") {
          CardMovement.move(target, "GY", { reason: "DESTROY_EFFECT" });
          return `${sourceCard.name} destruiu ${target.name}!`;
        }
        return "Nenhum alvo válido.";
      }

      case "SPECIAL_SUMMON_FROM_GY": {
        if (!target || target.zone !== "GY") return "Nenhum alvo no Cemitério selecionado.";
        const fieldOwner = this.players[teamLeader];
        const freeSlot = fieldOwner.monsterZones.findIndex(z => z === null);
        if (freeSlot === -1) return "Sem espaço no campo para Invocação-Especial.";
        CardMovement.move(target, "MONSTER_ZONE", {
          controller: teamLeader,
          slot: freeSlot,
          position: effect.position || "ATK",
          faceDown: false,
          reason: "SPECIAL_SUMMON"
        });
        return `${target.name} foi Invocado por Invocação-Especial do Cemitério!`;
      }

      case "NEGATE_AND_DESTROY": {
        if (target && target.card) {
          target.negated = true;
          CardMovement.move(target.card, "GY", { reason: "NEGATED" });
          return `${sourceCard.name} negou e destruiu ${target.card.name}!`;
        }
        return "";
      }
    }
    return "";
  },

  changeLP(leaderId, delta, _source = "BATTLE") {
    this.players[leaderId].lp = Math.max(0, this.players[leaderId].lp + delta);
    if (typeof UI !== "undefined" && UI.mostrarDanoFlutuante) {
      UI.mostrarDanoFlutuante(leaderId === 0, delta);
    }
    if (this.players[leaderId].lp === 0) {
      this.endDuel(1 - leaderId, "PONTOS DE VIDA ZERADOS");
    }
  },

  endDuel(winningTeam, reason) {
    if (this.duelOver) return;
    this.duelOver = true;
    const playerWon = winningTeam === 0;
    const reward = playerWon ? (this.isTagDuel ? 800 : 500) : 100;

    if (typeof GameState !== "undefined") {
      GameState.profile.money += reward;
      GameState.profile.exp += playerWon ? 150 : 40;
      GameState.save();
    }

    if (typeof UI !== "undefined" && UI.mostrarResultadoDuelo) {
      setTimeout(() => {
        UI.mostrarResultadoDuelo(playerWon, reason, reward);
      }, 850);
    }
  },

  nextTurn() {
    this.turnCount++;
    this.currentPlayer = (this.currentPlayer + 1) % this.players.length;
    this.currentPhase = "M1";
    const activeP = this.players[this.currentPlayer];
    activeP.normalSummonUsed = false;

    const fieldOwner = this.players[this.getTeamLeader(this.currentPlayer)];
    fieldOwner.monsterZones.forEach(m => {
      if (m) {
        m.attacked = false;
        m.changedPosThisTurn = false;
      }
    });

    this.drawCard(this.currentPlayer, true);
  }
};