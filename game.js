// Banco de dados simples de cartas
const cartasDB = {
  1: { id: 1, nome: "Bebê Dragão", tipo: "Dragão", atk: 1200, def: 700 },
  2: { id: 2, nome: "Chama Negra", tipo: "Piro", atk: 1000, def: 800 },
  3: { id: 3, nome: "Guerreiro Celta", tipo: "Guerreiro", atk: 1400, def: 1200 },
  4: { id: 4, nome: "Dragão Negro de Fogo", tipo: "Dragão", atk: 2400, def: 2000 },
  5: { id: 5, nome: "Espadachim das Chamas", tipo: "Guerreiro", atk: 1800, def: 1600 }
};

// Regras de fusão (por Tipo ou ID)
const receitasFusao = [
  { mat1: "Dragão", mat2: "Piro", resultado: 4 },
  { mat1: "Guerreiro", mat2: "Piro", resultado: 5 }
];

// Estado do jogo
let maoJogador = [cartasDB[1], cartasDB[2], cartasDB[3], cartasDB[1], cartasDB[2]];
let selecaoIndices = []; // Guarda a ordem dos cliques (1º, 2º, 3º...)
let campoJogador = null;
let campoInimigo = { nome: "Mago Negro", atk: 2100, def: 1800 };
let lpJogador = 8000;
let lpInimigo = 8000;

function atualizarTela() {
  document.getElementById("player-lp").innerText = lpJogador;
  document.getElementById("enemy-lp").innerText = lpInimigo;

  // Renderiza campo inimigo
  document.getElementById("enemy-slot").innerHTML = campoInimigo
    ? `<strong>${campoInimigo.nome}</strong><br>ATK: ${campoInimigo.atk}<br>DEF: ${campoInimigo.def}`
    : "Vazio";

  // Renderiza campo do jogador
  document.getElementById("player-slot").innerHTML = campoJogador
    ? `<strong>${campoJogador.nome}</strong><br>ATK: ${campoJogador.atk}<br>DEF: ${campoJogador.def}`
    : "Seu Campo";

  // Renderiza mão do jogador
  const handDiv = document.getElementById("player-hand");
  handDiv.innerHTML = "";

  maoJogador.forEach((carta, index) => {
    const ordem = selecaoIndices.indexOf(index);
    const cardDiv = document.createElement("div");
    cardDiv.className = "card" + (ordem !== -1 ? " selected" : "");
    cardDiv.onclick = () => alternarSelecao(index);

    cardDiv.innerHTML = `
      ${ordem !== -1 ? `<div class="badge">${ordem + 1}</div>` : ""}
      <strong>${carta.nome}</strong>
      <small>[${carta.tipo}]</small>
      <div>ATK ${carta.atk}<br>DEF ${carta.def}</div>
    `;
    handDiv.appendChild(cardDiv);
  });
}

function alternarSelecao(index) {
  const pos = selecaoIndices.indexOf(index);
  if (pos === -1) {
    selecaoIndices.push(index); // Adiciona na ordem do clique
  } else {
    selecaoIndices.splice(pos, 1); // Remove se clicar de novo
  }
  atualizarTela();
}

function limparSelecao() {
  selecaoIndices = [];
  atualizarTela();
}

// Lógica de Fusão em Cadeia estilo Forbidden Memories
function tentarFundir(cartaA, cartaB) {
  for (let r of receitasFusao) {
    const matchDireto = (cartaA.tipo === r.mat1 && cartaB.tipo === r.mat2);
    const matchInverso = (cartaA.tipo === r.mat2 && cartaB.tipo === r.mat1);
    if (matchDireto || matchInverso) {
      return cartasDB[r.resultado];
    }
  }
  return null; // Falhou a fusão
}

function invocarCarta() {
  if (selecaoIndices.length === 0) return;

  // Pega as cartas na exata ordem em que você clicou
  let cartasEscolhidas = selecaoIndices.map(i => maoJogador[i]);
  let cartaFinal = cartasEscolhidas[0];

  // Vai fundindo uma por uma em cadeia (1ª + 2ª = Resultado, Resultado + 3ª...)
  for (let i = 1; i < cartasEscolhidas.length; i++) {
    const fusao = tentarFundir(cartaFinal, cartasEscolhidas[i]);
    if (fusao) {
      cartaFinal = fusao;
      document.getElementById("log").innerText = `FUSÃO REALIZADA: ${cartaFinal.nome}!`;
    } else {
      // No Forbidden Memories, se a fusão falha, a nova carta atropela a anterior
      cartaFinal = cartasEscolhidas[i];
      document.getElementById("log").innerText = `Fusão falhou! Sobrou apenas ${cartaFinal.nome}.`;
    }
  }

  campoJogador = cartaFinal;

  // Remove as cartas usadas da mão (ordenando do maior índice pro menor para não bugar o array)
  selecaoIndices.sort((a, b) => b - a).forEach(idx => maoJogador.splice(idx, 1));
  selecaoIndices = [];
  atualizarTela();
}

function atacar() {
  if (!campoJogador) {
    document.getElementById("log").innerText = "Você precisa invocar um monstro primeiro!";
    return;
  }

  if (campoInimigo) {
    if (campoJogador.atk > campoInimigo.atk) {
      const dano = campoJogador.atk - campoInimigo.atk;
      lpInimigo -= dano;
      document.getElementById("log").innerText = `${campoJogador.nome} destruiu ${campoInimigo.nome}! (-${dano} LP)`;
      campoInimigo = null;
    } else if (campoJogador.atk < campoInimigo.atk) {
      const dano = campoInimigo.atk - campoJogador.atk;
      lpJogador -= dano;
      document.getElementById("log").innerText = `${campoJogador.nome} foi destruído! (-${dano} LP)`;
      campoJogador = null;
    } else {
      document.getElementById("log").innerText = "Empate! Ambos destruídos.";
      campoJogador = null;
      campoInimigo = null;
    }
  } else {
    lpInimigo -= campoJogador.atk;
    document.getElementById("log").innerText = `Ataque direto! -${campoJogador.atk} LP no oponente!`;
  }

  atualizarTela();
}

// Inicia o jogo
atualizarTela();