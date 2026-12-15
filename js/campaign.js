const CAMPAIGN_STAGES = [
  // ATO I: EGITO ANTIGO & PRAÇA DE DUELOS
  {
    id: "STAGE_01",
    act: 1,
    actTitle: "ATO I • EGITO ANTIGO & PRAÇA DE DUELOS",
    name: "Simon Muran",
    title: "Guardião do Palácio",
    avatar: "SM",
    lp: 4000,
    rewardDP: 300,
    initialField: null,
    dialogueBefore: "Jovem duelista, antes de enfrentar os Magos dos Templos, prove que domina os fundamentos do Duelo!",
    dialogueWin: "Excelente! Você compreende o coração das cartas. Siga em frente!",
    dialogueLose: "Ainda lhe falta prática. Ajuste seu baralho e tente novamente.",
    mainDeck: [
      "MON_001", "MON_001", "MON_001", "MON_007", "MON_007", "MON_007",
      "MON_002", "MON_002", "MON_004", "MON_004",
      "FIELD_MOUNTAIN", "SPELL_003", "TRAP_001",
      "MON_001", "MON_007", "MON_002", "MON_001", "MON_007", "MON_002", "MON_004"
    ],
    extraDeck: [],
    drops: ["MON_001", "MON_007", "MON_002", "FIELD_MOUNTAIN"]
  },
  {
    id: "STAGE_02",
    act: 1,
    actTitle: "ATO I • EGITO ANTIGO & PRAÇA DE DUELOS",
    name: "Teana",
    title: "Duelista da Praça",
    avatar: "TN",
    lp: 5000,
    rewardDP: 400,
    initialField: null,
    dialogueBefore: "Não me subestime só porque estamos na praça! Meus Magos Pêndulo vão surpreender você!",
    dialogueWin: "Incrível! Pegue este card como lembrança da nossa batalha.",
    dialogueLose: "Hihi! Eu avisei que meus Magos eram rápidos!",
    mainDeck: [
      "PEND_001", "PEND_001", "PEND_002", "PEND_002",
      "MON_001", "MON_001", "MON_007", "MON_007", "MON_002", "MON_002",
      "SPELL_002", "SPELL_003", "TRAP_001", "TRAP_001",
      "MON_001", "MON_007", "MON_002", "PEND_001", "PEND_002", "MON_004"
    ],
    extraDeck: [],
    drops: ["PEND_001", "PEND_002", "SPELL_003", "TRAP_001"]
  },
  {
    id: "STAGE_03",
    act: 1,
    actTitle: "ATO I • EGITO ANTIGO & PRAÇA DE DUELOS",
    name: "Jono",
    title: "Guerreiro Impulsivo",
    avatar: "JN",
    lp: 6000,
    rewardDP: 500,
    initialField: null,
    dialogueBefore: "Ei! Vamos resolver isso no duelo! Meus Guerreiros HERÓI e minha Fusão não perdem para ninguém!",
    dialogueWin: "Caramba, você é forte mesmo! Os Templos Elementais estão logo adiante!",
    dialogueLose: "Ha! Vitória total! Treine mais e volte quando quiser!",
    mainDeck: [
      "MON_001", "MON_001", "MON_001", "MON_007", "MON_007", "MON_007",
      "MON_002", "MON_002", "MON_005", "MON_005",
      "SPELL_FUSION", "SPELL_FUSION", "SPELL_003", "TRAP_001",
      "MON_001", "MON_007", "MON_002", "MON_005", "SPELL_002", "TRAP_001"
    ],
    extraDeck: ["EXTRA_FUS_001"],
    drops: ["SPELL_FUSION", "EXTRA_FUS_001", "MON_005", "MON_002"]
  },

  // ATO II: OS MAGOS DOS TEMPLOS (CADA UM INICIA COM SUA MAGIA DE CAMPO ATIVA!)
  {
    id: "STAGE_04",
    act: 2,
    actTitle: "ATO II • OS MAGOS DOS TEMPLOS",
    name: "Mago da Montanha",
    title: "Guardião do Pico Dourado",
    avatar: "MM",
    lp: 7000,
    rewardDP: 650,
    initialField: "FIELD_MOUNTAIN",
    dialogueBefore: "Bem-vindo ao Templo da Montanha! Aqui nos picos elevados, meus Dragões ganham poder supremo!",
    dialogueWin: "Você conquistou o cume da Montanha... O Templo do Oceano espera por você.",
    dialogueLose: "Os ventos da Montanha varreram suas estratégias!",
    mainDeck: [
      "FIELD_MOUNTAIN", "FIELD_MOUNTAIN",
      "MON_001", "MON_001", "MON_001", "MON_002", "MON_002", "MON_004", "MON_004",
      "MON_003", "MON_003", "MON_005", "MON_005",
      "SPELL_002", "SPELL_003", "TRAP_001", "TRAP_001",
      "MON_001", "MON_002", "MON_004"
    ],
    extraDeck: ["EXTRA_001", "EXTRA_002"],
    drops: ["FIELD_MOUNTAIN", "EXTRA_002", "MON_003", "SPELL_002"]
  },
  {
    id: "STAGE_05",
    act: 2,
    actTitle: "ATO II • OS MAGOS DOS TEMPLOS",
    name: "Mago do Oceano",
    title: "Senhor das Marés (Umi)",
    avatar: "MO",
    lp: 7500,
    rewardDP: 750,
    initialField: "FIELD_UMI",
    dialogueBefore: "Nas profundezas de Umi, suas máquinas enferrujam enquanto minhas forças dominam as ondas!",
    dialogueWin: "As águas se acalmaram diante da sua força. Siga para o Templo das Trevas.",
    dialogueLose: "Você foi engolido pela fúria do Oceano Lendário!",
    mainDeck: [
      "FIELD_UMI", "FIELD_UMI",
      "MON_002", "MON_002", "MON_002", "MON_001", "MON_001", "MON_007", "MON_007",
      "MON_005", "MON_005", "SPELL_001", "SPELL_002", "SPELL_003",
      "TRAP_001", "TRAP_001", "TRAP_002",
      "MON_002", "MON_001", "MON_007"
    ],
    extraDeck: ["EXTRA_XYZ_001"],
    drops: ["FIELD_UMI", "SPELL_001", "EXTRA_XYZ_001", "TRAP_001"]
  },
  {
    id: "STAGE_06",
    act: 2,
    actTitle: "ATO II • OS MAGOS DOS TEMPLOS",
    name: "Mago das Trevas",
    title: "Sacerdote de Yami",
    avatar: "MT",
    lp: 8000,
    rewardDP: 900,
    initialField: "FIELD_YAMI",
    dialogueBefore: "As sombras de Yami fortalecem os Magos e Demônios! Contemple o poder do Mago Negro!",
    dialogueWin: "Impossível! A luz do seu deck dissipou o santuário de Yami...",
    dialogueLose: "A escuridão eterna consumiu seus Pontos de Vida!",
    mainDeck: [
      "FIELD_YAMI", "FIELD_YAMI",
      "MON_006", "MON_006", "MON_005", "MON_005", "MON_005",
      "MON_004", "MON_004", "MON_002", "MON_002",
      "RIT_001", "SPELL_RITUAL", "SPELL_002", "SPELL_003",
      "TRAP_001", "TRAP_002",
      "MON_004", "MON_002", "MON_007"
    ],
    extraDeck: ["EXTRA_LINK_001"],
    drops: ["FIELD_YAMI", "MON_006", "RIT_001", "SPELL_RITUAL"]
  },

  // ATO III: GUARDIÕES DAS RELÍQUIAS
  {
    id: "STAGE_07",
    act: 3,
    actTitle: "ATO III • GUARDIÕES DAS RELÍQUIAS",
    name: "Guardião do Labirinto",
    title: "Mestre das Armadilhas",
    avatar: "GL",
    lp: 8000,
    rewardDP: 1100,
    initialField: null,
    dialogueBefore: "Ninguém atravessa o Labirinto Subterrâneo sem cair em minhas armadilhas e invocações Xyz!",
    dialogueWin: "Você encontrou a saída do Labirinto! Prepare-se para enfrentar o Príncipe Seto.",
    dialogueLose: "Você ficou preso para sempre nas paredes do Labirinto!",
    mainDeck: [
      "MON_002", "MON_002", "MON_002", "MON_004", "MON_004", "MON_004",
      "MON_005", "MON_005", "MON_006", "MON_006",
      "SPELL_001", "SPELL_002", "SPELL_003", "SPELL_003",
      "TRAP_001", "TRAP_001", "TRAP_002", "TRAP_002",
      "MON_002", "MON_004"
    ],
    extraDeck: ["EXTRA_XYZ_001", "EXTRA_001", "EXTRA_LINK_001"],
    drops: ["TRAP_002", "EXTRA_XYZ_001", "EXTRA_001", "SPELL_001"]
  },
  {
    id: "STAGE_08",
    act: 3,
    actTitle: "ATO III • GUARDIÕES DAS RELÍQUIAS",
    name: "Príncipe Seto",
    title: "Portador do Dragão Branco",
    avatar: "ST",
    lp: 8000,
    rewardDP: 1400,
    initialField: "FIELD_MOUNTAIN",
    dialogueBefore: "Apenas os mais fortes merecem o poder supremo. Testemunhe a fúria do Dragão Branco de Olhos Azuis!",
    dialogueWin: "Você derrotou meus Dragões... Heishin está no trono sombrio. Vá detê-lo!",
    dialogueLose: "Patético! O Dragão Branco de Olhos Azuis é invencível!",
    mainDeck: [
      "MON_003", "MON_003", "MON_003",
      "MON_005", "MON_005", "MON_002", "MON_002", "MON_004", "MON_004",
      "FIELD_MOUNTAIN", "SPELL_001", "SPELL_002", "SPELL_002", "SPELL_003",
      "TRAP_001", "TRAP_002",
      "MON_002", "MON_004", "MON_001", "MON_007"
    ],
    extraDeck: ["EXTRA_002", "EXTRA_XYZ_001", "EXTRA_LINK_001"],
    drops: ["MON_003", "SPELL_002", "EXTRA_002", "TRAP_002"]
  },

  // ATO IV: O CONFRONTO FINAL
  {
    id: "STAGE_09",
    act: 4,
    actTitle: "ATO IV • O CONFRONTO FINAL",
    name: "Sumo Sacerdote Heishin",
    title: "Usurpador do Milênio",
    avatar: "HS",
    lp: 9000,
    rewardDP: 1800,
    initialField: "FIELD_YAMI",
    dialogueBefore: "Curvem-se diante do poder das Relíquias do Milênio! Nem mesmo seus Sincros ou Xyz salvarão você!",
    dialogueWin: "N-Não pode ser! Meu império das sombras está desmoronando!",
    dialogueLose: "Ajoelhe-se diante do poder absoluto de Heishin!",
    mainDeck: [
      "MON_003", "MON_003", "MON_006", "MON_006", "MON_005", "MON_005",
      "MON_002", "MON_002", "MON_004", "MON_004",
      "FIELD_YAMI", "SPELL_001", "SPELL_002", "SPELL_002", "SPELL_003",
      "TRAP_001", "TRAP_002", "TRAP_002",
      "MON_002", "MON_004"
    ],
    extraDeck: ["EXTRA_001", "EXTRA_002", "EXTRA_XYZ_001", "EXTRA_LINK_001"],
    drops: ["MON_003", "MON_006", "TRAP_002", "EXTRA_LINK_001"]
  },
  {
    id: "STAGE_10",
    act: 4,
    actTitle: "ATO IV • O CONFRONTO FINAL",
    name: "DarkNite",
    title: "Imperador das Memórias Proibidas",
    avatar: "DN",
    lp: 10000,
    rewardDP: 2500,
    initialField: "FIELD_YAMI",
    dialogueBefore: "Eu sou a encarnação de todas as cartas proibidas! Este será o duelo final pelo destino do mundo!",
    dialogueWin: "MAGNÍFICO! Você conquistou o título de Rei dos Duelistas das Memórias Proibidas!",
    dialogueLose: "As trevas selaram seu destino para toda a eternidade...",
    mainDeck: [
      "MON_003", "MON_003", "MON_003", "MON_006", "MON_006", "RIT_001", "SPELL_RITUAL",
      "MON_002", "MON_002", "MON_004", "MON_004",
      "FIELD_YAMI", "SPELL_001", "SPELL_002", "SPELL_002", "SPELL_003",
      "TRAP_001", "TRAP_002", "TRAP_002", "MON_005"
    ],
    extraDeck: ["EXTRA_001", "EXTRA_002", "EXTRA_XYZ_001", "EXTRA_LINK_001", "EXTRA_FUS_001"],
    drops: ["MON_003", "SPELL_002", "TRAP_002", "EXTRA_001", "EXTRA_XYZ_001"]
  }
];

const CampaignMode = {
  selectedStage: null,
  currentTab: "STORY", // STORY ou FREE_DUEL
  activeCampaignStage: null,

  open() {
    GameState.ensureCampaignInitialized();
    this.render();
  },

  setTab(tabName, btnEl) {
    this.currentTab = tabName;
    document.querySelectorAll(".camp-tab").forEach(b => b.classList.remove("active"));
    if (btnEl) btnEl.classList.add("active");
    this.render();
  },

  render() {
    const camp = GameState.profile.campaign;
    const dpEl = document.getElementById("camp-dp-balance");
    const progEl = document.getElementById("camp-progress-text");
    const listEl = document.getElementById("campaign-stages-list");
    if (!listEl) return;

    const defeatedCount = camp.defeatedIds.length;
    if (dpEl) dpEl.innerText = `${GameState.profile.money} DP`;
    if (progEl) progEl.innerText = `${defeatedCount} / ${CAMPAIGN_STAGES.length} DERROTADOS`;

    listEl.innerHTML = "";

    let lastAct = 0;
    CAMPAIGN_STAGES.forEach((stage, index) => {
      const isDefeated = camp.defeatedIds.includes(stage.id);
      const isUnlocked = index <= camp.unlockedIndex;

      // Na aba FREE_DUEL, mostra apenas oponentes já derrotados
      if (this.currentTab === "FREE_DUEL" && !isDefeated) return;

      if (this.currentTab === "STORY" && stage.act !== lastAct) {
        lastAct = stage.act;
        const actBanner = document.createElement("div");
        actBanner.className = "campaign-act-divider";
        actBanner.innerText = stage.actTitle;
        listEl.appendChild(actBanner);
      }

      const wins = camp.winsByStage[stage.id] || 0;
      const fieldBadge = stage.initialField
        ? `<span class="stage-field-pill">CAMPO: ${CARDS_DB[stage.initialField]?.name.toUpperCase()}</span>`
        : `<span class="stage-field-pill neutral">CAMPO: PADRÃO</span>`;

      const card = document.createElement("div");
      card.className = "campaign-stage-card" + (isDefeated ? " defeated" : "") + (!isUnlocked ? " locked" : "");

      card.innerHTML = `
        <div class="stage-left">
          <div class="stage-avatar ${isDefeated ? "cleared" : ""}">${isUnlocked ? stage.avatar : "🔒"}</div>
          <div class="stage-info">
            <div class="stage-name-line">
              <strong>${isUnlocked ? stage.name : "Duelista Bloqueado"}</strong>
              ${isDefeated ? `<span class="cleared-badge">✓ VENCIDO (${wins}x)</span>` : ""}
            </div>
            <div class="stage-subtitle">${isUnlocked ? stage.title : "Derrote o oponente anterior para desbloquear"}</div>
            <div class="stage-tags">
              <span class="stage-lp-pill">LP: ${stage.lp}</span>
              <span class="stage-dp-pill">+${stage.rewardDP} DP</span>
              ${isUnlocked ? fieldBadge : ""}
            </div>
          </div>
        </div>
        <div class="stage-right">
          <button class="btn-primary" style="padding:9px 16px; font-size:12px;" ${isUnlocked ? "" : "disabled"} onclick="CampaignMode.abrirDialogoPreDuelo('${stage.id}')">
            ${this.currentTab === "FREE_DUEL" ? "DUELO LIVRE" : (isDefeated ? "REJOGAR" : "DESAFIAR")}
          </button>
        </div>
      `;

      listEl.appendChild(card);
    });

    if (this.currentTab === "FREE_DUEL" && defeatedCount === 0) {
      listEl.innerHTML = `<p style="color:#8ea6cc; text-align:center; padding:40px;">Vença duelistas no Modo História para desbloqueá-los no Duelo Livre (Farm)!</p>`;
    }
  },

  abrirDialogoPreDuelo(stageId) {
    const stage = CAMPAIGN_STAGES.find(s => s.id === stageId);
    if (!stage) return;

    SoundFX.init();
    SoundFX.playDraw();
    this.selectedStage = stage;

    document.getElementById("camp-dlg-avatar").innerText = stage.avatar;
    document.getElementById("camp-dlg-name").innerText = `${stage.name} • ${stage.title}`;
    document.getElementById("camp-dlg-text").innerText = `"${stage.dialogueBefore}"`;

    // Mostra os possíveis drops de cartas do oponente
    const dropsEl = document.getElementById("camp-dlg-drops");
    dropsEl.innerHTML = stage.drops.map(id => {
      const c = CARDS_DB[id];
      return `<span class="psp-tag">${c ? c.name : id}</span>`;
    }).join("");

    document.getElementById("campaign-dialogue-modal").classList.remove("hidden");
  },

  fecharDialogo() {
    document.getElementById("campaign-dialogue-modal").classList.add("hidden");
  },

  iniciarDueloCampanha() {
    if (!this.selectedStage) return;
    const stage = this.selectedStage;
    this.fecharDialogo();
    this.activeCampaignStage = stage;

    const playerDeck = GameState.profile.decks.principal;
    const participantes = [
      { name: GameState.profile.name, main: playerDeck.main, extra: playerDeck.extra, isHuman: true, lp: 8000 },
      { name: stage.name, main: stage.mainDeck, extra: stage.extraDeck, isHuman: false, lp: stage.lp }
    ];

    DuelEngine.startDuel(participantes, 8000, false, {
      campaignStage: stage
    });

    UI.displayedPlayerLP = 8000;
    UI.displayedEnemyLP = stage.lp;
    UI.historyLogs = [];
    UI.resetarSelecoes();
    UI.abrirTela("screen-duel");
    UI.renderizar(true);
  },

  processarVitoriaCampanha(stage, turnCount, playerLP) {
    const camp = GameState.profile.campaign;
    const stageIdx = CAMPAIGN_STAGES.findIndex(s => s.id === stage.id);

    if (!camp.defeatedIds.includes(stage.id)) {
      camp.defeatedIds.push(stage.id);
    }
    camp.winsByStage[stage.id] = (camp.winsByStage[stage.id] || 0) + 1;

    if (stageIdx !== -1 && stageIdx + 1 > camp.unlockedIndex && stageIdx + 1 < CAMPAIGN_STAGES.length) {
      camp.unlockedIndex = stageIdx + 1;
    }

    // Cálculo de Rank estilo Forbidden Memories (S-POW / A-POW / B / C)
    let rank = "B";
    if (turnCount <= 5 && playerLP >= 7000) rank = "S";
    else if (turnCount <= 8 && playerLP >= 4000) rank = "A";
    else if (turnCount > 14) rank = "C";

    // Sorteia 1 Carta Exclusiva do Drop Pool do oponente!
    const droppedId = stage.drops[Math.floor(Math.random() * stage.drops.length)];
    GameState.addCardToTrunk(droppedId, 1);

    // Soma DP e EXP
    const bonusDP = rank === "S" ? 200 : (rank === "A" ? 100 : 0);
    const totalDP = stage.rewardDP + bonusDP;
    GameState.profile.money += totalDP;
    GameState.profile.exp += 200;
    GameState.profile.level = Math.floor(GameState.profile.exp / 500) + 1;
    GameState.save();

    return {
      rank,
      totalDP,
      droppedCard: CARDS_DB[droppedId],
      dialogue: stage.dialogueWin
    };
  }
};