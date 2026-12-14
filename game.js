const cartasDB = {
  1: { id: 1, nome: "Bebê Dragão", tipo: "Dragão", atk: 1200, def: 700 },
  2: { id: 2, nome: "Chama Negra", tipo: "Piro", atk: 1000, def: 800 },
  3: { id: 3, nome: "Guerreiro Celta", tipo: "Guerreiro", atk: 1400, def: 1200 },
  4: { id: 4, nome: "Dragão de Fogo", tipo: "Dragão", atk: 2400, def: 2000 },
  5: { id: 5, nome: "Espadachim Chamas", tipo: "Guerreiro", atk: 1800, def: 1600 },
  6: { id: 6, nome: "Mago Negro", tipo: "Mago", atk: 2100, def: 1800 }
};

const receitasFusao = [
  { mat1: "Dragão", mat2: "Piro", resultado: 4 },
  { mat1: "Guerreiro", mat2: "Piro", resultado: 5 }
];

// Estado do jogo
let maoJogador = [];
let selecaoIndices = [];
let cartaProntaParaInvocar = null;
let foiFusao = false;

let campoMonstrosJogador = [null, null, null, null, null];
let campoSTJogador = [null, null, null, null, null];

let campoMonstrosInimigo = [null, null, cartasDB[6], null, null];
let campoSTInimigo = [null, null, null, null, null];

let lpJogador = 8000;
let lpInimigo = 8000;
let animando = false; // Trava cliques durante animações

function criarHTMLCarta(carta, ordem = -1, classeExtra = "") {
  return `
    <div class="card ${ordem !== -1 ? 'selected' : ''} ${classeExtra}">
      ${ordem !== -1 ? `<div class="badge">${ordem + 1}</div>` : ""}
      <div class="card-title">${carta.nome}</div>
      <div class="card-art">[${carta.tipo}]</div>
      <div class="card-stats">A:${carta.atk} D:${carta.def}</div>
    </div>
  `;
}

function atualizarTela(slotRecemInvocado = -1, indiceNovaCartaMao = -1) {
  document.getElementById("player-lp").innerText = lpJogador;
  document.getElementById("enemy-lp").innerText = lpInimigo;

  // Mão do Oponente
  const enemyHand = document.getElementById("enemy-hand");
  enemyHand.innerHTML = "";
  for (let i = 0; i < 5; i++) {
    enemyHand.innerHTML += `<div class="card-back"></div>`;
  }

  // Renderiza as 4 fileiras de 5 slots
  renderizarFileira("enemy-st-row", campoSTInimigo, false);
  renderizarFileira("enemy-monster-row", campoMonstrosInimigo, false);
  renderizarFileira("player-monster-row", campoMonstrosJogador, true, slotRecemInvocado);
  renderizarFileira("player-st-row", campoSTJogador, false);

  // Mão do Jogador
  const handDiv = document.getElementById("player-hand");
  handDiv.innerHTML = "";
  maoJogador.forEach((carta, index) => {
    const ordem = selecaoIndices.indexOf(index);
    const classeAnim = (index === indiceNovaCartaMao) ? "anim-draw" : "";
    const wrapper = document.createElement("div");
    wrapper.innerHTML = criarHTMLCarta(carta, ordem, classeAnim);
    wrapper.onclick = () => alternarSelecao(index);
    handDiv.appendChild(wrapper.firstElementChild);
  });
}

function renderizarFileira(elementId, arraySlots, isPlayerMonsterRow, slotAnimado = -1) {
  const rowDiv = document.getElementById(elementId);
  rowDiv.innerHTML = "";

  arraySlots.forEach((carta, slotIndex) => {
    const slotDiv = document.createElement("div");
    slotDiv.className = "slot" + (isPlayerMonsterRow && cartaProntaParaInvocar && !carta ? " clickable" : "");

    if (carta) {
      let classeAnim = "";
      if (isPlayerMonsterRow && slotIndex === slotAnimado) {
        classeAnim = foiFusao ? "anim-fusion" : "anim-summon";
      }
      slotDiv.innerHTML = criarHTMLCarta(carta, -1, classeAnim);
    }

    if (isPlayerMonsterRow) {
      slotDiv.onclick = () => clicarSlotMonstro(slotIndex);
    }
    rowDiv.appendChild(slotDiv);
  });
}

// Função que compra cartas uma por uma com animação sequencial
function comprarAteCinco(cartasIniciais = null) {
  animando = true;
  const idsDisponiveis = [1, 2, 3];
  let filaDeCompra = cartasIniciais ? [...cartasIniciais] : [];

  if (!cartasIniciais) {
    const faltam = 5 - maoJogador.length;
    for (let i = 0; i < faltam; i++) {
      const randomId = idsDisponiveis[Math.floor(Math.random() * idsDisponiveis.length)];
      filaDeCompra.push(cartasDB[randomId]);
    }
  }

  if (filaDeCompra.length === 0) {
    animando = false;
    return;
  }

  let i = 0;
  const intervalo = setInterval(() => {
    maoJogador.push(filaDeCompra[i]);
    atualizarTela(-1, maoJogador.length - 1); // Anima apenas a carta que acabou de entrar
    i++;

    if (i >= filaDeCompra.length) {
      clearInterval(intervalo);
      animando = false;
      document.getElementById("log").innerText = "Sua vez! Selecione as cartas na ordem da fusão.";
    }
  }, 180); // 180ms entre cada carta entrando na tela
}

function alternarSelecao(index) {
  if (animando || cartaProntaParaInvocar) return;
  const pos = selecaoIndices.indexOf(index);
  if (pos === -1) selecaoIndices.push(index);
  else selecaoIndices.splice(pos, 1);
  atualizarTela();
}

function limparSelecao() {
  if (animando) return;
  selecaoIndices = [];
  cartaProntaParaInvocar = null;
  foiFusao = false;
  document.getElementById("log").innerText = "Seleção limpa.";
  atualizarTela();
}

function tentarFundir(cartaA, cartaB) {
  for (let r of receitasFusao) {
    if ((cartaA.tipo === r.mat1 && cartaB.tipo === r.mat2) ||
        (cartaA.tipo === r.mat2 && cartaB.tipo === r.mat1)) {
      return cartasDB[r.resultado];
    }
  }
  return null;
}

function prepararInvocacao() {
  if (animando) return;
  if (selecaoIndices.length === 0) {
    document.getElementById("log").innerText = "Clique em pelo menos 1 carta da mão primeiro!";
    return;
  }

  let cartasEscolhidas = selecaoIndices.map(i => maoJogador[i]);
  let cartaFinal = cartasEscolhidas[0];
  foiFusao = false;

  for (let i = 1; i < cartasEscolhidas.length; i++) {
    const fusao = tentarFundir(cartaFinal, cartasEscolhidas[i]);
    if (fusao) {
      cartaFinal = fusao;
      foiFusao = true;
    } else {
      cartaFinal = cartasEscolhidas[i];
      foiFusao = false;
    }
  }

  cartaProntaParaInvocar = cartaFinal;
  document.getElementById("log").innerText = `Escolha um espaço vazio no campo para invocar ${cartaFinal.nome}!`;
  atualizarTela();
}

function clicarSlotMonstro(slotIndex) {
  if (animando || !cartaProntaParaInvocar) return;
  if (campoMonstrosJogador[slotIndex] !== null) {
    document.getElementById("log").innerText = "Esse espaço já está ocupado!";
    return;
  }

  campoMonstrosJogador[slotIndex] = cartaProntaParaInvocar;
  document.getElementById("log").innerText = foiFusao
    ? `FUSÃO INVOCADA: ${cartaProntaParaInvocar.nome}!`
    : `${cartaProntaParaInvocar.nome} invocado!`;

  selecaoIndices.sort((a, b) => b - a).forEach(idx => maoJogador.splice(idx, 1));
  selecaoIndices = [];
  cartaProntaParaInvocar = null;

  // Renderiza passando o slotIndex para disparar a animação de invocação/fusão
  atualizarTela(slotIndex, -1);
}

function atacar() {
  if (animando) return;
  const idxAtacante = campoMonstrosJogador.findIndex(c => c !== null);
  if (idxAtacante === -1) {
    document.getElementById("log").innerText = "Você não tem monstros no campo!";
    return;
  }

  animando = true;
  const atacante = campoMonstrosJogador[idxAtacante];
  const idxAlvo = campoMonstrosInimigo.findIndex(c => c !== null);

  // Aplica animação visual de ataque na carta do jogador
  const slotsJogador = document.getElementById("player-monster-row").children;
  const cardAtacanteEl = slotsJogador[idxAtacante].querySelector(".card");
  if (cardAtacanteEl) cardAtacanteEl.classList.add("anim-attack");

  // Se houver alvo, aplica animação de tremor nele
  if (idxAlvo !== -1) {
    const slotsInimigo = document.getElementById("enemy-monster-row").children;
    const cardAlvoEl = slotsInimigo[idxAlvo].querySelector(".card");
    if (cardAlvoEl) cardAlvoEl.classList.add("anim-damage");
  }

  // Espera a animação de 450ms terminar para calcular o dano e remover a carta destruída
  setTimeout(() => {
    if (idxAlvo !== -1) {
      const alvo = campoMonstrosInimigo[idxAlvo];
      if (atacante.atk > alvo.atk) {
        const dano = atacante.atk - alvo.atk;
        lpInimigo -= dano;
        campoMonstrosInimigo[idxAlvo] = null;
        document.getElementById("log").innerText = `${atacante.nome} destruiu ${alvo.nome}! (-${dano} LP)`;
      } else if (atacante.atk < alvo.atk) {
        const dano = alvo.atk - atacante.atk;
        lpJogador -= dano;
        campoMonstrosJogador[idxAtacante] = null;
        document.getElementById("log").innerText = `${atacante.nome} foi destruído! (-${dano} LP)`;
      } else {
        campoMonstrosJogador[idxAtacante] = null;
        campoMonstrosInimigo[idxAlvo] = null;
        document.getElementById("log").innerText = "Empate! Ambos destruídos.";
      }
    } else {
      lpInimigo -= atacante.atk;
      document.getElementById("log").innerText = `Ataque direto! -${atacante.atk} LP no oponente!`;
    }

    animando = false;
    atualizarTela();
  }, 450);
}

function passarTurno() {
  if (animando) return;
  document.getElementById("log").innerText = "Comprando cartas...";
  comprarAteCinco();
}

// Inicia o duelo comprando as 5 cartas iniciais com animação!
atualizarTela();
comprarAteCinco([cartasDB[1], cartasDB[2], cartasDB[3], cartasDB[1], cartasDB[2]]);