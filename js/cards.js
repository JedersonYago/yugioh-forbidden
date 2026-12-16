const CARDS_DB = {
  // === CARTAS BASE DA CAMPANHA & INICIAIS ===
  MON_001: { id: "MON_001", konamiId: 21844576, name: "Herói Elemental Avian", type: "MONSTER", subtype: "NORMAL", attribute: "VENTO", race: "Guerreiro", level: 3, atk: 1000, def: 1000, archetype: "Herói Elemental", desc: "Um HERÓI Elemental alado que gira pelos céus e manipula o vento.", effects: [] },
  MON_002: { id: "MON_002", konamiId: 84327329, name: "Herói Elemental Clayman", type: "MONSTER", subtype: "EFFECT", attribute: "TERRA", race: "Guerreiro", level: 4, atk: 800, def: 2000, archetype: "Herói Elemental", desc: "Quando este card é Invocado por Invocação-Normal em Ataque: compre 1 card.", effects: [{ trigger: "ON_NORMAL_SUMMON", speed: 1, optional: true, targetType: "NONE", action: "DRAW", value: 1 }] },
  MON_007: { id: "MON_007", konamiId: 58932615, name: "Herói Elemental Burstinatrix", type: "MONSTER", subtype: "NORMAL", attribute: "FOGO", race: "Guerreiro", level: 3, atk: 1200, def: 800, archetype: "Herói Elemental", desc: "Uma manipuladora de chamas que é a única mulher entre os HERÓIS Elementais.", effects: [] },
  MON_CELTIC: { id: "MON_CELTIC", konamiId: 91152256, name: "Guardião Celta", type: "MONSTER", subtype: "NORMAL", attribute: "TERRA", race: "Guerreiro", level: 4, atk: 1400, def: 1200, archetype: "Guardião", desc: "Um elfo que aprendeu a manejar uma espada e que confunde os inimigos com ataques relâmpago.", effects: [] },
  MON_ELF: { id: "MON_ELF", konamiId: 15025844, name: "Elfa Mística", type: "MONSTER", subtype: "NORMAL", attribute: "LUZ", race: "Mago", level: 4, atk: 800, def: 2000, archetype: "Elfo", desc: "Uma elfa delicada que carece de ataque, mas possui uma defesa incrível apoiada por poderes místicos.", effects: [] },
  MON_KURIBOH: { id: "MON_KURIBOH", konamiId: 40640057, name: "Kuriboh", type: "MONSTER", subtype: "EFFECT", attribute: "TREVAS", race: "Demônio", level: 1, atk: 300, def: 200, archetype: "Kuriboh", desc: "Durante o cálculo de dano, se um monstro do oponente atacar: você pode descartar este card; você não sofre dano de batalha dessa batalha.", effects: [{ trigger: "ON_ATTACK_DECLARED", speed: 2, fromHand: true, cost: "DISCARD_SELF", targetType: "NONE", action: "PREVENT_BATTLE_DAMAGE" }] },
  MON_BEAVER: { id: "MON_BEAVER", konamiId: 32452818, name: "Guerreiro Castor", type: "MONSTER", subtype: "NORMAL", attribute: "TERRA", race: "Besta-Guerreira", level: 4, atk: 1200, def: 1500, archetype: "Guerreiro", desc: "O que esta criatura perde em tamanho compensa com sua defesa nas pradarias.", effects: [] },
  MON_FERAL_IMP: { id: "MON_FERAL_IMP", konamiId: 41392891, name: "Diabrete Selvagem", type: "MONSTER", subtype: "NORMAL", attribute: "TREVAS", race: "Demônio", level: 4, atk: 1300, def: 1400, archetype: "Demônio", desc: "Um pequeno demônio travesso que ataca furtivamente na escuridão.", effects: [] },
  MON_HAPPY_LOVER: { id: "MON_HAPPY_LOVER", konamiId: 99030164, name: "Amante Feliz", type: "MONSTER", subtype: "NORMAL", attribute: "LUZ", race: "Fada", level: 2, atk: 800, def: 500, archetype: "Fada", desc: "Inimigos ficam encantados ao serem atingidos pelos raios em forma de coração deste querubim.", effects: [] },
  MON_DANCING_ELF: { id: "MON_DANCING_ELF", konamiId: 59983499, name: "Elfa Dançarina", type: "MONSTER", subtype: "NORMAL", attribute: "VENTO", race: "Fada", level: 1, atk: 300, def: 200, archetype: "Elfo", desc: "Uma elfa que dança no céu com asas de lâmina afiadas.", effects: [] },
  MON_BABY_DRAGON: { id: "MON_BABY_DRAGON", konamiId: 88819587, name: "Dragão Bebê", type: "MONSTER", subtype: "NORMAL", attribute: "VENTO", race: "Dragão", level: 3, atk: 1200, def: 700, archetype: "Dragão", desc: "Muito mais do que apenas uma criança, este dragão guarda um poder oculto inimaginável.", effects: [] },
  MON_TIME_WIZARD: { id: "MON_TIME_WIZARD", konamiId: 71625222, name: "Mago do Tempo", type: "MONSTER", subtype: "EFFECT", attribute: "LUZ", race: "Mago", level: 2, atk: 500, def: 400, archetype: "Mago", desc: "Uma vez por turno: você pode lançar uma moeda; se der cara, destrua todos os monstros que seu oponente controla.", effects: [{ trigger: "IGNITION", speed: 1, targetType: "NONE", action: "TIME_WIZARD_ROULETTE" }] },
  MON_AXE_RAIDER: { id: "MON_AXE_RAIDER", konamiId: 48305365, name: "Saqueador do Machado", type: "MONSTER", subtype: "NORMAL", attribute: "TERRA", race: "Guerreiro", level: 4, atk: 1700, def: 1150, archetype: "Guerreiro", desc: "Um guerreiro que empunha um machado pesado com força e agilidade impressionantes.", effects: [] },
  MON_RED_EYES: { id: "MON_RED_EYES", konamiId: 74677422, name: "Dragão Negro de Olhos Vermelhos", type: "MONSTER", subtype: "NORMAL", attribute: "TREVAS", race: "Dragão", level: 7, atk: 2400, def: 2000, archetype: "Olhos Vermelhos", desc: "Um dragão feroz com um ataque mortal que simboliza o potencial infinito.", effects: [] },
  MON_THUNDER_DRAGON: { id: "MON_THUNDER_DRAGON", konamiId: 31786629, name: "Dragão do Trovão", type: "MONSTER", subtype: "EFFECT", attribute: "LUZ", race: "Trovão", level: 5, atk: 1600, def: 1500, archetype: "Dragão do Trovão", desc: "Você pode descartar este card; adicione até 2 'Dragão do Trovão' do seu Deck à sua mão.", effects: [{ trigger: "IGNITION", speed: 1, fromHand: true, cost: "DISCARD_SELF", targetType: "NONE", action: "SEARCH_BY_ID", searchId: "MON_THUNDER_DRAGON", count: 2 }] },
  MON_WINGED_DRAGON: { id: "MON_WINGED_DRAGON", konamiId: 87796900, name: "Dragão Alado, Guardião da Fortaleza Nº 1", type: "MONSTER", subtype: "NORMAL", attribute: "VENTO", race: "Dragão", level: 4, atk: 1400, def: 1200, archetype: "Dragão", desc: "Um dragão comumente encontrado guardando fortalezas nas montanhas.", effects: [] },
  MON_CURSE_DRAGON: { id: "MON_CURSE_DRAGON", konamiId: 28279543, name: "Maldição do Dragão", type: "MONSTER", subtype: "NORMAL", attribute: "TREVAS", race: "Dragão", level: 5, atk: 2000, def: 1500, archetype: "Dragão", desc: "Um dragão maligno que utiliza forças das trevas para lançar maldições.", effects: [] },
  MON_7COLOR_FISH: { id: "MON_7COLOR_FISH", konamiId: 23771716, name: "Peixe de 7 Cores", type: "MONSTER", subtype: "NORMAL", attribute: "ÁGUA", race: "Peixe", level: 4, atk: 1800, def: 800, archetype: "Oceano", desc: "Um peixe arco-íris raríssimo e extremamente ágil nos mares de Umi.", effects: [] },
  MON_GREAT_WHITE: { id: "MON_GREAT_WHITE", konamiId: 13429800, name: "Grande Tubarão Branco", type: "MONSTER", subtype: "NORMAL", attribute: "ÁGUA", race: "Peixe", level: 4, atk: 1600, def: 800, archetype: "Oceano", desc: "Um tubarão gigante de mandíbulas mortais que patrulha as águas profundas.", effects: [] },
  MON_JELLYFISH: { id: "MON_JELLYFISH", konamiId: 14851496, name: "Água-Viva", type: "MONSTER", subtype: "NORMAL", attribute: "ÁGUA", race: "Aqua", level: 4, atk: 1200, def: 1500, archetype: "Oceano", desc: "Uma água-viva translúcida quase invisível sob as ondas do oceano.", effects: [] },
  MON_SUIJIN: { id: "MON_SUIJIN", konamiId: 98434877, name: "Suijin", type: "MONSTER", subtype: "EFFECT", attribute: "ÁGUA", race: "Aqua", level: 7, atk: 2500, def: 2400, archetype: "Guardião do Portão", desc: "O guardião elemental das águas. Uma das três partes do lendário Guardião do Portão.", effects: [] },
  MON_LA_JINN: { id: "MON_LA_JINN", konamiId: 97590747, name: "La Jinn, o Gênio Místico da Lâmpada", type: "MONSTER", subtype: "NORMAL", attribute: "TREVAS", race: "Demônio", level: 4, atk: 1800, def: 1000, archetype: "Demônio", desc: "Um gênio da lâmpada que obedece a todos os comandos de seu mestre.", effects: [] },
  MON_NEO: { id: "MON_NEO", konamiId: 50930991, name: "Neo, o Espadachim Mágico", type: "MONSTER", subtype: "NORMAL", attribute: "LUZ", race: "Mago", level: 4, atk: 1700, def: 1000, archetype: "Mago", desc: "Um espadachim dimensional capaz de dominar tanto a lâmina quanto a magia.", effects: [] },
  MON_DARK_MAGICIAN_GIRL: { id: "MON_DARK_MAGICIAN_GIRL", konamiId: 38033121, name: "Pequena Maga Negra", type: "MONSTER", subtype: "EFFECT", attribute: "TREVAS", race: "Mago", level: 6, atk: 2000, def: 1700, archetype: "Mago Negro", desc: "Ganha 300 de ATK para cada 'Mago Negro' ou 'Mago do Caos Negro' nos Cemitérios.", effects: [{ trigger: "CONTINUOUS", action: "DMG_GY_BOOST" }] },
  MON_LABYRINTH_WALL: { id: "MON_LABYRINTH_WALL", konamiId: 67284908, name: "Parede Labirinto", type: "MONSTER", subtype: "NORMAL", attribute: "TERRA", race: "Rocha", level: 5, atk: 0, def: 3000, archetype: "Labirinto", desc: "Essas paredes formam um labirinto impenetrável sem saída para os invasores.", effects: [] },
  MON_KAZEJIN: { id: "MON_KAZEJIN", konamiId: 62340868, name: "Kazejin", type: "MONSTER", subtype: "EFFECT", attribute: "VENTO", race: "Mago", level: 7, atk: 2400, def: 2200, archetype: "Guardião do Portão", desc: "O guardião elemental dos ventos. Uma das três partes do Guardião do Portão.", effects: [] },
  MON_SANGA: { id: "MON_SANGA", konamiId: 25955164, name: "Sanga do Trovão", type: "MONSTER", subtype: "EFFECT", attribute: "LUZ", race: "Trovão", level: 7, atk: 2600, def: 2200, archetype: "Guardião do Portão", desc: "O guardião elemental dos trovões. Uma das três partes do Guardião do Portão.", effects: [] },
  MON_GATE_GUARDIAN: { id: "MON_GATE_GUARDIAN", konamiId: 25833572, name: "Guardião do Portão", type: "MONSTER", subtype: "EFFECT", attribute: "TREVAS", race: "Guerreiro", level: 11, atk: 3750, def: 3400, archetype: "Guardião do Portão", desc: "O colosso formado pela união de Sanga, Kazejin e Suijin. Exige 2 tributos para ser invocado.", effects: [] },
  MON_VORSE_RAIDER: { id: "MON_VORSE_RAIDER", konamiId: 14898066, name: "Saqueador Vorse", type: "MONSTER", subtype: "NORMAL", attribute: "TREVAS", race: "Besta-Guerreira", level: 4, atk: 1900, def: 1200, archetype: "Vorse", desc: "Este guerreiro perverso não conhece limites quando parte para a ofensiva.", effects: [] },
  MON_003: { id: "MON_003", konamiId: 89631139, name: "Dragão Branco de Olhos Azuis", type: "MONSTER", subtype: "NORMAL", attribute: "LUZ", race: "Dragão", level: 8, atk: 3000, def: 2500, archetype: "Olhos Azuis", desc: "Este dragão lendário é uma poderosa máquina de destruição.", effects: [] },
  MON_004: { id: "MON_004", konamiId: 63977008, name: "Sincronizador Sucata", type: "MONSTER", subtype: "TUNER", attribute: "TREVAS", race: "Máquina", level: 3, atk: 1300, def: 500, archetype: "Sincronizador", desc: "[Regulador] Quando este card for Invocado por Invocação-Normal: você pode escolher 1 monstro de Nível 3 ou menos no seu Cemitério; Invoque-o por Invocação-Especial em Posição de Defesa.", effects: [{ trigger: "ON_NORMAL_SUMMON", speed: 1, optional: true, targetType: "GY_MONSTER_LV3_OR_LESS", action: "SPECIAL_SUMMON_FROM_GY", position: "DEF" }] },
  MON_005: { id: "MON_005", konamiId: 70781052, name: "Caveira Invocada", type: "MONSTER", subtype: "NORMAL", attribute: "TREVAS", race: "Demônio", level: 6, atk: 2500, def: 1200, archetype: "Arquidemônio", desc: "Um demônio com poderes das trevas para confundir os inimigos.", effects: [] },
  MON_006: { id: "MON_006", konamiId: 46986414, name: "Mago Negro", type: "MONSTER", subtype: "NORMAL", attribute: "TREVAS", race: "Mago", level: 7, atk: 2500, def: 2100, archetype: "Mago Negro", desc: "O mago definitivo em termos de ataque e defesa.", effects: [] },
  PEND_001: { id: "PEND_001", konamiId: 94415058, name: "Mago Observador das Estrelas", type: "MONSTER", subtype: "PENDULUM", attribute: "TREVAS", race: "Mago", level: 5, pendulumScale: 1, atk: 1200, def: 2400, archetype: "Mago", desc: "[Escala Pêndulo 1] Pode ser ativado como Magia na Zona 1 para permitir Invocação-Pêndulo.", effects: [] },
  PEND_002: { id: "PEND_002", konamiId: 20409757, name: "Mago Observador do Tempo", type: "MONSTER", subtype: "PENDULUM", attribute: "TREVAS", race: "Mago", level: 3, pendulumScale: 8, atk: 1200, def: 600, archetype: "Mago", desc: "[Escala Pêndulo 8] Pode ser ativado como Magia na Zona 5 para permitir Invocação-Pêndulo.", effects: [] },
  RIT_001: { id: "RIT_001", konamiId: 30208479, name: "Mago do Caos Negro", type: "MONSTER", subtype: "RITUAL", attribute: "TREVAS", race: "Mago", level: 8, atk: 2800, def: 2600, archetype: "Caos", desc: "Você pode Invocar este card por Invocação-Ritual com 'Ritual da Magia Negra' oferecendo monstros cuja soma dos Níveis seja 8 ou mais.", effects: [] },
  EXTRA_FUS_001: { id: "EXTRA_FUS_001", konamiId: 35809262, name: "HERÓI Elemental Homem-Alado das Chamas", type: "MONSTER", subtype: "FUSION", attribute: "VENTO", race: "Guerreiro", level: 6, atk: 2100, def: 1200, archetype: "Herói Elemental", fusionMaterials: ["MON_001", "MON_007"], desc: "'Herói Elemental Avian' + 'Herói Elemental Burstinatrix'. Deve ser Invocado por Invocação-Fusão.", effects: [] },
  EXTRA_FLAME_SWORDSMAN: { id: "EXTRA_FLAME_SWORDSMAN", konamiId: 45231177, name: "Espadachim das Chamas", type: "MONSTER", subtype: "FUSION", attribute: "FOGO", race: "Guerreiro", level: 5, atk: 1800, def: 1600, archetype: "Guerreiro", fusionMaterials: ["MON_AXE_RAIDER", "MON_BABY_DRAGON"], desc: "'Saqueador do Machado' + 'Dragão Bebê'. O lendário guerreiro flamejante de Jono.", effects: [] },
  EXTRA_TWIN_THUNDER: { id: "EXTRA_TWIN_THUNDER", konamiId: 54752875, name: "Dragão do Trovão de Duas Cabeças", type: "MONSTER", subtype: "FUSION", attribute: "LUZ", race: "Trovão", level: 7, atk: 2800, def: 2100, archetype: "Dragão do Trovão", fusionMaterials: ["MON_THUNDER_DRAGON", "MON_THUNDER_DRAGON"], desc: "'Dragão do Trovão' + 'Dragão do Trovão'.", effects: [] },
  EXTRA_METEOR_BLACK: { id: "EXTRA_METEOR_BLACK", konamiId: 90660762, name: "Dragão Negro Meteoro", type: "MONSTER", subtype: "FUSION", attribute: "FOGO", race: "Dragão", level: 8, atk: 3500, def: 2000, archetype: "Olhos Vermelhos", fusionMaterials: ["MON_RED_EYES", "MON_CURSE_DRAGON"], desc: "'Dragão Negro de Olhos Vermelhos' + 'Maldição do Dragão'.", effects: [] },
  EXTRA_BEUD: { id: "EXTRA_BEUD", konamiId: 23995346, name: "Dragão Definitivo de Olhos Azuis", type: "MONSTER", subtype: "FUSION", attribute: "LUZ", race: "Dragão", level: 12, atk: 4500, def: 3800, archetype: "Olhos Azuis", fusionMaterials: ["MON_003", "MON_003", "MON_003"], desc: "'Dragão Branco de Olhos Azuis' + 'Dragão Branco de Olhos Azuis' + 'Dragão Branco de Olhos Azuis'.", effects: [] },
  EXTRA_001: { id: "EXTRA_001", konamiId: 73580471, name: "Dragão da Rosa Negra", type: "MONSTER", subtype: "SYNCHRO", attribute: "FOGO", race: "Dragão", level: 7, atk: 2400, def: 1800, archetype: "Dragão Rosa", desc: "1 Regulador + 1 ou mais monstros não-Reguladores. Quando Invocado por Invocação-Sincro: destrua todos os outros cards no campo.", effects: [{ trigger: "ON_SYNCHRO_SUMMON", speed: 1, optional: true, targetType: "NONE", action: "DESTROY_ALL_FIELD" }] },
  EXTRA_002: { id: "EXTRA_002", konamiId: 44508094, name: "Dragão Poeira Estelar", type: "MONSTER", subtype: "SYNCHRO", attribute: "VENTO", race: "Dragão", level: 8, atk: 2500, def: 2000, archetype: "Poeira Estelar", desc: "1 Regulador + 1 ou mais monstros não-Reguladores. Uma vez por turno: você pode ganhar 1000 LP.", effects: [{ trigger: "IGNITION", speed: 1, optional: true, targetType: "NONE", action: "GAIN_LP", value: 1000 }] },
  EXTRA_XYZ_001: { id: "EXTRA_XYZ_001", konamiId: 84013237, name: "Número 39: Utopia", type: "MONSTER", subtype: "XYZ", attribute: "LUZ", race: "Guerreiro", level: 4, xyzRank: 4, xyzCount: 2, atk: 2500, def: 2000, archetype: "Utopia", desc: "2 monstros de Nível 4. Você pode desanexar 1 Matéria Xyz deste card; este card ganha 500 de ATK e você ganha 500 LP.", effects: [{ trigger: "IGNITION", speed: 1, cost: "DETACH_XYZ", targetType: "NONE", action: "XYZ_BOOST", value: 500 }] },
  EXTRA_LINK_001: { id: "EXTRA_LINK_001", konamiId: 1861629, name: "Decodificador Transmissor", type: "MONSTER", subtype: "LINK", attribute: "TREVAS", race: "Ciberso", level: 3, linkRating: 3, linkMaterialsCount: 2, atk: 2300, def: 0, archetype: "Codificar", desc: "Link-3 (2+ monstros). Ganha 500 de ATK para cada monstro que você controla.", effects: [] },
  SPELL_001: { id: "SPELL_001", konamiId: 53129443, name: "Buraco Negro", type: "SPELL", subtype: "NORMAL", attribute: "MAGIA", race: "Normal", level: 0, atk: 0, def: 0, archetype: "Universal", desc: "Destrua todos os monstros no campo.", effects: [{ trigger: "ACTIVATE", speed: 1, targetType: "NONE", action: "DESTROY_ALL_MONSTERS" }] },
  SPELL_RAIGEKI: { id: "SPELL_RAIGEKI", konamiId: 12580477, name: "Raigeki", type: "SPELL", subtype: "NORMAL", attribute: "MAGIA", race: "Normal", level: 0, atk: 0, def: 0, archetype: "Proibida", desc: "Destrua todos os monstros que seu oponente controla.", effects: [{ trigger: "ACTIVATE", speed: 1, targetType: "NONE", action: "DESTROY_OPPONENT_MONSTERS" }] },
  SPELL_POT_GREED: { id: "SPELL_POT_GREED", konamiId: 55144522, name: "Pote da Ganância", type: "SPELL", subtype: "NORMAL", attribute: "MAGIA", race: "Normal", level: 0, atk: 0, def: 0, archetype: "Proibida", desc: "Compre 2 cards do seu Deck.", effects: [{ trigger: "ACTIVATE", speed: 1, targetType: "NONE", action: "DRAW", value: 2 }] },
  SPELL_DIANKETO: { id: "SPELL_DIANKETO", konamiId: 84257639, name: "Dian Keto, Mestre da Cura", type: "SPELL", subtype: "NORMAL", attribute: "MAGIA", race: "Normal", level: 0, atk: 0, def: 0, archetype: "Universal", desc: "Aumenta seus Pontos de Vida em 1000 LP.", effects: [{ trigger: "ACTIVATE", speed: 1, targetType: "NONE", action: "GAIN_LP", value: 1000 }] },
  SPELL_002: { id: "SPELL_002", konamiId: 83764718, name: "Reviver Monstro", type: "SPELL", subtype: "NORMAL", attribute: "MAGIA", race: "Normal", level: 0, atk: 0, def: 0, archetype: "Universal", desc: "Escolha 1 monstro em qualquer Cemitério; Invoque-o por Invocação-Especial.", effects: [{ trigger: "ACTIVATE", speed: 1, targetType: "ANY_GY_MONSTER", action: "SPECIAL_SUMMON_FROM_GY", position: "ATK" }] },
  SPELL_003: { id: "SPELL_003", konamiId: 5318639, name: "Tufão Espacial Místico", type: "SPELL", subtype: "QUICK_PLAY", attribute: "MAGIA", race: "Rápida", level: 0, atk: 0, def: 0, archetype: "Universal", desc: "Escolha 1 Magia/Armadilha no campo; destrua o alvo.", effects: [{ trigger: "ACTIVATE", speed: 2, targetType: "FIELD_ST", action: "DESTROY_TARGET_ST" }] },
  SPELL_FUSION: { id: "SPELL_FUSION", konamiId: 24094653, name: "Polimerização", type: "SPELL", subtype: "NORMAL", attribute: "MAGIA", race: "Normal", level: 0, atk: 0, def: 0, archetype: "Fusão", desc: "Invoque por Invocação-Fusão 1 Monstro de Fusão do seu Deck Adicional, usando monstros da sua mão ou do campo como Matérias de Fusão.", effects: [{ trigger: "ACTIVATE", speed: 1, targetType: "FUSION_EXTRA", action: "PERFORM_FUSION" }] },
  SPELL_RITUAL: { id: "SPELL_RITUAL", konamiId: 76792184, name: "Ritual da Magia Negra", type: "SPELL", subtype: "RITUAL", attribute: "MAGIA", race: "Ritual", level: 0, atk: 0, def: 0, archetype: "Caos", desc: "Este card é usado para Invocar por Invocação-Ritual 'Mago do Caos Negro' da sua mão oferecendo monstros da sua mão ou campo cuja soma dos Níveis seja 8 ou mais.", effects: [{ trigger: "ACTIVATE", speed: 1, targetType: "NONE", action: "PERFORM_RITUAL" }] },
  FIELD_UMI: { id: "FIELD_UMI", konamiId: 22702055, name: "Umi", type: "SPELL", subtype: "FIELD", attribute: "MAGIA", race: "Campo", level: 0, atk: 0, def: 0, fieldTheme: "field-theme-umi", archetype: "Oceano", desc: "[Magia de Campo] Transforma o campo em Oceano! Aumenta em 200 o ATK e a DEF de Peixe, Serpente Marinha, Trovão e Aqua, e reduz em 200 o ATK e a DEF de Máquina e Piro.", effects: [{ trigger: "ACTIVATE", speed: 1, action: "ACTIVATE_FIELD_SPELL" }] },
  FIELD_MOUNTAIN: { id: "FIELD_MOUNTAIN", konamiId: 50913601, name: "Montanha", type: "SPELL", subtype: "FIELD", attribute: "MAGIA", race: "Campo", level: 0, atk: 0, def: 0, fieldTheme: "field-theme-mountain", archetype: "Montanha", desc: "[Magia de Campo] Transforma o campo em Montanha! Aumenta em 200 o ATK e a DEF de todos os monstros Dragão, Besta Alada e Trovão.", effects: [{ trigger: "ACTIVATE", speed: 1, action: "ACTIVATE_FIELD_SPELL" }] },
  FIELD_YAMI: { id: "FIELD_YAMI", konamiId: 59197169, name: "Yami", type: "SPELL", subtype: "FIELD", attribute: "MAGIA", race: "Campo", level: 0, atk: 0, def: 0, fieldTheme: "field-theme-yami", archetype: "Trevas", desc: "[Magia de Campo] Envolve o campo em Trevas! Aumenta em 200 o ATK e a DEF de Demônio e Mago, e reduz em 200 o ATK e a DEF de Fada.", effects: [{ trigger: "ACTIVATE", speed: 1, action: "ACTIVATE_FIELD_SPELL" }] },
  TRAP_001: { id: "TRAP_001", konamiId: 44095762, name: "Força Espelho", type: "TRAP", subtype: "NORMAL", attribute: "ARMADILHA", race: "Normal", level: 0, atk: 0, def: 0, archetype: "Universal", desc: "Quando um monstro do oponente declarar um ataque: destrua todos os monstros em Posição de Ataque que seu oponente controla.", effects: [{ trigger: "ON_ATTACK_DECLARED", speed: 2, targetType: "NONE", action: "DESTROY_OPPONENT_ATK_MONSTERS" }] },
  TRAP_002: { id: "TRAP_002", konamiId: 41420027, name: "Julgamento Solene", type: "TRAP", subtype: "COUNTER", attribute: "ARMADILHA", race: "Resposta", level: 0, atk: 0, def: 0, archetype: "Universal", desc: "Quando um card for ativado: pague metade dos seus PV; negue a ativação e destrua esse card.", effects: [{ trigger: "ON_CHAIN_LINK", speed: 3, cost: "HALF_LP", targetType: "LAST_CHAIN_LINK", action: "NEGATE_AND_DESTROY" }] }
};

function getTributosNecessarios(card) {
  if (!card || card.type !== "MONSTER") return 0;
  if (["FUSION", "SYNCHRO", "XYZ", "LINK", "RITUAL"].includes(card.subtype)) return 0;
  if (card.level >= 7) return 2;
  if (card.level >= 5) return 1;
  return 0;
}

// =========================================================
// PARSER UNIVERSAL DE EFEITOS REAIS PARA AS +13.000 CARTAS
// =========================================================
function _extrairNumero(texto, regexes, padrao) {
  for (const rx of regexes) {
    const m = texto.match(rx);
    if (m && m[1]) return parseInt(m[1], 10);
  }
  return padrao;
}

function _inferirEfeitosReais(type, subtype, desc, name = "") {
  const d = (desc || "").toLowerCase();
  const n = (name || "").toLowerCase();

  // Condição Especial: Exodia, o Proibido
  if (n.includes("exodia, o proibido") || n.includes("exodia the forbidden one")) {
    return [{ trigger: "PASSIVE_HAND", speed: 0, action: "EXODIA_WIN_CHECK" }];
  }

  // 1. MAGIAS
  if (type === "SPELL") {
    if (subtype === "FIELD") {
      const atkBoost = _extrairNumero(d, [/(\d{3,4})\s*de\s*atk/i, /gain\s*(\d{3,4})\s*atk/i], 300);
      return [{ trigger: "ACTIVATE", speed: 1, action: "ACTIVATE_FIELD_SPELL", atkBoost }];
    }

    if (subtype === "EQUIP") {
      const atkBoost = _extrairNumero(d, [/(\d{3,4})\s*de\s*atk/i, /gains?\s*(\d{3,4})\s*atk/i], 700);
      const defBoost = _extrairNumero(d, [/(\d{3,4})\s*de\s*def/i, /gains?\s*(\d{3,4})\s*def/i], 500);
      return [{ trigger: "ACTIVATE", speed: 1, targetType: "FACEUP_MONSTER", action: "EQUIP_MONSTER", atkBoost, defBoost }];
    }

    if (subtype === "CONTINUOUS") {
      // Espadas da Luz Reveladora ou similares que impedem ataques
      if (d.includes("não podem declarar um ataque") || d.includes("cannot declare an attack")) {
        return [{ trigger: "ACTIVATE", speed: 1, targetType: "NONE", action: "FLIP_ALL_ENEMY_FACEUP_AND_LOCK_ATTACK" }];
      }
      if (d.includes("compre") || d.includes("draw")) {
        return [{ trigger: "IGNITION", speed: 1, targetType: "NONE", action: "DRAW", value: 1 }];
      }
      return [{ trigger: "CONTINUOUS", speed: 1, action: "CONTINUOUS_AURA", atkBoost: 300 }];
    }

    const speed = subtype === "QUICK_PLAY" ? 2 : 1;

    // Negação (ex: Cálice Proibido / Called by the Grave / Negate)
    if (d.includes("negue os efeitos") || d.includes("negate the effects") || d.includes("negate its effects")) {
      return [{ trigger: "ACTIVATE", speed, targetType: "FACEUP_MONSTER", action: "NEGATE_MONSTER_EFFECT_AND_BOOST" }];
    }

    // Mudar posição (ex: Livro da Lua / Controlador de Inimigos)
    if (d.includes("posição de defesa com a face para baixo") || d.includes("face-down defense position")) {
      return [{ trigger: "ACTIVATE", speed, targetType: "FACEUP_MONSTER", action: "BOOK_OF_MOON" }];
    }
    if (d.includes("mude a posição de batalha") || d.includes("change its battle position")) {
      return [{ trigger: "ACTIVATE", speed, targetType: "ANY_MONSTER", action: "CHANGE_TARGET_POSITION" }];
    }

    // Destruição em massa
    if (d.includes("destrua todos os monstros no campo") || d.includes("destroy all monsters on the field")) {
      return [{ trigger: "ACTIVATE", speed, targetType: "NONE", action: "DESTROY_ALL_MONSTERS" }];
    }
    if (d.includes("destrua todos os monstros que seu oponente") || d.includes("destroy all monsters your opponent")) {
      return [{ trigger: "ACTIVATE", speed, targetType: "NONE", action: "DESTROY_OPPONENT_MONSTERS" }];
    }
    if ((d.includes("destrua todas as magias") || d.includes("destroy all spell")) && (d.includes("armadilhas") || d.includes("trap"))) {
      return [{ trigger: "ACTIVATE", speed, targetType: "NONE", action: "DESTROY_ALL_ST" }];
    }

    // Destruição de alvo
    if ((d.includes("destrua") || d.includes("destroy")) && (d.includes("magia") || d.includes("armadilha") || d.includes("spell") || d.includes("trap"))) {
      return [{ trigger: "ACTIVATE", speed, targetType: "FIELD_ST", action: "DESTROY_TARGET_ST" }];
    }
    if (d.includes("destrua") || d.includes("destroy")) {
      return [{ trigger: "ACTIVATE", speed, targetType: "ANY_MONSTER", action: "DESTROY_TARGET_MONSTER" }];
    }

    // Banimento
    if (d.includes("bana") || d.includes("banish")) {
      return [{ trigger: "ACTIVATE", speed, targetType: "ANY_MONSTER", action: "BANISH_TARGET_MONSTER" }];
    }

    // Devolver à mão
    if (d.includes("devolva") && (d.includes("mão") || d.includes("hand"))) {
      return [{ trigger: "ACTIVATE", speed, targetType: "ANY_MONSTER", action: "BOUNCE_TARGET_MONSTER" }];
    }

    // Invocação Especial do Cemitério / Mão / Deck
    if ((d.includes("cemitério") || d.includes("graveyard")) && (d.includes("invocação-especial") || d.includes("special summon"))) {
      return [{ trigger: "ACTIVATE", speed, targetType: "ANY_GY_MONSTER", action: "SPECIAL_SUMMON_FROM_GY", position: "ATK" }];
    }
    if ((d.includes("da sua mão") || d.includes("from your hand")) && (d.includes("invocação-especial") || d.includes("special summon"))) {
      return [{ trigger: "ACTIVATE", speed, targetType: "HAND_MONSTER", action: "SPECIAL_SUMMON_FROM_HAND" }];
    }

    // Fusão e Ritual
    if (d.includes("invocação-fusão") || d.includes("fusion summon")) {
      return [{ trigger: "ACTIVATE", speed: 1, targetType: "FUSION_EXTRA", action: "PERFORM_FUSION" }];
    }
    if (d.includes("invocação-ritual") || d.includes("ritual summon")) {
      return [{ trigger: "ACTIVATE", speed: 1, targetType: "NONE", action: "PERFORM_RITUAL" }];
    }

    // Buscar no Deck
    if ((d.includes("adicione") || d.includes("add")) && (d.includes("do seu deck à sua mão") || d.includes("from your deck to your hand"))) {
      return [{ trigger: "ACTIVATE", speed: 1, targetType: "DECK_CARD", action: "SEARCH_DECK_TO_HAND" }];
    }

    // Compra de Cards
    if (d.includes("compre") || d.includes("draw")) {
      const qty = _extrairNumero(d, [/compre\s*(\d+)/i, /draw\s*(\d+)/i], 1);
      return [{ trigger: "ACTIVATE", speed, targetType: "NONE", action: "DRAW", value: Math.min(qty, 3) }];
    }

    // Dano aos LP (Burn) e Recuperação de LP
    if ((d.includes("cause") || d.includes("inflict")) && (d.includes("dano") || d.includes("damage"))) {
      const dmg = _extrairNumero(d, [/(\d{3,4})\s*de\s*dano/i, /inflict\s*(\d{3,4})/i], 800);
      return [{ trigger: "ACTIVATE", speed, targetType: "NONE", action: "BURN_OPPONENT_LP", value: dmg }];
    }
    if ((d.includes("ganhe") && d.includes("pv")) || (d.includes("gain") && d.includes("lp"))) {
      const heal = _extrairNumero(d, [/ganhe\s*(\d{3,4})/i, /gain\s*(\d{3,4})/i], 1000);
      return [{ trigger: "ACTIVATE", speed, targetType: "NONE", action: "GAIN_LP", value: heal }];
    }

    // Fallback tático real: modifica ATK/DEF de um monstro no campo
    return [{ trigger: "ACTIVATE", speed, targetType: "FACEUP_MONSTER", action: "TEMP_ATK_MOD", value: 500 }];
  }

  // 2. ARMADILHAS
  if (type === "TRAP") {
    const speed = subtype === "COUNTER" ? 3 : 2;

    if (subtype === "COUNTER" || d.includes("negue a ativação") || d.includes("negue a invocação") || d.includes("negate the activation") || d.includes("negate the summon")) {
      const payHalf = d.includes("metade") || d.includes("half");
      return [{ trigger: "ON_CHAIN_LINK", speed: 3, cost: payHalf ? "HALF_LP" : null, targetType: "LAST_CHAIN_LINK", action: "NEGATE_AND_DESTROY" }];
    }

    // Chamado dos Assombrados (Armadilha Contínua que revive do GY)
    if (subtype === "CONTINUOUS" && (d.includes("cemitério") || d.includes("graveyard")) && (d.includes("invocação-especial") || d.includes("special summon"))) {
      return [{ trigger: "ACTIVATE", speed: 2, targetType: "OWN_GY_MONSTER", action: "SPECIAL_SUMMON_FROM_GY", position: "ATK" }];
    }

    // Armadilhas reativas a ataque (Força Espelho, Cilindro Mágico, Armadura Sakuretsu)
    if (d.includes("declarar um ataque") || d.includes("declares an attack") || d.includes("monstro atacante") || d.includes("attacking monster")) {
      if ((d.includes("cause dano") || d.includes("inflict damage")) && (d.includes("igual ao atk") || d.includes("equal to its atk"))) {
        return [{ trigger: "ON_ATTACK_DECLARED", speed: 2, targetType: "NONE", action: "MAGIC_CYLINDER" }];
      }
      if (d.includes("todos os monstros em posição de ataque") || d.includes("all attack position monsters")) {
        return [{ trigger: "ON_ATTACK_DECLARED", speed: 2, targetType: "NONE", action: "DESTROY_OPPONENT_ATK_MONSTERS" }];
      }
      return [{ trigger: "ON_ATTACK_DECLARED", speed: 2, targetType: "NONE", action: "DESTROY_ATTACKING_MONSTER" }];
    }

    // Armadilhas reativas a invocação (Tributo Torrencial, Buraco Armadilha sem Fundo)
    if (d.includes("invocado") || d.includes("summoned")) {
      if (d.includes("destrua todos os monstros no campo") || d.includes("destroy all monsters on the field")) {
        return [{ trigger: "ON_ANY_SUMMON", speed: 2, targetType: "NONE", action: "DESTROY_ALL_MONSTERS" }];
      }
      if (d.includes("bana") || d.includes("banish")) {
        return [{ trigger: "ON_ANY_SUMMON", speed: 2, targetType: "NONE", action: "BANISH_SUMMONED_MONSTER" }];
      }
      return [{ trigger: "ON_ANY_SUMMON", speed: 2, targetType: "NONE", action: "DESTROY_SUMMONED_MONSTER" }];
    }

    // Armadilhas ativáveis livremente (Tufão, Jarra da Ganância, Renascimento, etc.)
    if ((d.includes("destrua") || d.includes("destroy")) && (d.includes("magia") || d.includes("armadilha") || d.includes("spell") || d.includes("trap"))) {
      return [{ trigger: "ACTIVATE", speed: 2, targetType: "FIELD_ST", action: "DESTROY_TARGET_ST" }];
    }
    if (d.includes("destrua") || d.includes("destroy")) {
      return [{ trigger: "ACTIVATE", speed: 2, targetType: "ANY_MONSTER", action: "DESTROY_TARGET_MONSTER" }];
    }
    if (d.includes("compre") || d.includes("draw")) {
      const qty = _extrairNumero(d, [/compre\s*(\d+)/i, /draw\s*(\d+)/i], 1);
      return [{ trigger: "ACTIVATE", speed: 2, targetType: "NONE", action: "DRAW", value: Math.min(qty, 2) }];
    }
    if ((d.includes("cause") || d.includes("inflict")) && (d.includes("dano") || d.includes("damage"))) {
      const dmg = _extrairNumero(d, [/(\d{3,4})\s*de\s*dano/i, /inflict\s*(\d{3,4})/i], 1000);
      return [{ trigger: "ACTIVATE", speed: 2, targetType: "NONE", action: "BURN_OPPONENT_LP", value: dmg }];
    }

    return [{ trigger: "ACTIVATE", speed: 2, targetType: "FACEUP_MONSTER", action: "TEMP_ATK_MOD", value: -600 }];
  }

  // 3. MONSTROS DE EFEITO / FLIP / SINCRO / XYZ / LINK
  if (type === "MONSTER" && subtype !== "NORMAL") {
    // Efeitos de Virar (FLIP - ex: Comedor de Homens)
    if (d.startsWith("vire:") || d.startsWith("flip:")) {
      if (d.includes("destrua") || d.includes("destroy")) {
        return [{ trigger: "ON_FLIP", speed: 1, targetType: "NONE", action: "DESTROY_STRONGEST_ENEMY" }];
      }
      if (d.includes("compre") || d.includes("draw")) {
        return [{ trigger: "ON_FLIP", speed: 1, targetType: "NONE", action: "DRAW", value: 1 }];
      }
    }

    // Efeitos Rápidos (Quick Effect - Spell Speed 2)
    if (d.includes("efeito rápido") || d.includes("quick effect")) {
      if (d.includes("negue") || d.includes("negate")) {
        return [{ trigger: "ON_CHAIN_LINK", speed: 2, targetType: "LAST_CHAIN_LINK", action: "NEGATE_EFFECT_ONLY" }];
      }
      if (d.includes("destrua") || d.includes("destroy")) {
        return [{ trigger: "QUICK_FIELD", speed: 2, targetType: "ANY_MONSTER", action: "DESTROY_TARGET_MONSTER" }];
      }
    }

    // Gatilho ao ser Invocado
    if (d.includes("quando este card for invocado") || d.includes("se este card for invocado") || d.includes("when this card is summoned") || d.includes("if this card is summoned")) {
      if ((d.includes("adicione") || d.includes("add")) && (d.includes("deck") || d.includes("mão"))) {
        return [{ trigger: "ON_NORMAL_SUMMON", speed: 1, targetType: "DECK_CARD", action: "SEARCH_DECK_TO_HAND" }];
      }
      if ((d.includes("cemitério") || d.includes("graveyard")) && (d.includes("invocação-especial") || d.includes("special summon"))) {
        return [{ trigger: "ON_NORMAL_SUMMON", speed: 1, targetType: "OWN_GY_MONSTER", action: "SPECIAL_SUMMON_FROM_GY", position: "DEF" }];
      }
      if (d.includes("destrua") || d.includes("destroy")) {
        return [{ trigger: "ON_NORMAL_SUMMON", speed: 1, targetType: "ANY_MONSTER", action: "DESTROY_TARGET_MONSTER" }];
      }
      if (d.includes("compre") || d.includes("draw")) {
        return [{ trigger: "ON_NORMAL_SUMMON", speed: 1, targetType: "NONE", action: "DRAW", value: 1 }];
      }
    }

    // Gatilho ao ser Destruído / Enviado ao Cemitério (ex: Bruxa da Floresta Negra, Sangan)
    if (d.includes("enviado para o cemitério") || d.includes("sent to the graveyard") || d.includes("destruído em batalha") || d.includes("destroyed by battle")) {
      if (d.includes("adicione") || d.includes("add")) {
        return [{ trigger: "ON_SENT_TO_GY", speed: 1, targetType: "NONE", action: "AUTO_SEARCH_MONSTER" }];
      }
    }

    // Efeitos de Ignição (Uma vez por turno / Once per turn)
    if (d.includes("uma vez por turno") || d.includes("once per turn")) {
      const detach = d.includes("desassocie") || d.includes("detach");
      if (d.includes("destrua") || d.includes("destroy")) {
        return [{ trigger: "IGNITION", speed: 1, cost: detach ? "DETACH_XYZ" : null, targetType: "ANY_MONSTER", action: "DESTROY_TARGET_MONSTER" }];
      }
      if (d.includes("compre") || d.includes("draw")) {
        return [{ trigger: "IGNITION", speed: 1, cost: detach ? "DETACH_XYZ" : null, targetType: "NONE", action: "DRAW", value: 1 }];
      }
      if ((d.includes("cause") || d.includes("inflict")) && (d.includes("dano") || d.includes("damage"))) {
        const dmg = _extrairNumero(d, [/(\d{3,4})\s*de\s*dano/i, /inflict\s*(\d{3,4})/i], 600);
        return [{ trigger: "IGNITION", speed: 1, cost: detach ? "DETACH_XYZ" : null, targetType: "NONE", action: "BURN_OPPONENT_LP", value: dmg }];
      }
      if (d.includes("ganhe") || d.includes("gain")) {
        return [{ trigger: "IGNITION", speed: 1, cost: detach ? "DETACH_XYZ" : null, targetType: "NONE", action: "GAIN_LP", value: 800 }];
      }
    }
  }

  return [];
}

// =========================================================
// CACHE INDEXEDDB DO CATÁLOGO COMPLETO (+13.000 CARTAS)
// =========================================================
const YGO_CACHE_DB = "ygo_tag_force_catalog_db";
const YGO_CACHE_STORE = "cards_store";

function _abrirIndexedDB() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) return reject("IndexedDB indisponível");
    const req = indexedDB.open(YGO_CACHE_DB, 1);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(YGO_CACHE_STORE)) {
        db.createObjectStore(YGO_CACHE_STORE);
      }
    };
    req.onsuccess = (e) => resolve(e.target.result);
    req.onerror = (e) => reject(e);
  });
}

async function _lerCacheCatalogo() {
  try {
    const db = await _abrirIndexedDB();
    return new Promise((resolve) => {
      const tx = db.transaction(YGO_CACHE_STORE, "readonly");
      const req = tx.objectStore(YGO_CACHE_STORE).get("all_cards_v1");
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

async function _salvarCacheCatalogo(lista) {
  try {
    const db = await _abrirIndexedDB();
    const tx = db.transaction(YGO_CACHE_STORE, "readwrite");
    tx.objectStore(YGO_CACHE_STORE).put(lista, "all_cards_v1");
  } catch (e) {
    console.warn("Não foi possível salvar cache IndexedDB:", e);
  }
}

function _traduzirAtributo(attr) {
  const map = { LIGHT: "LUZ", DARK: "TREVAS", WATER: "ÁGUA", FIRE: "FOGO", EARTH: "TERRA", WIND: "VENTO", DIVINE: "DIVINO" };
  return map[attr] || attr || "LUZ";
}

function _traduzirRaca(race) {
  const map = {
    Dragon: "Dragão", Spellcaster: "Mago", Warrior: "Guerreiro", Fiend: "Demônio",
    Machine: "Máquina", Rock: "Rocha", Fairy: "Fada", Fish: "Peixe", Thunder: "Trovão",
    "Beast-Warrior": "Besta-Guerreira", Beast: "Besta", "Winged Beast": "Besta Alada",
    Zombie: "Zumbi", Dinosaur: "Dinossauro", Cyberse: "Ciberso", Aqua: "Aqua",
    Pyro: "Piro", "Sea Serpent": "Serpente Marinha", Insect: "Inseto", Plant: "Planta",
    Reptile: "Réptil", Psychic: "Psíquico", Wyrm: "Wyrm", "Divine-Beast": "Besta Divina"
  };
  return map[race] || race || "Normal";
}

function _converterCartaYGOPRODeck(apiCard) {
  const rawType = (apiCard.type || "").toUpperCase();
  const rawRace = apiCard.race || "";
  if (rawType.includes("TOKEN") || rawType.includes("SKILL")) return null;

  let type = "MONSTER";
  let subtype = "NORMAL";
  let attribute = _traduzirAtributo(apiCard.attribute);
  let fieldTheme = null;

  if (rawType.includes("SPELL")) {
    type = "SPELL";
    attribute = "MAGIA";
    if (rawRace === "Quick-Play") subtype = "QUICK_PLAY";
    else if (rawRace === "Field") { subtype = "FIELD"; fieldTheme = "field-theme-mountain"; }
    else if (rawRace === "Continuous") subtype = "CONTINUOUS";
    else if (rawRace === "Equip") subtype = "EQUIP";
    else if (rawRace === "Ritual") subtype = "RITUAL";
    else subtype = "NORMAL";
  } else if (rawType.includes("TRAP")) {
    type = "TRAP";
    attribute = "ARMADILHA";
    if (rawRace === "Counter") subtype = "COUNTER";
    else if (rawRace === "Continuous") subtype = "CONTINUOUS";
    else subtype = "NORMAL";
  } else {
    type = "MONSTER";
    if (rawType.includes("FUSION")) subtype = "FUSION";
    else if (rawType.includes("SYNCHRO")) subtype = "SYNCHRO";
    else if (rawType.includes("XYZ")) subtype = "XYZ";
    else if (rawType.includes("LINK")) subtype = "LINK";
    else if (rawType.includes("RITUAL")) subtype = "RITUAL";
    else if (rawType.includes("PENDULUM")) subtype = "PENDULUM";
    else if (rawType.includes("TUNER")) subtype = "TUNER";
    else if (rawType.includes("EFFECT") || rawType.includes("FLIP")) subtype = "EFFECT";
    else subtype = "NORMAL";
  }

  const imgObj = apiCard.card_images && apiCard.card_images[0] ? apiCard.card_images[0] : {};
  const level = apiCard.level || apiCard.linkval || 0;

  return {
    id: `YGO_${apiCard.id}`,
    konamiId: apiCard.id,
    name: apiCard.name,
    type,
    subtype,
    attribute,
    race: type === "MONSTER" ? _traduzirRaca(rawRace) : rawRace,
    level,
    pendulumScale: apiCard.scale || 0,
    xyzRank: subtype === "XYZ" ? level : 0,
    xyzCount: subtype === "XYZ" ? 2 : 0,
    linkRating: subtype === "LINK" ? (apiCard.linkval || 2) : 0,
    linkMaterialsCount: subtype === "LINK" ? Math.min(apiCard.linkval || 2, 3) : 0,
    fieldTheme,
    atk: apiCard.atk || 0,
    def: apiCard.def || 0,
    archetype: apiCard.archetype || "Universal",
    desc: apiCard.desc || "",
    imageCropped: imgObj.image_url_cropped || null,
    imageFull: imgObj.image_url || null,
    effects: _inferirEfeitosReais(type, subtype, apiCard.desc, apiCard.name)
  };
}

function _registrarListaNoBanco(listaApi) {
  const mapPorKonamiId = {};
  listaApi.forEach(item => {
    mapPorKonamiId[item.id] = item;
    const convertida = _converterCartaYGOPRODeck(item);
    if (convertida && !CARDS_DB[convertida.id]) {
      CARDS_DB[convertida.id] = convertida;
    }
  });

  Object.values(CARDS_DB).forEach(card => {
    if (!card.id.startsWith("YGO_")) {
      const apiCard = mapPorKonamiId[card.konamiId];
      if (apiCard && apiCard.card_images && apiCard.card_images.length > 0) {
        card.imageCropped = apiCard.card_images[0].image_url_cropped;
        card.imageFull = apiCard.card_images[0].image_url;
        if (apiCard.name) card.name = apiCard.name;
      }
    }
  });
}

async function carregarImagensOficiais() {
  try {
    const cached = await _lerCacheCatalogo();
    if (cached && cached.length > 1000) {
      _registrarListaNoBanco(cached);
      return;
    }

    let resp = await fetch("https://db.ygoprodeck.com/api/v7/cardinfo.php?language=pt");
    if (!resp.ok) resp = await fetch("https://db.ygoprodeck.com/api/v7/cardinfo.php");
    const json = await resp.json();
    if (!json.data) return;

    const compactList = json.data.map(c => ({
      id: c.id,
      name: c.name,
      type: c.type,
      race: c.race,
      attribute: c.attribute,
      level: c.level,
      scale: c.scale,
      linkval: c.linkval,
      atk: c.atk,
      def: c.def,
      archetype: c.archetype,
      desc: c.desc,
      card_images: c.card_images ? [{
        image_url_cropped: c.card_images[0].image_url_cropped,
        image_url: c.card_images[0].image_url
      }] : []
    }));

    _registrarListaNoBanco(compactList);
    _salvarCacheCatalogo(compactList);
  } catch (err) {
    console.warn("Modo offline: usando catálogo local base.", err);
  }
}