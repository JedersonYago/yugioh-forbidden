// Banco de cartas com Níveis oficiais para Tributos
const cartasDB = {
  1: { id: 1, nome: "Herói Elemental Avian", categoria: "monstro", nivel: 3, atk: 1000, def: 1000 },
  2: { id: 2, nome: "Herói Elemental Burstinatrix", categoria: "monstro", nivel: 3, atk: 1200, def: 800 },
  3: { id: 3, nome: "Herói Elemental Clayman", categoria: "monstro", nivel: 4, atk: 800, def: 2000 },
  4: { id: 4, nome: "Guardião Celta", categoria: "monstro", nivel: 4, atk: 1400, def: 1200 },
  5: { id: 5, nome: "Caveira Invocada", categoria: "monstro", nivel: 6, atk: 2500, def: 1200 }, // 1 Tributo
  6: { id: 6, nome: "Herói Elemental Neos", categoria: "monstro", nivel: 7, atk: 2500, def: 2000 }, // 2 Tributos
  7: { id: 7, nome: "Mago Negro", categoria: "monstro", nivel: 7, atk: 2500, def: 2100 }, // 2 Tributos
  8: { id: 8, nome: "Fissura", categoria: "magia", desc: "Destrói 1 monstro do oponente" }
};

// Deck do Jogador (40 cartas simuladas)
let deckJogador = [1, 2, 3, 4, 5, 6, 8, 1, 2, 3, 4, 5, 6, 8, 1, 2, 3, 4, 7, 8];

let maoJogador = [];
let cartaSelecionadaMao = null; // Índice na mão
let modoInvocacaoPendente = null; // 'ATK' ou 'SET'
let tributosNecessarios = 0;
let tributosSelecionados = []; // Índices do campo do jogador

// Estrutura de cada slot no campo: null ou { carta, posicao: 'ATK' | 'DEF', viradaParaBaixo: bool, jaAtacou: bool }
let campoMonstrosJogador = [null, null, null, null, null];
let campoSTJogador = [null, null, null, null, null];

let campoMonstrosInimigo = [
  null,
  { carta: cartasDB[4], posicao: "ATK", viradaParaBaixo: false },
  { carta: cartasDB[3], posicao: "DEF", viradaParaBaixo: true }, // Um monstro virado para baixo em defesa!
  null,
  null
];
let campoSTInimigo = [null, null, null, null, null];

let lpJogador = 8000;
let lpInimigo = 8000;
let faseAtual = "M1";
let jaFezNormalSummon = false;
let animando = false;

function criarHTMLCartaMao(carta, selecionada) {
  const isMagia = carta.categoria === "magia";
  return `
    <div class="card ${isMagia ? 'spell' : ''} ${selecionada ? 'selected' : ''}">
      <div class="card-header">
        <span class="card-title">${carta.nome}</span>
        ${!isMagia ? `<span class="card-level">★${carta.nivel}</span>` : `<span class="card-level">MAG</span>`}
      </div>
      <div class="card-art">${isMagia ? 'MAGIA' : `Nível ${carta.nivel}`}</div>
      <div class="card-stats">${isMagia ? 'Ativar' : `A:${carta.atk} D:${carta.def}`}</div>
    </div>
  `;
}

function criarHTMLCartaCampo(objCampo, classeAnim = "") {
  if (objCampo.viradaParaBaixo) {
    return `<div class="card-set ${classeAnim}" title="Monstro em Defesa Virado para Baixo"></div>`;
  }
  const c = objCampo.carta;
  const rotacao = objCampo.posicao === "DEF" ? "transform: rotate(90deg) scale(0.88);" : "";
  return `
    <div class="card ${classeAnim}" style="${rotacao}">
      <div class="card-header">
        <span class="card-title">${c.nome}</span>
        <span class="card-level">★${c.nivel}</span>
      </div>
      <div class="card-art">${objCampo.posicao}</div>
      <div class="card-stats">A:${c.atk} D:${c.def}</div>
    </div>
  `;
}

function atualizarTela(slotAnimado = -1, indiceNovaCartaMao = -1) {
  document.getElementById("player-lp").innerText = lpJogador;
  document.getElementById("enemy-lp").innerText = lpInimigo;

  // Atualiza destaque da fase
  ["DP", "SP", "M1", "BP", "M2", "EP"].forEach(f => {
    const el = document.getElementById(`phase-${f}`);
    if (el) el.classList.toggle("active", f === faseAtual);
  });

  // Mão do Oponente
  const enemyHand = document.getElementById("enemy-hand");
  enemyHand.innerHTML = "";
  for (let i = 0; i < 5; i++) enemyHand.innerHTML += `<div class="card-back"></div>`;

  // Fileiras do Campo
  renderizarFileiraInimigo();
  renderizarFileiraJogador(slotAnimado);

  // Mão do Jogador
  const handDiv = document.getElementById("player-hand");
  handDiv.innerHTML = "";
  maoJogador.forEach((carta, index) => {
    const wrapper = document.createElement("div");
    wrapper.innerHTML = criarHTMLCartaMao(carta, cartaSelecionadaMao === index);
    const cardEl = wrapper.firstElementChild;
    if (index === indiceNovaCartaMao) cardEl.classList.add("anim-draw");
    cardEl.onclick = () => clicarCartaMao(index);
    handDiv.appendChild(cardEl);
  });

  atualizarMenuAcao();
}

function renderizarFileiraInimigo() {
  const rowDiv = document.getElementById("enemy-monster-row");
  rowDiv.innerHTML = "";
  campoMonstrosInimigo.forEach((objCampo, idx) => {
    const slotDiv = document.createElement("div");
    slotDiv.className = "slot";
    if (objCampo) slotDiv.innerHTML = criarHTMLCartaCampo(objCampo);
    rowDiv.appendChild(slotDiv);
  });

  const stDiv = document.getElementById("enemy-st-row");
  stDiv.innerHTML = "";
  for (let i = 0; i < 5; i++) stDiv.innerHTML += `<div class="slot"></div>`;
}

function renderizarFileiraJogador(slotAnimado) {
  const rowDiv = document.getElementById("player-monster-row");
  rowDiv.innerHTML = "";

  campoMonstrosJogador.forEach((objCampo, slotIndex) => {
    const slotDiv = document.createElement("div");
    let extraClass = "";

    // Se está escolhendo tributos
    if (modoInvocacaoPendente && tributosSelecionados.length < tributosNecessarios && objCampo) {
      extraClass = " tribute-target";
    }
    // Se já tem os tributos e vai escolher o slot vazio
    else if (modoInvocacaoPendente && tributosSelecionados.length === tributosNecessarios && !objCampo) {
      extraClass = " clickable";
    }

    slotDiv.className = "slot" + extraClass;

    if (objCampo) {
      const anim = slotIndex === slotAnimado ? "anim-summon" : "";
      slotDiv.innerHTML = criarHTMLCartaCampo(objCampo, anim);
    }

    slotDiv.onclick = () => clicarSlotJogador(slotIndex);
    rowDiv.appendChild(slotDiv);
  });

  const stDiv = document.getElementById("player-st-row");
  stDiv.innerHTML = "";
  for (let i = 0; i < 5; i++) stDiv.innerHTML += `<div class="slot"></div>`;
}

function clicarCartaMao(index) {
  if (animando) return;
  modoInvocacaoPendente = null;
  tributosSelecionados = [];
  cartaSelecionadaMao = (cartaSelecionadaMao === index) ? null : index;
  atualizarTela();
}

function atualizarMenuAcao() {
  const infoSpan = document.getElementById("selected-card-info");
  const btnsDiv = document.getElementById("action-buttons");
  btnsDiv.innerHTML = "";

  if (faseAtual === "BP") {
    infoSpan.innerText = "Fase de Batalha! Clique em Atacar com seus monstros em Modo de Ataque.";
    btnsDiv.innerHTML = `<button class="btn-atk" onclick="executarBatalha()">Atacar com Monstros</button>`;
    return;
  }

  if (cartaSelecionadaMao === null) {
    infoSpan.innerText = jaFezNormalSummon
      ? "Você já realizou sua Invocação Normal neste turno."
      : "Clique em uma carta da mão para ver as opções.";
    return;
  }

  const carta = maoJogador[cartaSelecionadaMao];

  if (carta.categoria === "magia") {
    infoSpan.innerText = `${carta.nome}: ${carta.desc}`;
    btnsDiv.innerHTML = `<button onclick="ativarMagia(${cartaSelecionadaMao})">Ativar Magia</button>`;
    return;
  }

  // Calcula tributos necessários pela regra oficial
  const reqTributos = carta.nivel >= 7 ? 2 : (carta.nivel >= 5 ? 1 : 0);
  const monstrosNoCampo = campoMonstrosJogador.filter(c => c !== null).length;

  infoSpan.innerText = `${carta.nome} (Nível ${carta.nivel} - ${reqTributos} Tributo(s))`;

  if (jaFezNormalSummon) {
    infoSpan.innerText += " [Já invocou neste turno]";
    return;
  }

  if (monstrosNoCampo < reqTributos) {
    infoSpan.innerText += " [Monstros insuficientes no campo para tributo]";
    return;
  }

  btnsDiv.innerHTML = `
    <button onclick="iniciarInvocacao('ATK', ${reqTributos})">Invocar (Ataque)</button>
    <button class="btn-set" onclick="iniciarInvocacao('SET', ${reqTributos})">Baixar (Defesa)</button>
  `;
}

function iniciarInvocacao(modo, reqTributos) {
  modoInvocacaoPendente = modo;
  tributosNecessarios = reqTributos;
  tributosSelecionados = [];

  if (reqTributos > 0) {
    document.getElementById("log").innerText = `Selecione ${reqTributos} monstro(s) no seu campo para oferecer como Tributo!`;
  } else {
    document.getElementById("log").innerText = "Clique em um espaço vazio no seu campo para invocar!";
  }
  atualizarTela();
}

function clicarSlotJogador(slotIndex) {
  if (animando || !modoInvocacaoPendente) return;

  // Etapa 1: Escolhendo tributos
  if (tributosSelecionados.length < tributosNecessarios) {
    if (campoMonstrosJogador[slotIndex] !== null && !tributosSelecionados.includes(slotIndex)) {
      tributosSelecionados.push(slotIndex);
      if (tributosSelecionados.length === tributosNecessarios) {
        document.getElementById("log").innerText = "Tributos escolhidos! Agora clique em um espaço vazio (ou nos próprios tributos) para invocar.";
        // Remove os tributos do campo
        tributosSelecionados.forEach(idx => campoMonstrosJogador[idx] = null);
      }
      atualizarTela();
    }
    return;
  }

  // Etapa 2: Escolhendo o slot vazio para colocar o monstro
  if (campoMonstrosJogador[slotIndex] !== null) {
    document.getElementById("log").innerText = "Espaço ocupado! Escolha um espaço vazio.";
    return;
  }

  const carta = maoJogador[cartaSelecionadaMao];
  campoMonstrosJogador[slotIndex] = {
    carta: carta,
    posicao: modoInvocacaoPendente === "ATK" ? "ATK" : "DEF",
    viradaParaBaixo: modoInvocacaoPendente === "SET",
    jaAtacou: false
  };

  maoJogador.splice(cartaSelecionadaMao, 1);
  cartaSelecionadaMao = null;
  modoInvocacaoPendente = null;
  tributosSelecionados = [];
  jaFezNormalSummon = true;

  document.getElementById("log").innerText = modoInvocacaoPendente === "SET"
    ? "Um monstro foi baixado em Modo de Defesa!"
    : `${carta.nome} foi invocado em Modo de Ataque!`;

  atualizarTela(slotIndex, -1);
}

function ativarMagia(indexMao) {
  const idxAlvo = campoMonstrosInimigo.findIndex(c => c !== null);
  if (idxAlvo === -1) {
    document.getElementById("log").innerText = "O oponente não tem monstros para destruir!";
    return;
  }

  const nomeDestruido = campoMonstrosInimigo[idxAlvo].carta.nome;
  campoMonstrosInimigo[idxAlvo] = null;
  maoJogador.splice(indexMao, 1);
  cartaSelecionadaMao = null;
  document.getElementById("log").innerText = `Fissura ativada! ${nomeDestruido} do oponente foi destruído!`;
  atualizarTela();
}

function mudarFase(novaFase) {
  if (animando) return;
  faseAtual = novaFase;
  cartaSelecionadaMao = null;
  modoInvocacaoPendente = null;
  document.getElementById("log").innerText = `Fase alterada para ${novaFase}.`;
  atualizarTela();
}

function executarBatalha() {
  if (animando) return;
  const idxAtacante = campoMonstrosJogador.findIndex(c => c !== null && c.posicao === "ATK" && !c.jaAtacou);

  if (idxAtacante === -1) {
    document.getElementById("log").innerText = "Nenhum monstro disponível para atacar!";
    return;
  }

  animando = true;
  const atacanteObj = campoMonstrosJogador[idxAtacante];
  atacanteObj.jaAtacou = true;

  const idxAlvo = campoMonstrosInimigo.findIndex(c => c !== null);

  // Animação de ataque
  const cardAtacanteEl = document.getElementById("player-monster-row").children[idxAtacante].querySelector(".card");
  if (cardAtacanteEl) cardAtacanteEl.classList.add("anim-attack");

  setTimeout(() => {
    if (idxAlvo !== -1) {
      const alvoObj = campoMonstrosInimigo[idxAlvo];
      // Se estava virada para baixo, revela a carta no combate!
      if (alvoObj.viradaParaBaixo) {
        alvoObj.viradaParaBaixo = false;
      }

      const valorAlvo = alvoObj.posicao === "ATK" ? alvoObj.carta.atk : alvoObj.carta.def;

      if (atacanteObj.carta.atk > valorAlvo) {
        campoMonstrosInimigo[idxAlvo] = null;
        if (alvoObj.posicao === "ATK") {
          const dano = atacanteObj.carta.atk - valorAlvo;
          lpInimigo -= dano;
          document.getElementById("log").innerText = `${atacanteObj.carta.nome} destruiu ${alvoObj.carta.nome}! (-${dano} LP)`;
        } else {
          document.getElementById("log").innerText = `${atacanteObj.carta.nome} destruiu ${alvoObj.carta.nome} em Defesa! (Sem dano de LP)`;
        }
      } else if (atacanteObj.carta.atk < valorAlvo) {
        const dano = valorAlvo - atacanteObj.carta.atk;
        lpJogador -= dano;
        if (alvoObj.posicao === "ATK") campoMonstrosJogador[idxAtacante] = null;
        document.getElementById("log").innerText = `Ataque repelido! Você sofreu -${dano} LP!`;
      } else {
        if (alvoObj.posicao === "ATK") {
          campoMonstrosJogador[idxAtacante] = null;
          campoMonstrosInimigo[idxAlvo] = null;
        }
        document.getElementById("log").innerText = "Empate nos pontos!";
      }
    } else {
      lpInimigo -= atacanteObj.carta.atk;
      document.getElementById("log").innerText = `Ataque direto com ${atacanteObj.carta.nome}! -${atacanteObj.carta.atk} LP!`;
    }

    animando = false;
    atualizarTela();
  }, 420);
}

function passarTurno() {
  if (animando) return;
  faseAtual = "DP";
  jaFezNormalSummon = false;
  cartaSelecionadaMao = null;
  modoInvocacaoPendente = null;

  // Libera monstros do campo para atacarem no novo turno
  campoMonstrosJogador.forEach(c => { if (c) c.jaAtacou = false; });

  // Compra 1 carta do deck (Regra Oficial)
  if (deckJogador.length > 0 && maoJogador.length < 6) {
    const idComprado = deckJogador.shift();
    maoJogador.push(cartasDB[idComprado]);
    atualizarTela(-1, maoJogador.length - 1);
  }

  setTimeout(() => {
    faseAtual = "M1";
    document.getElementById("log").innerText = "Seu turno! Você comprou 1 carta. (M1)";
    atualizarTela();
  }, 500);
}

// Compra inicial de 5 cartas com animação
function iniciarDuelo() {
  animando = true;
  let i = 0;
  const intervalo = setInterval(() => {
    const id = deckJogador.shift();
    maoJogador.push(cartasDB[id]);
    atualizarTela(-1, maoJogador.length - 1);
    i++;
    if (i >= 5) {
      clearInterval(intervalo);
      animando = false;
      document.getElementById("log").innerText = "Duelo iniciado! Selecione uma carta da mão.";
    }
  }, 180);
}

atualizarTela();
iniciarDuelo();