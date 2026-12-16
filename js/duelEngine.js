const DuelLogger = {
  entries: [],
  clear() {
    this.entries = [];
  },
  log(msg) {
    this.entries.unshift(msg);
    if (this.entries.length > 45) this.entries.pop();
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
  preventNextBattleDamage: false,
  players: [],
  campaignStage: null,

  startDuel(configs, startingLP = 8000, tagMode = false, options = {}) {
    this.isTagDuel = tagMode;
    this.turnCount = 1;
    this.currentPlayer = 0;
    this.currentPhase = "M1";
    this.duelOver = false;
    this.preventNextBattleDamage = false;
    this.campaignStage = options.campaignStage || null;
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

      const playerLP = cfg.lp || startingLP;
      return {
        id: idx,
        name: cfg.name,
        team: idx % 2,
        isHuman: cfg.isHuman || false,
        maxLp: playerLP,
        lp: playerLP,
        mainDeck: mainInstances,
        extraDeck: extraInstances,
        hand: [],
        monsterZones: [null, null, null, null, null],
        stZones: [null, null, null, null, null],
        fieldZone: null,
        graveyard: [],
        banished: [],
        normalSummonUsed: false,
        pendulumSummonUsed: false
      };
    });

    if (this.campaignStage && this.campaignStage.initialField) {
      const fieldInst = new CardInstance(this.campaignStage.initialField, 1);
      fieldInst.zone = "FIELD_ZONE";
      fieldInst.controller = 1;
      this.players[1].fieldZone = fieldInst;
      DuelLogger.log(`TEMPLO ATIVO: ${this.campaignStage.name} iniciou o duelo sob o efeito de ${fieldInst.name}!`);
    }

    this.players.forEach((_, idx) => {
      for (let i = 0; i < 5; i++) this.drawCard(idx, false);
    });

    this.verificarExodia();

    if (!this.campaignStage?.initialField && !this.duelOver) {
      DuelLogger.log(tagMode ? "Tag Duel 2v2 iniciado! Fase Principal 1." : "Duelo iniciado! (Regra: Sem ataque no Turno 1).");
    }
  },

  getTeamLeader(playerId) {
    return this.isTagDuel ? (playerId % 2) : playerId;
  },

  getFieldMonsters(playerId) {
    const fieldOwner = this.players[this.getTeamLeader(playerId)];
    return fieldOwner.monsterZones.filter(m => m !== null);
  },

  // Verifica vitória automática por ter as 5 partes de Exodia na mão
  verificarExodia() {
    if (this.duelOver) return;
    const exodiaParts = [33396948, 7902349, 70903634, 44519536, 8124921];
    this.players.forEach(p => {
      const handKonamiIds = p.hand.map(c => c.konamiId);
      const hasAll5 = exodiaParts.every(id => handKonamiIds.includes(id));
      if (hasAll5) {
        DuelLogger.log(`✨ EXODIA, O PROIBIDO REUNIDO NA MÃO DE ${p.name.toUpperCase()}!`);
        this.endDuel(p.team, "VITÓRIA ESPECIAL: EXODIA, O PROIBIDO!");
      }
    });
  },

  // Calcula ATK e DEF considerando Magias de Campo, Equipamentos, Contínuas e Efeitos
  getEffectiveStats(monster) {
    let atk = monster.atk + (monster.tempAtkMod || 0);
    let def = monster.def;

    // 1. Bônus de Magia de Campo
    const activeField = this.players[0]?.fieldZone || this.players[1]?.fieldZone;
    if (activeField) {
      if (activeField.id === "FIELD_MOUNTAIN" && ["Dragão", "Besta Alada", "Trovão"].includes(monster.race)) {
        atk += 200;
        def += 200;
      } else if (activeField.id === "FIELD_YAMI") {
        if (["Demônio", "Mago"].includes(monster.race)) { atk += 200; def += 200; }
        if (monster.race === "Fada") { atk = Math.max(0, atk - 200); def = Math.max(0, def - 200); }
      } else if (activeField.id === "FIELD_UMI") {
        if (["Peixe", "Serpente Marinha", "Trovão", "Aqua"].includes(monster.race)) { atk += 200; def += 200; }
        if (["Máquina", "Piro"].includes(monster.race)) { atk = Math.max(0, atk - 200); def = Math.max(0, def - 200); }
      } else if (activeField.fieldAtkBoost) {
        atk += activeField.fieldAtkBoost;
      }
    }

    // 2. Bônus de Cartas de Equipamento vinculadas a este monstro
    this.players.forEach(pl => {
      pl.stZones.forEach(st => {
        if (st && !st.faceDown && st.equippedToUid === monster.uid) {
          atk += (st.equipAtkBonus || 0);
          def += (st.equipDefBonus || 0);
        }
      });
    });

    // 3. Efeitos Contínuos próprios (ex: Pequena Maga Negra / Decodificador Transmissor)
    if (!monster.negatedEffects && !monster.faceDown) {
      if (monster.id === "MON_DARK_MAGICIAN_GIRL") {
        const gyMagicians = [...this.players[0].graveyard, ...this.players[1].graveyard]
          .filter(c => c.id === "MON_006" || c.id === "RIT_001").length;
        atk += gyMagicians * 300;
      }
      if (monster.id === "EXTRA_LINK_001") {
        const owner = this.players[monster.controller];
        const allies = owner.monsterZones.filter(m => m && m.uid !== monster.uid).length;
        atk += allies * 500;
      }
    }

    return { atk: Math.max(0, atk), def: Math.max(0, def) };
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
      this.verificarExodia();
    }
    return card;
  },

  normalSummon(playerId, handIdx, targetSlot, position = "ATK", tributeSlots = [], targetForEffect = null, onComplete = null) {
    const p = this.players[playerId];
    const card = p.hand[handIdx];
    const check = RuleEngine.canNormalSummon(playerId, card);
    if (!check.ok) return { ok: false, msg: check.reason };

    if (tributeSlots.length !== check.requiredTributes) {
      return { ok: false, msg: `Selecione exatamente ${check.requiredTributes} tributo(s).` };
    }

    const fieldOwner = this.players[this.getTeamLeader(playerId)];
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

    // Dispara efeito de Invocação Normal (se virado para cima)
    if (!isSet && card.effects.length > 0) {
      const trig = card.effects.find(e => e.trigger === "ON_NORMAL_SUMMON");
      if (trig) {
        ChainManager.addLink(playerId, card, trig, targetForEffect);
      }
    }

    // Abre Janela de Corrente para resposta à Invocação (ex: Tributo Torrencial / Buraco Armadilha sem Fundo)
    ChainManager.runChainWindow(playerId, "SUMMON_OCCURRED", () => {
      if (typeof UI !== "undefined") UI.renderizar();
      if (onComplete) onComplete();
    });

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

      const flipEff = mon.effects?.find(e => e.trigger === "ON_FLIP");
      if (flipEff && !mon.negatedEffects) {
        ChainManager.addLink(playerId, mon, flipEff);
        ChainManager.runChainWindow(playerId, "SUMMON_OCCURRED", () => {
          if (typeof UI !== "undefined") UI.renderizar();
        });
      }
      return { ok: true, msg };
    }

    mon.position = (mon.position === "ATK") ? "DEF" : "ATK";
    const msg = `${mon.name} mudou para Posição de ${mon.position === "ATK" ? "Ataque" : "Defesa"}!`;
    DuelLogger.log(msg);
    return { ok: true, msg };
  },

  // Ativa Efeito de Ignição de um monstro virado para cima no campo ou Magia Contínua
  activateFieldIgnition(playerId, card) {
    if (this.currentPlayer !== playerId || !["M1", "M2"].includes(this.currentPhase)) {
      return { ok: false, msg: "Efeitos de Ignição só podem ser ativados na sua Main Phase." };
    }
    if (card.usedEffectThisTurn) {
      return { ok: false, msg: "Você já ativou o efeito deste card neste turno." };
    }
    if (card.negatedEffects) {
      return { ok: false, msg: "Os efeitos deste card estão negados!" };
    }

    if (card.subtype === "XYZ" && card.xyzMaterials?.length > 0 && typeof ExtraDeckManager !== "undefined") {
      card.usedEffectThisTurn = true;
      return ExtraDeckManager.detachXyzMaterial(playerId, card);
    }

    const ignEff = card.effects?.find(e => e.trigger === "IGNITION");
    if (!ignEff) return { ok: false, msg: "Este card não possui efeito ativável no momento." };

    card.usedEffectThisTurn = true;
    ChainManager.addLink(playerId, card, ignEff);
    ChainManager.runChainWindow(playerId, "CHAIN_LINK", () => {
      if (typeof UI !== "undefined") UI.renderizar();
    });
    return { ok: true, msg: `Efeito de ${card.name} ativado!` };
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
    if (typeof ExtraDeckManager !== "undefined") {
      return ExtraDeckManager.summonFromExtra(playerId, extraIdx);
    }
    return { ok: false, msg: "ExtraDeckManager não carregado." };
  },

  activateOrSetST(playerId, card, target = null, onResolved = null) {
    const check = RuleEngine.canActivateSpellOrTrap(playerId, card, card.zone);
    if (!check.ok) return { ok: false, msg: check.reason };

    const fieldLeader = this.getTeamLeader(playerId);

    // 1. Magia de Campo
    if (card.type === "SPELL" && card.subtype === "FIELD") {
      this.players.forEach(pl => {
        if (pl.fieldZone) {
          CardMovement.move(pl.fieldZone, "GY", { reason: "FIELD_REPLACED" });
        }
      });

      const ownerPlayer = this.players[fieldLeader];
      ZoneManager.removeFromCurrentZone(card);
      card.zone = "FIELD_ZONE";
      card.controller = fieldLeader;
      card.fieldAtkBoost = card.effects[0]?.atkBoost || 0;
      ownerPlayer.fieldZone = card;

      const msg = `MAGIA DE CAMPO ATIVADA: ${card.name}! O ambiente da arena mudou!`;
      DuelLogger.log(msg);
      if (onResolved) onResolved();
      return { ok: true, isFieldSpell: true, theme: card.fieldTheme, msg };
    }

    // 2. Baixar Armadilha (Set)
    if (card.type === "TRAP" && card.zone === "HAND") {
      const moved = CardMovement.move(card, "ST_ZONE", {
        controller: fieldLeader,
        faceDown: true,
        reason: "SET_TRAP"
      });
      if (!moved) return { ok: false, msg: "Zona de Magias/Armadilhas cheia." };
      const msg = `${this.players[playerId].name} baixou um card na Zona de Magias/Armadilhas.`;
      DuelLogger.log(msg);
      if (onResolved) onResolved();
      return { ok: true, msg };
    }

    // 3. Ativar Magia ou Armadilha na Corrente!
    const eff = card.effects[0] || { trigger: "ACTIVATE", speed: card.subtype === "QUICK_PLAY" ? 2 : 1, action: "TEMP_ATK_MOD", value: 500 };
    ChainManager.addLink(playerId, card, eff, target);

    ChainManager.runChainWindow(playerId, "CHAIN_LINK", (logs) => {
      if (typeof UI !== "undefined") UI.renderizar();
      if (onResolved) onResolved(logs);
    });

    return { ok: true, msg: `${card.name} ativado na Corrente!` };
  },

  declareAttack(attackerId, atkSlot, defSlot, onComplete = null) {
    const check = RuleEngine.canDeclareAttack(attackerId, atkSlot);
    if (!check.ok) return { ok: false, msg: check.reason };

    const atkField = this.players[this.getTeamLeader(attackerId)];
    const enemyLeaderId = 1 - this.getTeamLeader(attackerId);
    const defField = this.players[enemyLeaderId];
    const atkMon = atkField.monsterZones[atkSlot];

    atkMon.attacked = true;
    this.preventNextBattleDamage = false;
    DuelLogger.log(`⚔️ ${atkMon.name} declarou ataque!`);

    // Battle Step: Abre Janela de Corrente para Armadilhas de Ataque / Magias Rápidas / Kuriboh!
    const battleLink = {
      linkNumber: 0,
      playerId: attackerId,
      card: atkMon,
      isAttackDeclaration: true
    };
    this._currentAttackContext = { attackerId, atkMon, atkSlot, defSlot };

    ChainManager.runChainWindow(attackerId, "ATTACK_DECLARED", () => {
      // Verifica se o atacante ainda está no campo e em Ataque após resolver a corrente!
      if (!atkField.monsterZones[atkSlot] || atkMon.zone !== "MONSTER_ZONE" || atkMon.position !== "ATK" || this.duelOver) {
        DuelLogger.log(`O ataque de ${atkMon.name} foi interrompido!`);
        if (typeof UI !== "undefined") UI.renderizar();
        if (onComplete) onComplete();
        return;
      }

      const atkVal = this.getEffectiveStats(atkMon).atk;
      const hasEnemyMonsters = defField.monsterZones.some(m => m !== null);

      // Ataque Direto
      if (!hasEnemyMonsters) {
        if (!this.preventNextBattleDamage) {
          this.changeLP(enemyLeaderId, -atkVal, "BATTLE");
          DuelLogger.log(`${atkMon.name} atacou diretamente! (-${atkVal} LP)`);
        } else {
          DuelLogger.log(`Dano de batalha reduzido a 0!`);
        }
        if (typeof UI !== "undefined") UI.renderizar();
        if (onComplete) onComplete();
        return;
      }

      // Battle Replay: Se o alvo original sumiu do slot, redireciona para o primeiro monstro disponível
      let targetSlot = defSlot;
      if (!defField.monsterZones[targetSlot]) {
        targetSlot = defField.monsterZones.findIndex(m => m !== null);
      }

      const defMon = defField.monsterZones[targetSlot];
      if (!defMon) {
        if (typeof UI !== "undefined") UI.renderizar();
        if (onComplete) onComplete();
        return;
      }

      // Damage Step: Vira monstro em Defesa para cima e dispara Flip Effect
      let triggeredFlip = false;
      if (defMon.faceDown) {
        defMon.faceDown = false;
        DuelLogger.log(`${defMon.name} foi revelado no Damage Step!`);
        const flipEff = defMon.effects?.find(e => e.trigger === "ON_FLIP");
        if (flipEff && !defMon.negatedEffects) {
          triggeredFlip = true;
          this.executeEffect(enemyLeaderId, defMon, flipEff);
        }
      }

      // Se o efeito Flip destruiu o atacante, encerra o cálculo
      if (!atkField.monsterZones[atkSlot] || atkMon.zone !== "MONSTER_ZONE") {
        if (typeof UI !== "undefined") UI.renderizar();
        if (onComplete) onComplete();
        return;
      }

      const defStats = this.getEffectiveStats(defMon);
      const defVal = defMon.position === "ATK" ? defStats.atk : defStats.def;

      if (atkVal > defVal) {
        CardMovement.move(defMon, "GY", { reason: "DESTROY_BATTLE" });
        if (defMon.position === "ATK") {
          const dmg = this.preventNextBattleDamage ? 0 : (atkVal - defVal);
          if (dmg > 0) this.changeLP(enemyLeaderId, -dmg, "BATTLE");
          DuelLogger.log(`${atkMon.name} destruiu ${defMon.name} em batalha! (-${dmg} LP)`);
        } else {
          DuelLogger.log(`${atkMon.name} destruiu ${defMon.name} em Posição de Defesa!`);
        }
      } else if (atkVal < defVal) {
        const dmg = this.preventNextBattleDamage ? 0 : (defVal - atkVal);
        if (dmg > 0) this.changeLP(this.getTeamLeader(attackerId), -dmg, "BATTLE");
        if (defMon.position === "ATK") {
          CardMovement.move(atkMon, "GY", { reason: "DESTROY_BATTLE" });
          DuelLogger.log(`${defMon.name} destruiu ${atkMon.name} no contra-ataque! (-${dmg} LP)`);
        } else {
          DuelLogger.log(`Defesa de ${defMon.name} repeliu o ataque! (-${dmg} LP)`);
        }
      } else {
        if (defMon.position === "ATK") {
          CardMovement.move(atkMon, "GY", { reason: "DESTROY_BATTLE" });
          CardMovement.move(defMon, "GY", { reason: "DESTROY_BATTLE" });
          DuelLogger.log(`Empate! Ambos ${atkMon.name} e ${defMon.name} foram destruídos!`);
        } else {
          DuelLogger.log(`Empate contra ${defMon.name} em Defesa! Nenhum monstro destruído.`);
        }
      }

      if (typeof UI !== "undefined") UI.renderizar();
      if (onComplete) onComplete();
    });

    return { ok: true, msg: `${atkMon.name} iniciou ataque!` };
  },

  executeEffect(playerId, sourceCard, effect, target = null) {
    const teamLeader = this.getTeamLeader(playerId);
    const enemyLeader = 1 - teamLeader;

    switch (effect.action) {
      case "DRAW": {
        const count = effect.value || 1;
        let drawn = 0;
        for (let i = 0; i < count; i++) {
          if (this.drawCard(playerId, true)) drawn++;
        }
        return `${sourceCard.name}: comprou ${drawn} card(s).`;
      }

      case "GAIN_LP": {
        this.changeLP(teamLeader, effect.value || 1000, "EFFECT");
        return `${sourceCard.name}: recuperou +${effect.value || 1000} LP!`;
      }

      case "BURN_OPPONENT_LP": {
        const dmg = effect.value || 800;
        this.changeLP(enemyLeader, -dmg, "EFFECT");
        return `${sourceCard.name}: causou ${dmg} de dano ao oponente!`;
      }

      case "PREVENT_BATTLE_DAMAGE": {
        this.preventNextBattleDamage = true;
        return `${sourceCard.name}: dano de batalha zerado!`;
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

      case "DESTROY_OPPONENT_MONSTERS": {
        const enemyField = this.players[enemyLeader];
        let count = 0;
        enemyField.monsterZones.forEach(m => {
          if (m) {
            CardMovement.move(m, "GY", { reason: "DESTROY_EFFECT" });
            count++;
          }
        });
        return `${sourceCard.name} destruiu ${count} monstro(s) do oponente!`;
      }

      case "DESTROY_ALL_ST": {
        let count = 0;
        this.players.forEach(pl => {
          pl.stZones.forEach(st => {
            if (st && st.uid !== sourceCard.uid) {
              CardMovement.move(st, "GY", { reason: "DESTROY_EFFECT" });
              count++;
            }
          });
        });
        return `${sourceCard.name} destruiu ${count} Magia(s)/Armadilha(s) no campo!`;
      }

      case "DESTROY_ALL_FIELD": {
        this.players.forEach(pl => {
          pl.monsterZones.forEach(m => {
            if (m && m.uid !== sourceCard.uid) CardMovement.move(m, "GY", { reason: "DESTROY_EFFECT" });
          });
          pl.stZones.forEach(st => {
            if (st && st.uid !== sourceCard.uid) CardMovement.move(st, "GY", { reason: "DESTROY_EFFECT" });
          });
        });
        return `${sourceCard.name} destruiu todos os outros cards no campo!`;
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
        return `${sourceCard.name} destruiu ${count} monstro(s) em Ataque!`;
      }

      case "DESTROY_ATTACKING_MONSTER": {
        const atkMon = this._currentAttackContext?.atkMon;
        if (atkMon && atkMon.zone === "MONSTER_ZONE") {
          CardMovement.move(atkMon, "GY", { reason: "DESTROY_EFFECT" });
          return `${sourceCard.name} destruiu o atacante ${atkMon.name}!`;
        }
        return "Nenhum atacante no campo.";
      }

      case "MAGIC_CYLINDER": {
        const atkMon = this._currentAttackContext?.atkMon;
        if (atkMon && atkMon.zone === "MONSTER_ZONE") {
          const dmg = this.getEffectiveStats(atkMon).atk;
          this.preventNextBattleDamage = true;
          atkMon.position = "DEF";
          this.changeLP(enemyLeader, -dmg, "EFFECT");
          return `${sourceCard.name} refletiu ${dmg} de dano de volta ao atacante!`;
        }
        return "";
      }

      case "DESTROY_SUMMONED_MONSTER": {
        const enemyField = this.players[enemyLeader];
        const lastMon = [...enemyField.monsterZones].reverse().find(m => m !== null);
        if (lastMon) {
          CardMovement.move(lastMon, "GY", { reason: "DESTROY_EFFECT" });
          return `${sourceCard.name} destruiu ${lastMon.name} na invocação!`;
        }
        return "";
      }

      case "BANISH_SUMMONED_MONSTER": {
        const enemyField = this.players[enemyLeader];
        const lastMon = [...enemyField.monsterZones].reverse().find(m => m !== null);
        if (lastMon) {
          CardMovement.move(lastMon, "BANISHED", { reason: "BANISH_EFFECT" });
          return `${sourceCard.name} baniu ${lastMon.name} do jogo!`;
        }
        return "";
      }

      case "DESTROY_STRONGEST_ENEMY": {
        const enemyField = this.players[enemyLeader];
        const monsters = enemyField.monsterZones.filter(m => m !== null);
        if (monsters.length > 0) {
          monsters.sort((a, b) => b.atk - a.atk);
          CardMovement.move(monsters[0], "GY", { reason: "DESTROY_EFFECT" });
          return `Efeito Flip de ${sourceCard.name} destruiu ${monsters[0].name}!`;
        }
        return "";
      }

      case "DESTROY_TARGET_MONSTER": {
        const mon = target?.zone === "MONSTER_ZONE" ? target : this.players[enemyLeader].monsterZones.find(m => m !== null);
        if (mon) {
          CardMovement.move(mon, "GY", { reason: "DESTROY_EFFECT" });
          return `${sourceCard.name} destruiu ${mon.name}!`;
        }
        return "Nenhum monstro alvo.";
      }

      case "BANISH_TARGET_MONSTER": {
        const mon = target?.zone === "MONSTER_ZONE" ? target : this.players[enemyLeader].monsterZones.find(m => m !== null);
        if (mon) {
          CardMovement.move(mon, "BANISHED", { reason: "BANISH_EFFECT" });
          return `${sourceCard.name} baniu ${mon.name}!`;
        }
        return "Nenhum monstro alvo.";
      }

      case "BOUNCE_TARGET_MONSTER": {
        const mon = target?.zone === "MONSTER_ZONE" ? target : this.players[enemyLeader].monsterZones.find(m => m !== null);
        if (mon) {
          CardMovement.move(mon, "HAND", { reason: "RETURN_HAND" });
          return `${sourceCard.name} devolveu ${mon.name} à mão!`;
        }
        return "Nenhum monstro alvo.";
      }

      case "DESTROY_TARGET_ST": {
        const st = target?.zone === "ST_ZONE" ? target : this.players[enemyLeader].stZones.find(z => z !== null);
        if (st) {
          CardMovement.move(st, "GY", { reason: "DESTROY_EFFECT" });
          return `${sourceCard.name} destruiu ${st.name}!`;
        }
        return "Nenhum alvo válido.";
      }

      case "BOOK_OF_MOON": {
        const mon = target?.zone === "MONSTER_ZONE" ? target : this.players[enemyLeader].monsterZones.find(m => m && !m.faceDown);
        if (mon) {
          mon.position = "DEF";
          mon.faceDown = true;
          return `${sourceCard.name} colocou ${mon.name} em Defesa com a face para baixo!`;
        }
        return "";
      }

      case "CHANGE_TARGET_POSITION": {
        const mon = target?.zone === "MONSTER_ZONE" ? target : this.players[enemyLeader].monsterZones.find(m => m !== null);
        if (mon) {
          mon.faceDown = false;
          mon.position = mon.position === "ATK" ? "DEF" : "ATK";
          return `${sourceCard.name} mudou ${mon.name} para Posição de ${mon.position}!`;
        }
        return "";
      }

      case "EQUIP_MONSTER": {
        const mon = target?.zone === "MONSTER_ZONE" ? target : this.players[teamLeader].monsterZones.find(m => m && !m.faceDown);
        if (mon) {
          sourceCard.equippedToUid = mon.uid;
          sourceCard.equipAtkBonus = effect.atkBoost || 700;
          sourceCard.equipDefBonus = effect.defBoost || 500;
          return `${sourceCard.name} equipou ${mon.name} (+${sourceCard.equipAtkBonus} ATK)!`;
        }
        CardMovement.move(sourceCard, "GY", { reason: "NO_EQUIP_TARGET" });
        return "Nenhum monstro válido para equipar.";
      }

      case "FLIP_ALL_ENEMY_FACEUP_AND_LOCK_ATTACK": {
        sourceCard.blocksAttacks = true;
        this.players[enemyLeader].monsterZones.forEach(m => {
          if (m && m.faceDown) m.faceDown = false;
        });
        return `${sourceCard.name}: todos os monstros inimigos foram revelados e não podem atacar!`;
      }

      case "NEGATE_MONSTER_EFFECT_AND_BOOST": {
        const mon = target?.zone === "MONSTER_ZONE" ? target : this.players[enemyLeader].monsterZones.find(m => m && !m.faceDown);
        if (mon) {
          mon.negatedEffects = true;
          mon.tempAtkMod += 400;
          return `Os efeitos de ${mon.name} foram negados!`;
        }
        return "";
      }

      case "TEMP_ATK_MOD": {
        const val = effect.value || 500;
        const targetPool = val >= 0
          ? this.players[teamLeader].monsterZones.find(m => m && !m.faceDown)
          : this.players[enemyLeader].monsterZones.find(m => m && !m.faceDown);
        const mon = target?.zone === "MONSTER_ZONE" ? target : targetPool;
        if (mon) {
          mon.tempAtkMod += val;
          return `${mon.name} teve seu ATK alterado em ${val >= 0 ? "+" + val : val}!`;
        }
        return "";
      }

      case "SPECIAL_SUMMON_FROM_GY": {
        if (!target || target.zone !== "GY") return "Nenhum alvo no Cemitério.";
        const fieldOwner = this.players[teamLeader];
        const freeSlot = fieldOwner.monsterZones.findIndex(z => z === null);
        if (freeSlot === -1) return "Sem espaço no campo.";
        CardMovement.move(target, "MONSTER_ZONE", {
          controller: teamLeader,
          slot: freeSlot,
          position: effect.position || "ATK",
          faceDown: false,
          reason: "SPECIAL_SUMMON"
        });
        return `${target.name} foi Invocado por Invocação-Especial do Cemitério!`;
      }

      case "SPECIAL_SUMMON_FROM_HAND": {
        const p = this.players[playerId];
        const mon = target?.zone === "HAND" ? target : p.hand.find(c => c.type === "MONSTER" && getTributosNecessarios(c) === 0);
        const freeSlot = this.players[teamLeader].monsterZones.findIndex(z => z === null);
        if (mon && freeSlot !== -1) {
          CardMovement.move(mon, "MONSTER_ZONE", { controller: teamLeader, slot: freeSlot, position: "ATK", reason: "SPECIAL_SUMMON" });
          return `${mon.name} foi Invocado por Invocação-Especial da mão!`;
        }
        return "";
      }

      case "SEARCH_DECK_TO_HAND": {
        const p = this.players[playerId];
        const found = target?.zone === "DECK" ? target : p.mainDeck.find(c => c.type === "MONSTER");
        if (found) {
          CardMovement.move(found, "HAND", { controller: playerId, reason: "SEARCH" });
          p.mainDeck.sort(() => Math.random() - 0.5);
          this.verificarExodia();
          return `${found.name} foi adicionado do Deck à mão!`;
        }
        return "";
      }

      case "AUTO_SEARCH_MONSTER": {
        const p = this.players[playerId];
        const found = p.mainDeck.find(c => c.type === "MONSTER" && c.atk <= 1500);
        if (found) {
          CardMovement.move(found, "HAND", { controller: playerId, reason: "SEARCH" });
          p.mainDeck.sort(() => Math.random() - 0.5);
          this.verificarExodia();
          return `Efeito de ${sourceCard.name}: adicionou ${found.name} do Deck à mão!`;
        }
        return "";
      }

      case "SEARCH_BY_ID": {
        const p = this.players[playerId];
        let added = 0;
        for (let i = 0; i < (effect.count || 1); i++) {
          const found = p.mainDeck.find(c => c.id === effect.searchId);
          if (found) {
            CardMovement.move(found, "HAND", { controller: playerId, reason: "SEARCH" });
            added++;
          }
        }
        p.mainDeck.sort(() => Math.random() - 0.5);
        return `Adicionou ${added} cópia(s) do Deck à mão!`;
      }

      case "TIME_WIZARD_ROULETTE": {
        const heads = Math.random() >= 0.45;
        if (heads) {
          this.players[enemyLeader].monsterZones.forEach(m => {
            if (m) CardMovement.move(m, "GY", { reason: "DESTROY_EFFECT" });
          });
          return `Mago do Tempo acertou CARA! Todos os monstros do oponente foram destruídos!`;
        } else {
          this.players[teamLeader].monsterZones.forEach(m => {
            if (m) CardMovement.move(m, "GY", { reason: "DESTROY_EFFECT" });
          });
          this.changeLP(teamLeader, -500, "EFFECT");
          return `Mago do Tempo deu COROA! Seus monstros foram destruídos e você perdeu 500 LP!`;
        }
      }

      case "PERFORM_FUSION": {
        const fusionIdx = this.players[playerId].extraDeck.findIndex(
          c => c.subtype === "FUSION" && ExtraDeckManager.canSummonFromExtra(playerId, c)
        );
        if (fusionIdx === -1) return "Nenhum Monstro de Fusão com materiais disponíveis.";
        const res = ExtraDeckManager.summonFromExtra(playerId, fusionIdx);
        return res.msg;
      }

      case "PERFORM_RITUAL": {
        const res = ExtraDeckManager.performRitualSummon(playerId, sourceCard);
        return res.msg;
      }

      case "NEGATE_AND_DESTROY": {
        if (target && target.card) {
          target.negated = true;
          CardMovement.move(target.card, "GY", { reason: "NEGATED" });
          return `${sourceCard.name} negou e destruiu ${target.card.name}!`;
        }
        return "";
      }

      case "NEGATE_EFFECT_ONLY": {
        if (target) {
          target.negated = true;
          return `${sourceCard.name} negou o efeito de ${target.card?.name || "alvo"}!`;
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

    if (this.campaignStage && typeof CampaignMode !== "undefined") {
      if (playerWon) {
        const campResult = CampaignMode.processarVitoriaCampanha(
          this.campaignStage,
          this.turnCount,
          this.players[0].lp
        );
        if (typeof UI !== "undefined" && UI.mostrarResultadoDuelo) {
          setTimeout(() => {
            UI.mostrarResultadoDuelo(true, reason, campResult.totalDP, campResult);
          }, 850);
        }
      } else {
        if (typeof UI !== "undefined" && UI.mostrarResultadoDuelo) {
          setTimeout(() => {
            UI.mostrarResultadoDuelo(false, reason, 50, {
              rank: "D",
              dialogue: this.campaignStage.dialogueLose
            });
          }, 850);
        }
      }
      return;
    }

    const reward = playerWon ? (this.isTagDuel ? 800 : 500) : 100;
    if (typeof GameState !== "undefined") {
      GameState.profile.money += reward;
      GameState.profile.exp += playerWon ? 150 : 40;
      GameState.save();
    }

    if (typeof UI !== "undefined" && UI.mostrarResultadoDuelo) {
      setTimeout(() => {
        UI.mostrarResultadoDuelo(playerWon, reason, reward, null);
      }, 850);
    }
  },

  nextTurn() {
    this.turnCount++;
    this.currentPlayer = (this.currentPlayer + 1) % this.players.length;
    this.currentPhase = "M1";
    const activeP = this.players[this.currentPlayer];
    activeP.normalSummonUsed = false;
    activeP.pendulumSummonUsed = false;

    // Reseta bloqueios temporários e estados por turno
    this.players.forEach(pl => {
      pl.stZones.forEach(st => {
        if (st && st.blocksAttacks && st.owner === this.currentPlayer) {
          st.blocksAttacks = false;
        }
      });
    });

    const fieldOwner = this.players[this.getTeamLeader(this.currentPlayer)];
    fieldOwner.monsterZones.forEach(m => {
      if (m) {
        m.attacked = false;
        m.changedPosThisTurn = false;
        m.usedEffectThisTurn = false;
        m.negatedEffects = false;
        m.tempAtkMod = 0;
      }
    });

    this.drawCard(this.currentPlayer, true);
  }
};