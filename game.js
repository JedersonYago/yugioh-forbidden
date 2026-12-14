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

// Estado do jogo (5 slots por fileira)
let maoJogador = [cartasDB[1], cartasDB[2], cartasDB[3], cartasDB[1], cartasDB[2]];
let selecaoIndices = [];
let cartaProntaParaInvocar = null;

let campoMonstrosJogador = [null, null, null, null, null];
let campoSTJogador = [null, null, null, null, null];

let campoMonstrosInimigo = [null, null, cartasDB[6], null, null]; // Mago Negro no meio
let campoSTInimigo = [null, null, null, null, null];

let lpJogador = 8000;
let lpInimigo = 8000;

function criarHTMLCarta(carta, ordem = -1) {
  return `
    <div class="card ${ordem !== -1 ? 'selected' : ''}">
      ${ordem !== -1 ? `<div class="badge">${ordem + 1}</div>` : ""}
      <div class="card-title">${carta.nome}</div>
      <div class="card-art">[${carta.tipo}]</div>
      <div class="card-stats">A:${carta.atk} D:${carta.def}</div>
    </div>
  `;
}

function atualizarTela() {
  document.getElementById("player-lp").innerText = lpJogador;
  document.getElementById("enemy-lp").innerText = lpInimigo;

  // Mão do Oponente (5 cartas viradas)
  const enemyHand = document.getElementById("enemy-hand");
  enemyHand.innerHTML = "";
  for (let i = 0; i < 5; i++) {
    enemyHand.innerHTML += `<div class="card-back"></div>`;
  }

  // Renderiza as 4 fileiras de 5 slots
  renderizarFileira("enemy-st-row", campoSTInimigo, false);
  renderizarFileira("enemy-monster-row", campoMonstrosInimigo, false);
  renderizarFileira("player-monster-row", campoMonstrosJogador, true);
  renderizarFileira("player-st-row", campoSTJogador, false);

  // Mão do Jogador
  const handDiv = document.getElementById("player-hand");
  handDiv.innerHTML = "";
  maoJogador.forEach((carta, index) => {
    const ordem = selecaoIndices.indexOf(index);
    const wrapper = document.createElement("div");
    wrapper.innerHTML = criarHTMLCarta(carta, ordem);
    wrapper.onclick = () => alternarSelecao(index);
    handDiv.appendChild(wrapper.firstElementChild);
  });
}

function renderizarFileira(elementId, arraySlots, isPlayerMonsterRow) {
  const rowDiv = document.getElementById(elementId);
  rowDiv.innerHTML = "";

  arraySlots.forEach((carta, slotIndex) => {
    const slotDiv = document.createElement("div");
    slotDiv.className = "slot" + (isPlayerMonsterRow && cartaProntaParaInvocar && !carta ? " clickable" : "");

    if (carta) {
      slotDiv.innerHTML = criarHTMLCarta(carta);
    }

    if (isPlayerMonsterRow) {
      slotDiv.onclick = () => clicarSlotMonstro(slotIndex);
    }
    rowDiv.appendChild(slotDiv);
  });
}

function alternarSelecao(index) {
  if (cartaProntaParaInvocar) return; // Já fundiu, agora precisa escolher o slot
  const pos = selecaoIndices.indexOf(index);
  if (pos === -1) selecaoIndices.push(index);
  else selecaoIndices.splice(pos, 1);
  atualizarTela();
}

function limparSelecao() {
  selecaoIndices = [];
  cartaProntaParaInvocar = null;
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
  if (selecaoIndices.length === 0) {
    document.getElementById("log").innerText = "Clique em pelo menos 1 carta da mão primeiro!";
    return;
  }

  let cartasEscolhidas = selecaoIndices.map(i => maoJogador[i]);
  let cartaFinal = cartasEscolhidas[0];

  for (let i = 1; i < cartasEscolhidas.length; i++) {
    const fusao = tentarFundir(cartaFinal, cartasEscolhidas[i]);
    cartaFinal = fusao ? fusao : cartasEscolhidas[i];
  }

  cartaProntaParaInvocar = cartaFinal;
  document.getElementById("log").innerText = `Clique em um dos 5 slots vazios para invocar: ${cartaFinal.nome}!`;
  atualizarTela();
}

function clicarSlotMonstro(slotIndex) {
  if (!cartaProntaParaInvocar) return;
  if (campoMonstrosJogador[slotIndex] !== null) {
    document.getElementById("log").innerText = "Esse espaço já está ocupado!";
    return;
  }

  campoMonstrosJogador[slotIndex] = cartaProntaParaInvocar;
  document.getElementById("log").innerText = `${cartaProntaParaInvocar.nome} invocado no slot ${slotIndex + 1}!`;

  // Remove cartas usadas da mão
  selecaoIndices.sort((a, b) => b - a).forEach(idx => maoJogador.splice(idx, 1));
  selecaoIndices = [];
  cartaProntaParaInvocar = null;
  atualizarTela();
}

function atacar() {
  // Pega o monstro mais forte do jogador e do inimigo para simular o combate rápido
  const idxAtacante = campoMonstrosJogador.findIndex(c => c !== null);
  if (idxAtacante === -1) {
    document.getElementById("log").innerText = "Você não tem monstros no campo!";
    return;
  }

  const atacante = campoMonstrosJogador[idxAtacante];
  const idxAlvo = campoMonstrosInimigo.findIndex(c => c !== null);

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

  atualizarTela();
}

function passarTurno() {
  // Compra cartas até completar 5 na mão (regra clássica do Forbidden Memories)
  const idsDisponiveis = [1, 2, 3];
  while (maoJogador.length < 5) {
    const randomId = idsDisponiveis[Math.floor(Math.random() * idsDisponiveis.length)];
    maoJogador.push(cartasDB[randomId]);
  }
  document.getElementById("log").innerText = "Novo turno! Sua mão foi preenchida até 5 cartas.";
  atualizarTela();
}

atualizarTela();