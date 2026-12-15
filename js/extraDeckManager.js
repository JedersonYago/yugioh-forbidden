const ExtraDeckManager = {
  // Verifica se um card do Extra Deck pode ser invocado agora
  canSummonFromExtra(playerId, extraCard) {
    if (DuelEngine.duelOver || DuelEngine.currentPlayer !== playerId) return null;
    if (!["M1", "M2"].includes(DuelEngine.currentPhase)) return null;

    const p = DuelEngine.players[playerId];
    const fieldOwner = DuelEngine.players[DuelEngine.getTeamLeader(playerId)];
    const faceUpMonsters = fieldOwner.monsterZones.filter(m => m && !m.faceDown);

    // 1. SINCRO: 1 Regulador + 1+ Não-Regulador com soma exata de níveis
    if (extraCard.subtype === "SYNCHRO") {
      const tuners = faceUpMonsters.filter(m => m.subtype === "TUNER");
      const nonTuners = faceUpMonsters.filter(m => m.subtype !== "TUNER");
      for (const t of tuners) {
        for (const nt of nonTuners) {
          if (t.level + nt.level === extraCard.level) {
            return { type: "SYNCHRO", materials: [t, nt] };
          }
        }
      }
      return null;
    }

    // 2. XYZ: 2 monstros virados para cima do mesmo Nível que o Rank do Xyz
    if (extraCard.subtype === "XYZ") {
      const matching = faceUpMonsters.filter(m => m.level === extraCard.xyzRank && m.subtype !== "XYZ");
      if (matching.length >= (extraCard.xyzCount || 2)) {
        return { type: "XYZ", materials: matching.slice(0, extraCard.xyzCount || 2) };
      }
      return null;
    }

    // 3. LINK: 2+ monstros virados para cima no campo
    if (extraCard.subtype === "LINK") {
      if (faceUpMonsters.length >= (extraCard.linkMaterialsCount || 2)) {
        return { type: "LINK", materials: faceUpMonsters.slice(0, extraCard.linkMaterialsCount || 2) };
      }
      return null;
    }

    // 4. FUSÃO (via Polimerização ou direto se tiver materiais na mão/campo)
    if (extraCard.subtype === "FUSION" && extraCard.fusionMaterials) {
      const available = [...p.hand, ...faceUpMonsters];
      const used = [];
      for (const reqId of extraCard.fusionMaterials) {
        const found = available.find(c => c.id === reqId && !used.includes(c));
        if (!found) return null;
        used.push(found);
      }
      return { type: "FUSION", materials: used };
    }

    return null;
  },

  summonFromExtra(playerId, extraIdx) {
    const p = DuelEngine.players[playerId];
    const fieldLeader = DuelEngine.getTeamLeader(playerId);
    const fieldOwner = DuelEngine.players[fieldLeader];
    const extraCard = p.extraDeck[extraIdx];
    if (!extraCard) return { ok: false, msg: "Card inválido no Extra Deck." };

    const check = this.canSummonFromExtra(playerId, extraCard);
    if (!check) {
      return { ok: false, msg: `Materiais insuficientes no campo/mão para Invocar ${extraCard.name}!` };
    }

    // Move materiais conforme o tipo de invocação
    if (check.type === "XYZ") {
      // No Xyz, os materiais são anexados sob o monstro Xyz (não vão ao GY ainda!)
      check.materials.forEach(mat => {
        ZoneManager.removeFromCurrentZone(mat);
        mat.zone = "XYZ_MATERIAL";
        mat.slotIndex = -1;
        extraCard.xyzMaterials.push(mat);
      });
    } else {
      const reasonMap = {
        SYNCHRO: "SYNCHRO_MATERIAL",
        LINK: "LINK_MATERIAL",
        FUSION: "FUSION_MATERIAL"
      };
      check.materials.forEach(mat => {
        CardMovement.move(mat, "GY", { reason: reasonMap[check.type] || "MATERIAL" });
      });
    }

    const freeSlot = fieldOwner.monsterZones.findIndex(z => z === null);
    if (freeSlot === -1) return { ok: false, msg: "Sem espaço na Zona de Monstros!" };

    CardMovement.move(extraCard, "MONSTER_ZONE", {
      controller: fieldLeader,
      slot: freeSlot,
      position: "ATK",
      faceDown: false,
      reason: `${check.type}_SUMMON`
    });

    const labelMap = {
      SYNCHRO: "INVOCAÇÃO-SINCRO",
      XYZ: "INVOCAÇÃO-XYZ",
      LINK: "INVOCAÇÃO-LINK",
      FUSION: "INVOCAÇÃO-FUSÃO"
    };
    const title = labelMap[check.type] || "INVOCAÇÃO ESPECIAL";
    DuelLogger.log(`${title}: ${extraCard.name}!`);

    // Efeitos desencadeados na invocação
    const trig = extraCard.effects.find(e => e.trigger === `ON_${check.type}_SUMMON`);
    if (trig) {
      ChainManager.addLink(playerId, extraCard, trig);
      ChainManager.resolveAll();
    }

    return { ok: true, slot: freeSlot, summonType: check.type, msg: `${title}: ${extraCard.name}!` };
  },

  // Desanexa 1 Material Xyz e envia ao Cemitério
  detachXyzMaterial(playerId, xyzMonster) {
    if (!xyzMonster || xyzMonster.subtype !== "XYZ" || xyzMonster.xyzMaterials.length === 0) {
      return { ok: false, msg: "Este monstro Xyz não possui Matérias Xyz anexadas." };
    }
    const mat = xyzMonster.xyzMaterials.pop();
    CardMovement.move(mat, "GY", { reason: "XYZ_DETACH" });

    const eff = xyzMonster.effects[0];
    if (eff) {
      xyzMonster.atk += (eff.value || 500);
      DuelEngine.changeLP(DuelEngine.getTeamLeader(playerId), eff.value || 500, "EFFECT");
    }
    const msg = `${xyzMonster.name} desanexou ${mat.name} -> ganhou +500 ATK e +500 LP!`;
    DuelLogger.log(msg);
    return { ok: true, msg };
  },

  // Coloca Monstro Pêndulo nas Zonas de Escala (Slot 0 ou Slot 4 de Magias/Armadilhas)
  activatePendulumScale(playerId, handIdx) {
    const p = DuelEngine.players[playerId];
    const fieldLeader = DuelEngine.getTeamLeader(playerId);
    const fieldOwner = DuelEngine.players[fieldLeader];
    const card = p.hand[handIdx];

    if (!card || card.subtype !== "PENDULUM") return { ok: false, msg: "Card não é um Monstro Pêndulo." };

    let targetSlot = -1;
    if (fieldOwner.stZones[0] === null) targetSlot = 0;
    else if (fieldOwner.stZones[4] === null) targetSlot = 4;
    else return { ok: false, msg: "As duas Zonas de Escala Pêndulo (extremos esquerdo e direito) já estão ocupadas!" };

    CardMovement.move(card, "ST_ZONE", {
      controller: fieldLeader,
      slot: targetSlot,
      faceDown: false,
      reason: "PENDULUM_SCALE"
    });
    card.isPendulumActive = true;

    const msg = `${card.name} ativado na Escala Pêndulo (Escala ${card.pendulumScale})!`;
    DuelLogger.log(msg);
    return { ok: true, msg };
  },

  // Verifica se as duas escalas estão ativas e invoca monstros compatíveis da mão
  canPendulumSummon(playerId) {
    const p = DuelEngine.players[playerId];
    const fieldOwner = DuelEngine.players[DuelEngine.getTeamLeader(playerId)];
    if (p.pendulumSummonUsed) return { ok: false, reason: "Invocação-Pêndulo já realizada neste turno." };

    const leftScaleCard = fieldOwner.stZones[0];
    const rightScaleCard = fieldOwner.stZones[4];
    if (!leftScaleCard?.isPendulumActive || !rightScaleCard?.isPendulumActive) {
      return { ok: false, reason: "Ative 2 Monstros Pêndulo nas extremidades da Zona de Magias/Armadilhas primeiro." };
    }

    const minLv = Math.min(leftScaleCard.pendulumScale, rightScaleCard.pendulumScale) + 1;
    const maxLv = Math.max(leftScaleCard.pendulumScale, rightScaleCard.pendulumScale) - 1;
    if (minLv > maxLv) return { ok: false, reason: "Intervalo de Escalas Pêndulo inválido." };

    const eligibleHand = p.hand.filter(c => c.type === "MONSTER" && c.level >= minLv && c.level <= maxLv);
    if (eligibleHand.length === 0) {
      return { ok: false, reason: `Nenhum monstro na mão entre os Níveis ${minLv} e ${maxLv}.` };
    }

    return { ok: true, minLv, maxLv, eligibleHand };
  },

  performPendulumSummon(playerId) {
    const check = this.canPendulumSummon(playerId);
    if (!check.ok) return { ok: false, msg: check.reason };

    const p = DuelEngine.players[playerId];
    const fieldLeader = DuelEngine.getTeamLeader(playerId);
    const fieldOwner = DuelEngine.players[fieldLeader];
    let summonedCount = 0;

    for (const mon of check.eligibleHand) {
      const freeSlot = fieldOwner.monsterZones.findIndex(z => z === null);
      if (freeSlot === -1) break;
      CardMovement.move(mon, "MONSTER_ZONE", {
        controller: fieldLeader,
        slot: freeSlot,
        position: "ATK",
        faceDown: false,
        reason: "PENDULUM_SUMMON"
      });
      summonedCount++;
    }

    p.pendulumSummonUsed = true;
    const msg = `INVOCAÇÃO-PÊNDULO! ${summonedCount} monstro(s) invocado(s) simultaneamente!`;
    DuelLogger.log(msg);
    return { ok: true, msg };
  },

  // Invocação-Ritual da mão
  performRitualSummon(playerId, ritualSpellCard) {
    const p = DuelEngine.players[playerId];
    const fieldLeader = DuelEngine.getTeamLeader(playerId);
    const fieldOwner = DuelEngine.players[fieldLeader];

    const ritualMon = p.hand.find(c => c.subtype === "RITUAL");
    if (!ritualMon) return { ok: false, msg: "Você precisa ter um Monstro de Ritual na mão (ex: Mago do Caos Negro)." };

    // Busca tributos na mão (exceto o próprio monstro ritual) e no campo que somem >= Nível do Ritual
    const candidates = [
      ...fieldOwner.monsterZones.filter(m => m !== null),
      ...p.hand.filter(c => c.type === "MONSTER" && c.uid !== ritualMon.uid)
    ];

    let sum = 0;
    const tributes = [];
    for (const c of candidates) {
      tributes.push(c);
      sum += c.level;
      if (sum >= ritualMon.level) break;
    }

    if (sum < ritualMon.level) {
      return { ok: false, msg: `Níveis insuficientes para Ritual (Precisa de ${ritualMon.level}, disponível: ${sum}).` };
    }

    tributes.forEach(t => CardMovement.move(t, "GY", { reason: "RITUAL_TRIBUTE" }));
    const freeSlot = fieldOwner.monsterZones.findIndex(z => z === null);
    CardMovement.move(ritualMon, "MONSTER_ZONE", {
      controller: fieldLeader,
      slot: freeSlot,
      position: "ATK",
      faceDown: false,
      reason: "RITUAL_SUMMON"
    });

    const msg = `INVOCAÇÃO-RITUAL: ${ritualMon.name} desceu ao campo!`;
    DuelLogger.log(msg);
    return { ok: true, msg };
  }
};