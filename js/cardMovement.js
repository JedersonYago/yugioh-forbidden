let _nextCardUID = 1;

class CardInstance {
  constructor(templateId, ownerId) {
    const base = CARDS_DB[templateId] || CARDS_DB.MON_001;
    this.uid = `CARD_${_nextCardUID++}`;
    this.id = base.id;
    this.konamiId = base.konamiId;
    this.name = base.name;
    this.type = base.type;
    this.subtype = base.subtype;
    this.attribute = base.attribute;
    this.race = base.race;
    this.level = base.level;
    this.pendulumScale = base.pendulumScale || 0;
    this.xyzRank = base.xyzRank || 0;
    this.xyzCount = base.xyzCount || 0;
    this.linkRating = base.linkRating || 0;
    this.linkMaterialsCount = base.linkMaterialsCount || 0;
    this.fusionMaterials = base.fusionMaterials || null;
    this.fieldTheme = base.fieldTheme || null;
    this.baseAtk = base.atk;
    this.baseDef = base.def;
    this.atk = base.atk;
    this.def = base.def;
    this.archetype = base.archetype;
    this.desc = base.desc;
    this.effects = base.effects ? JSON.parse(JSON.stringify(base.effects)) : [];
    this.imageCropped = base.imageCropped || null;
    this.imageFull = base.imageFull || null;

    this.owner = ownerId;
    this.controller = ownerId;
    this.zone = "DECK";
    this.slotIndex = -1;

    this.position = "ATK";
    this.faceDown = false;
    this.attacked = false;
    this.changedPosThisTurn = false;
    this.setTurn = -1;
    this.usedEffectThisTurn = false;
    this.negatedEffects = false;
    this.tempAtkMod = 0;

    // Vínculos de Xyz, Pêndulo e Equipamentos
    this.xyzMaterials = [];
    this.isPendulumActive = false;
    this.equippedToUid = null;
    this.equipAtkBonus = 0;
    this.equipDefBonus = 0;
  }

  sincronizarImagem() {
    const base = CARDS_DB[this.id];
    if (base && base.imageCropped) {
      this.imageCropped = base.imageCropped;
      this.imageFull = base.imageFull;
      this.name = base.name;
    }
  }

  resetFieldState() {
    this.atk = this.baseAtk;
    this.def = this.baseDef;
    this.position = "ATK";
    this.faceDown = false;
    this.attacked = false;
    this.changedPosThisTurn = false;
    this.usedEffectThisTurn = false;
    this.negatedEffects = false;
    this.tempAtkMod = 0;
    this.slotIndex = -1;
    this.isPendulumActive = false;
    this.equippedToUid = null;
    this.equipAtkBonus = 0;
    this.equipDefBonus = 0;
  }
}

const ZoneManager = {
  removeFromCurrentZone(cardInstance) {
    const owner = DuelEngine.players[cardInstance.controller];
    if (!owner) return;

    switch (cardInstance.zone) {
      case "DECK":
        owner.mainDeck = owner.mainDeck.filter(c => c.uid !== cardInstance.uid);
        break;
      case "EXTRA_DECK":
        owner.extraDeck = owner.extraDeck.filter(c => c.uid !== cardInstance.uid);
        break;
      case "HAND":
        owner.hand = owner.hand.filter(c => c.uid !== cardInstance.uid);
        break;
      case "MONSTER_ZONE":
        if (cardInstance.slotIndex >= 0 && owner.monsterZones[cardInstance.slotIndex]?.uid === cardInstance.uid) {
          // 1. Envia Matérias Xyz ao Cemitério
          if (cardInstance.xyzMaterials && cardInstance.xyzMaterials.length > 0) {
            while (cardInstance.xyzMaterials.length > 0) {
              const mat = cardInstance.xyzMaterials.pop();
              CardMovement.move(mat, "GY", { reason: "XYZ_MATERIAL_SENT" });
            }
          }
          // 2. Envia qualquer Carta de Equipamento vinculada a este monstro ao Cemitério
          DuelEngine.players.forEach(pl => {
            pl.stZones.forEach(st => {
              if (st && st.equippedToUid === cardInstance.uid) {
                CardMovement.move(st, "GY", { reason: "EQUIP_TARGET_LEFT" });
              }
            });
          });
          owner.monsterZones[cardInstance.slotIndex] = null;
        }
        break;
      case "ST_ZONE":
        if (cardInstance.slotIndex >= 0 && owner.stZones[cardInstance.slotIndex]?.uid === cardInstance.uid) {
          owner.stZones[cardInstance.slotIndex] = null;
        }
        break;
      case "FIELD_ZONE":
        if (owner.fieldZone?.uid === cardInstance.uid) {
          owner.fieldZone = null;
        }
        break;
      case "GY":
        owner.graveyard = owner.graveyard.filter(c => c.uid !== cardInstance.uid);
        break;
      case "BANISHED":
        owner.banished = owner.banished.filter(c => c.uid !== cardInstance.uid);
        break;
    }
  }
};

const CardMovement = {
  history: [],

  move(cardInstance, destZone, options = {}) {
    if (!cardInstance) return false;
    const fromZone = cardInstance.zone;
    const targetController = options.controller !== undefined ? options.controller : cardInstance.owner;
    const destOwner = DuelEngine.players[targetController];
    const reason = options.reason || "EFFECT";

    ZoneManager.removeFromCurrentZone(cardInstance);

    let finalZone = destZone;
    const isExtraCard = ["FUSION", "SYNCHRO", "XYZ", "LINK"].includes(cardInstance.subtype);
    if (isExtraCard && (destZone === "HAND" || destZone === "DECK")) {
      finalZone = "EXTRA_DECK";
    }

    cardInstance.controller = (["GY", "BANISHED", "HAND", "DECK", "EXTRA_DECK"].includes(finalZone))
      ? cardInstance.owner
      : targetController;
    cardInstance.zone = finalZone;

    switch (finalZone) {
      case "HAND":
        cardInstance.resetFieldState();
        destOwner.hand.push(cardInstance);
        break;

      case "MONSTER_ZONE": {
        const slot = options.slot !== undefined ? options.slot : destOwner.monsterZones.findIndex(z => z === null);
        if (slot === -1 || destOwner.monsterZones[slot] !== null) return false;
        cardInstance.slotIndex = slot;
        cardInstance.position = options.position || "ATK";
        cardInstance.faceDown = options.faceDown || false;
        cardInstance.attacked = false;
        cardInstance.changedPosThisTurn = true;
        destOwner.monsterZones[slot] = cardInstance;
        break;
      }

      case "ST_ZONE": {
        const slot = options.slot !== undefined ? options.slot : destOwner.stZones.findIndex(z => z === null);
        if (slot === -1 || destOwner.stZones[slot] !== null) return false;
        cardInstance.slotIndex = slot;
        cardInstance.faceDown = options.faceDown || false;
        cardInstance.setTurn = DuelEngine.turnCount;
        destOwner.stZones[slot] = cardInstance;
        break;
      }

      case "GY":
        cardInstance.resetFieldState();
        destOwner.graveyard.push(cardInstance);
        break;

      case "BANISHED":
        cardInstance.resetFieldState();
        cardInstance.faceDown = options.faceDown || false;
        destOwner.banished.push(cardInstance);
        break;

      case "DECK":
        cardInstance.resetFieldState();
        if (options.toTop) destOwner.mainDeck.unshift(cardInstance);
        else {
          destOwner.mainDeck.push(cardInstance);
          if (options.shuffle !== false) destOwner.mainDeck.sort(() => Math.random() - 0.5);
        }
        break;

      case "EXTRA_DECK":
        cardInstance.resetFieldState();
        destOwner.extraDeck.push(cardInstance);
        break;
    }

    this.history.push({
      uid: cardInstance.uid,
      cardName: cardInstance.name,
      owner: cardInstance.owner,
      from: fromZone,
      to: finalZone,
      reason
    });

    if (finalZone === "GY" && fromZone !== "GY") {
      DuelLogger.log(`${cardInstance.name} foi enviado ao Cemitério (${this._traduzirMotivo(reason)}).`);
      // Dispara efeitos de cards que ativam quando enviados ao Cemitério (ex: Sangan / Bruxa)
      if (!cardInstance.negatedEffects && cardInstance.effects?.some(e => e.trigger === "ON_SENT_TO_GY")) {
        const eff = cardInstance.effects.find(e => e.trigger === "ON_SENT_TO_GY");
        DuelEngine.executeEffect(cardInstance.owner, cardInstance, eff);
      }
    } else if (finalZone === "BANISHED") {
      DuelLogger.log(`${cardInstance.name} foi banido do jogo!`);
    }

    return true;
  },

  _traduzirMotivo(reason) {
    const mapa = {
      DESTROY_BATTLE: "destruído em batalha",
      DESTROY_EFFECT: "destruído por efeito",
      TRIBUTE: "tributo",
      SYNCHRO_MATERIAL: "material Sincro",
      FUSION_MATERIAL: "material Fusão",
      LINK_MATERIAL: "material Link",
      RITUAL_TRIBUTE: "tributo Ritual",
      XYZ_DETACH: "desanexado de Xyz",
      EQUIP_TARGET_LEFT: "monstro equipado deixou o campo",
      FIELD_REPLACED: "campo substituído",
      DISCARD_COST: "custo de ativação",
      HAND_LIMIT: "limite de 6 cards na End Phase",
      RESOLVE: "resolução",
      NEGATED: "ativação negada"
    };
    return mapa[reason] || "efeito";
  }
};