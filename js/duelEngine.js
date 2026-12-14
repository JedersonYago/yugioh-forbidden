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

    this.players = configs.map((cfg, idx) => {
      const main = cfg.main.map(id => ({ ...CARDS_DB[id] })).sort(() => Math.random() - 0.5);
      const extra = cfg.extra.map(id => ({ ...CARDS_DB[id] }));
      return {
        id: idx,
        name: cfg.name,
        team: idx % 2,
        isHuman: cfg.isHuman || false,
        lp: startingLP,
        mainDeck: main,
        extraDeck: extra,
        hand: [],
        monsterZones: [null, null, null, null, null],
        stZones: [null, null, null, null, null],
        graveyard: [],
        normalSummonUsed: false
      };
    });

    this.players.forEach((_, idx) => {
      for (let i = 0; i < 5; i++) this.drawCard(idx, false);
    });
  },

  getTeamLeader(playerId) {
    return this.isTagDuel ? (playerId % 2) : playerId;
  },

  drawCard(playerId, checkDeckOut = true) {
    if (this.duelOver) return null;
    const p = this.players[playerId];
    if (p.mainDeck.length === 0) {
      if (checkDeckOut) this.endDuel(1 - p.team, `Deck Out de ${p.name}!`);
      return null;
    }
    const card = p.mainDeck.shift();
    p.hand.push(card);
    return card;
  },

  normalSummon(playerId, handIdx, targetSlot, position = "ATK", tributeSlots = []) {
    const p = this.players[playerId];
    const fieldOwner = this.players[this.getTeamLeader(playerId)];
    const card = p.hand[handIdx];

    if (!card || card.type !== "MONSTER" || p.normalSummonUsed) return { ok: false, msg: "Invocação inválida." };
    const req = getTributosNecessarios(card);
    if (tributeSlots.length !== req) return { ok: false, msg: `Requer ${req} tributo(s).` };

    tributeSlots.forEach(s => {
      if (fieldOwner.monsterZones[s]) {
        fieldOwner.graveyard.push(fieldOwner.monsterZones[s].card);
        fieldOwner.monsterZones[s] = null;
      }
    });

    if (fieldOwner.monsterZones[targetSlot] !== null) return { ok: false, msg: "Espaço ocupado!" };

    const isSetOrDef = (position === "SET" || position === "DEF");
    const finalPos = isSetOrDef ? "DEF" : "ATK";

    p.hand.splice(handIdx, 1);
    p.normalSummonUsed = true;
    fieldOwner.monsterZones[targetSlot] = {
      card,
      position: finalPos,
      faceDown: (position === "SET"),
      attacked: false,
      changedPosThisTurn: true
    };

    let logExtra = "";
    if (finalPos === "ATK" && card.effect && card.effect.trigger === "ON_NORMAL_SUMMON") {
      logExtra = " | " + this.resolveEffect(playerId, card.effect);
    }

    const msgAcao = position === "SET"
      ? "Um monstro foi baixado em Modo de Defesa!"
      : `${card.name} foi invocado em Modo de Ataque!${logExtra}`;

    return { ok: true, msg: msgAcao };
  },

  changeBattlePosition(playerId, slotIdx) {
    if (this.currentPlayer !== playerId || (this.currentPhase !== "M1" && this.currentPhase !== "M2")) {
      return { ok: false, msg: "Só é possível mudar posição na Main Phase." };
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
      return { ok: true, msg: `Invocação-Virar! ${mon.card.name} mudou para Modo de Ataque!` };
    }

    mon.position = (mon.position === "ATK") ? "DEF" : "ATK";
    return { ok: true, msg: `${mon.card.name} mudou para Modo de ${mon.position === "ATK" ? "Ataque" : "Defesa"}!` };
  },

  canSynchroSummon(playerId, extraIdx) {
    const fieldOwner = this.players[this.getTeamLeader(playerId)];
    const synchroCard = this.players[playerId].extraDeck[extraIdx];
    if (!synchroCard) return null;

    let tunerSlot = -1;
    let nonTunerSlot = -1;

    fieldOwner.monsterZones.forEach((m, idx) => {
      if (m && !m.faceDown) {
        if (m.card.subtype === "TUNER") tunerSlot = idx;
        else nonTunerSlot = idx;
      }
    });

    if (tunerSlot !== -1 && nonTunerSlot !== -1) {
      const totalLevel = fieldOwner.monsterZones[tunerSlot].card.level + fieldOwner.monsterZones[nonTunerSlot].card.level;
      if (totalLevel === synchroCard.level) {
        return { tunerSlot, nonTunerSlot };
      }
    }
    return null;
  },

  synchroSummon(playerId, extraIdx) {
    const materials = this.canSynchroSummon(playerId, extraIdx);
    if (!materials) return { ok: false, msg: "Materiais no campo incompatíveis (Precisa Regulador Nv.3 + Monstro Nv.4)." };

    const p = this.players[playerId];
    const fieldOwner = this.players[this.getTeamLeader(playerId)];
    const synchroCard = p.extraDeck.splice(extraIdx, 1)[0];

    fieldOwner.graveyard.push(fieldOwner.monsterZones[materials.tunerSlot].card);
    fieldOwner.graveyard.push(fieldOwner.monsterZones[materials.nonTunerSlot].card);
    fieldOwner.monsterZones[materials.tunerSlot] = null;
    fieldOwner.monsterZones[materials.nonTunerSlot] = null;

    const freeSlot = fieldOwner.monsterZones.findIndex(z => z === null);
    fieldOwner.monsterZones[freeSlot] = {
      card: synchroCard,
      position: "ATK",
      faceDown: false,
      attacked: false,
      changedPosThisTurn: true
    };

    let extraLog = "";
    if (synchroCard.effect && synchroCard.effect.trigger === "ON_SYNCHRO_SUMMON") {
      extraLog = " | " + this.resolveEffect(playerId, synchroCard.effect);
    }
    return { ok: true, slot: freeSlot, msg: `INVOCAÇÃO-SINCRO: ${synchroCard.name}!${extraLog}` };
  },

  activateSpellOrSetTrap(playerId, handIdx) {
    const p = this.players[playerId];
    const fieldOwner = this.players[this.getTeamLeader(playerId)];
    const card = p.hand[handIdx];

    if (card.type === "SPELL") {
      p.hand.splice(handIdx, 1);
      fieldOwner.graveyard.push(card);
      const res = this.resolveEffect(playerId, card.effect);
      return { ok: true, msg: `Magia ativada: ${card.name}! ${res}` };
    }

    if (card.type === "TRAP") {
      const freeSlot = fieldOwner.stZones.findIndex(z => z === null);
      if (freeSlot === -1) return { ok: false, msg: "Zona de Magias/Armadilhas cheia!" };
      p.hand.splice(handIdx, 1);
      fieldOwner.stZones[freeSlot] = { card, faceDown: true };
      return { ok: true, msg: `Armadilha baixada (Set) na Zona ${freeSlot + 1}.` };
    }
    return { ok: false, msg: "Ação inválida." };
  },

  declareAttack(attackerId, atkSlot, defSlot) {
    if (this.turnCount === 1) return { ok: false, msg: "Não é permitido atacar no 1º turno!" };
    const atkField = this.players[this.getTeamLeader(attackerId)];
    const enemyLeaderId = 1 - this.getTeamLeader(attackerId);
    const defField = this.players[enemyLeaderId];

    const atkMon = atkField.monsterZones[atkSlot];
    if (!atkMon || atkMon.position !== "ATK" || atkMon.attacked) return { ok: false, msg: "Monstro não pode atacar." };

    atkMon.attacked = true;

    const trapIdx = defField.stZones.findIndex(st => st && st.card.effect && st.card.effect.trigger === "ON_ATTACK_DECLARED");
    if (trapIdx !== -1) {
      const trap = defField.stZones[trapIdx].card;
      defField.stZones[trapIdx] = null;
      defField.graveyard.push(trap);
      atkField.graveyard.push(atkMon.card);
      atkField.monsterZones[atkSlot] = null;
      return { ok: true, msg: `CORRENTE! ${trap.name} ativada! ${atkMon.card.name} foi destruído!` };
    }

    const hasEnemyMonsters = defField.monsterZones.some(m => m !== null);
    if (!hasEnemyMonsters) {
      this.changeLP(enemyLeaderId, -atkMon.card.atk);
      return { ok: true, direct: true, msg: `${atkMon.card.name} atacou diretamente! (-${atkMon.card.atk} LP)` };
    }

    const defMon = defField.monsterZones[defSlot];
    if (!defMon) return { ok: false, msg: "Selecione um monstro alvo do oponente!" };

    defMon.faceDown = false;
    const defVal = defMon.position === "ATK" ? defMon.card.atk : defMon.card.def;

    if (atkMon.card.atk > defVal) {
      defField.graveyard.push(defMon.card);
      defField.monsterZones[defSlot] = null;
      if (defMon.position === "ATK") {
        const dmg = atkMon.card.atk - defVal;
        this.changeLP(enemyLeaderId, -dmg);
        return { ok: true, destroyedEnemySlot: defSlot, msg: `${atkMon.card.name} destruiu ${defMon.card.name}! (-${dmg} LP)` };
      }
      return { ok: true, destroyedEnemySlot: defSlot, msg: `${atkMon.card.name} destruiu ${defMon.card.name} em Defesa!` };
    } else if (atkMon.card.atk < defVal) {
      const dmg = defVal - atkMon.card.atk;
      this.changeLP(this.getTeamLeader(attackerId), -dmg);
      if (defMon.position === "ATK") {
        atkField.graveyard.push(atkMon.card);
        atkField.monsterZones[atkSlot] = null;
      }
      return { ok: true, msg: `Ataque repelido! Você sofreu -${dmg} LP!` };
    } else {
      if (defMon.position === "ATK") {
        atkField.graveyard.push(atkMon.card);
        atkField.monsterZones[atkSlot] = null;
        defField.graveyard.push(defMon.card);
        defField.monsterZones[defSlot] = null;
      }
      return { ok: true, destroyedEnemySlot: defSlot, msg: "Empate na batalha!" };
    }
  },

  resolveEffect(playerId, effect) {
    const teamLeader = this.getTeamLeader(playerId);
    const enemyLeader = 1 - teamLeader;

    if (effect.action === "DRAW") {
      const c = this.drawCard(playerId);
      return c ? `Comprou ${c.name}.` : "";
    }
    if (effect.action === "GAIN_LP") {
      this.changeLP(teamLeader, effect.value);
      return `Ganhou +${effect.value} LP!`;
    }
    if (effect.action === "DESTROY_ENEMY_MONSTER") {
      const enemyField = this.players[enemyLeader];
      const targetIdx = enemyField.monsterZones.findIndex(m => m !== null);
      if (targetIdx !== -1) {
        const destroyed = enemyField.monsterZones[targetIdx].card;
        enemyField.graveyard.push(destroyed);
        enemyField.monsterZones[targetIdx] = null;
        return `${destroyed.name} foi destruído pelo efeito!`;
      }
      return "Nenhum monstro inimigo para destruir.";
    }
    return "";
  },

  changeLP(leaderId, delta) {
    this.players[leaderId].lp = Math.max(0, this.players[leaderId].lp + delta);
    if (typeof UI !== "undefined") {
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

    if (typeof UI !== "undefined") {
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