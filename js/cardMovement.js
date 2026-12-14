let _nextCardUID = 1;

class CardInstance {
  constructor(templateId, ownerId) {
    const base = CARDS_DB[templateId];
    this.uid = `CARD_${_nextCardUID++}`;
    this.id = base.id;
    this.konamiId = base.konamiId;
    this.name = base.name;
    this.type = base.type;
    this.subtype = base.subtype;
    this.attribute = base.attribute;
    this.race = base.race;
    this.level = base.level;
    this.baseAtk = base.atk;
    this.baseDef = base.def;
    this.atk = base.atk;
    this.def = base.def;
    this.archetype = base.archetype;
    this.desc = base.desc;
    this.effects = base.effects ? JSON.parse(JSON.stringify(base.effects)) : [];
    this.imageCropped = base.imageCropped || null;
    this.imageFull = base.imageFull || null;

    // Controle de Propriedade e Localização (Única Fonte de Verdade)
    this.owner = ownerId;
    this.controller = ownerId;
    this.zone = "DECK"; // DECK, EXTRA_DECK, HAND, MONSTER_ZONE, ST_ZONE, FIELD_ZONE, GY, BANISHED
    this.slotIndex = -1;

    // Estados de Campo
    this.position = "ATK"; // ATK ou DEF
    this.faceDown = false;
    this.attacked = false;
    this.changedPosThisTurn = false;
    this.setTurn = -1;
    this.xyzMaterials = [];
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
    this.slotIndex = -1;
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
          owner.monsterZones[cardInstance.slotIndex] = null;
        }
        break;
      case "ST_ZONE":
        if (cardInstance.slotIndex >= 0 && owner.stZones[cardInstance.slotIndex]?.uid === cardInstance.uid) {
          owner.stZones[cardInstance.slotIndex] = null;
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
    const reason = options.reason || "EFFECT"; // DRAW, SUMMON, DESTROY_BATTLE, DESTROY_EFFECT, TRIBUTE, BANISH, RESOLVE, RETURN_HAND

    // 1. Remove obrigatoriamente da zona de origem (impede duplicação)
    ZoneManager.removeFromCurrentZone(cardInstance);

    // 2. Se um monstro do Extra Deck iria para o GY, vai para o GY (ou Extra se Pêndulo), se voltar à mão/deck volta ao Extra Deck
    let finalZone = destZone;
    const isExtraCard = ["FUSION", "SYNCHRO", "XYZ", "LINK"].includes(cardInstance.subtype);
    if (isExtraCard && (destZone === "HAND" || destZone === "DECK")) {
      finalZone = "EXTRA_DECK";
    }

    // 3. Atualiza metadados da instância
    cardInstance.controller = (finalZone === "GY" || finalZone === "BANISHED" || finalZone === "HAND" || finalZone === "DECK" || finalZone === "EXTRA_DECK")
      ? cardInstance.owner
      : targetController;
    cardInstance.zone = finalZone;

    // 4. Insere na zona de destino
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

    // 5. Regista no histórico universal e log de batalha
    const eventRecord = {
      uid: cardInstance.uid,
      cardName: cardInstance.name,
      owner: cardInstance.owner,
      from: fromZone,
      to: finalZone,
      reason
    };
    this.history.push(eventRecord);

    if (finalZone === "GY" && fromZone !== "GY") {
      DuelLogger.log(`${cardInstance.name} foi enviado ao Cemitério (${this._traduzirMotivo(reason)}).`);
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
      RESOLVE: "resolução",
      NEGATED: "ativação negada"
    };
    return mapa[reason] || "efeito";
  }
};