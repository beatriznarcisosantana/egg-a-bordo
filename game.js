// Banco de 10 desafios com dificuldade crescente (adição e subtração)
const desafiosCorrida = [
  {
    tipo: "Múltipla Escolha",
    pergunta: "24 + 15 = ?",
    opcoes: ["37", "39", "41", "29"],
    correta: "39",
    explicacao: "20 + 10 = 30, e 4 + 5 = 9. Somando tudo, dá 39!"
  },
  {
    tipo: "Verdadeiro ou Falso",
    pergunta: "48 - 16 = 32",
    opcoes: ["Verdadeiro", "Falso"],
    correta: "Verdadeiro",
    explicacao: "Verdadeiro! 48 menos 10 é 38, e 38 menos 6 é 32."
  },
  {
    tipo: "Múltipla Escolha",
    pergunta: "67 + 28 = ?",
    opcoes: ["85", "95", "93", "105"],
    correta: "95",
    explicacao: "67 + 20 = 87. Somando mais 8, chegamos a 95."
  },
  {
    tipo: "Verdadeiro ou Falso",
    pergunta: "90 - 37 = 63",
    opcoes: ["Verdadeiro", "Falso"],
    correta: "Falso",
    explicacao: "Falso! 90 menos 30 é 60, e 60 menos 7 dá 53 (não 63)."
  },
  {
    tipo: "Múltipla Escolha",
    pergunta: "135 + 48 = ?",
    opcoes: ["173", "183", "193", "185"],
    correta: "183",
    explicacao: "135 + 40 = 175. Depois, 175 + 8 = 183."
  },
  {
    tipo: "Múltipla Escolha",
    pergunta: "152 - 64 = ?",
    opcoes: ["88", "92", "98", "84"],
    correta: "88",
    explicacao: "152 menos 60 é 92, e 92 menos 4 resulta em 88."
  },
  {
    tipo: "Verdadeiro ou Falso",
    pergunta: "245 + 155 = 400",
    opcoes: ["Verdadeiro", "Falso"],
    correta: "Verdadeiro",
    explicacao: "Verdadeiro! 45 + 55 = 100, somado com 200 + 100 = 400."
  },
  {
    tipo: "Múltipla Escolha",
    pergunta: "310 - 125 = ?",
    opcoes: ["195", "185", "175", "205"],
    correta: "185",
    explicacao: "310 menos 100 é 210. Tirando 25 de 210, sobra 185."
  },
  {
    tipo: "Verdadeiro ou Falso",
    pergunta: "420 - 185 = 245",
    opcoes: ["Verdadeiro", "Falso"],
    correta: "Falso",
    explicacao: "Falso! 420 menos 180 é 240, e tirando mais 5 dá 235."
  },
  {
    tipo: "Múltipla Escolha",
    pergunta: "Sprint Final: 540 - 275 + 35 = ?",
    opcoes: ["300", "290", "310", "280"],
    correta: "300",
    explicacao: "540 - 275 = 265. Somando os 35 finais, chegamos a 300!"
  }
];

// Configurações gerais da corrida
const TOTAL_RODADAS = desafiosCorrida.length;
const TEMPO_TOTAL_SEGUNDOS = 180; // 3 minutos para completar a corrida
const PONTOS_POR_ACERTO = 10;

// Estado atual da partida
let rodadaAtual = 0;
let pontos = 0;
let acertos = 0;
let velocidade = 60; // em km/h
let segundosRestantes = TEMPO_TOTAL_SEGUNDOS;
let intervaloRelogio = null;
let tempoInicioMs = 0;
let respondidoNaRodada = false;

// Referências dos elementos da tela
const telaInicio = document.getElementById("tela-inicio");
const telaJogo = document.getElementById("tela-jogo");
const telaFim = document.getElementById("tela-fim");

const textoRodada = document.getElementById("texto-rodada");
const textoVelocidade = document.getElementById("texto-velocidade");
const textoTempo = document.getElementById("texto-tempo");
const textoPontos = document.getElementById("texto-pontos");

const carroJogador = document.getElementById("carro-jogador");
const linhaChegada = document.getElementById("linha-chegada");
const barraProgresso = document.getElementById("barra-progresso");

const etiquetaTipo = document.getElementById("etiqueta-tipo");
const enunciadoConta = document.getElementById("enunciado-conta");
const gradeOpcoes = document.getElementById("grade-opcoes");
const caixaFeedback = document.getElementById("caixa-feedback");
const textoFeedback = document.getElementById("texto-feedback");

const btnIniciar = document.getElementById("btn-iniciar");
const btnProximo = document.getElementById("btn-proximo");
const btnReiniciar = document.getElementById("btn-reiniciar");
const btnTema = document.getElementById("btn-tema");

// Formata segundos para o formato MM:SS
function formatarTempo(totalSegundos) {
  const minutos = Math.floor(totalSegundos / 60);
  const segundos = totalSegundos % 60;
  const minTexto = String(minutos).padStart(2, "0");
  const segTexto = String(segundos).padStart(2, "0");
  return `${minTexto}:${segTexto}`;
}

// Atualiza o visual do carro, pista e placar
function atualizarPainelEPista() {
  const numeroExibido = Math.min(rodadaAtual + 1, TOTAL_RODADAS);
  textoRodada.textContent = `${numeroExibido} / ${TOTAL_RODADAS}`;
  textoVelocidade.textContent = `${velocidade} km/h`;
  textoTempo.textContent = formatarTempo(segundosRestantes);
  textoPontos.textContent = pontos;

  // Calcula avanço na pista (de 0% a 100%)
  const progresso = (rodadaAtual / TOTAL_RODADAS) * 100;
  barraProgresso.style.width = `${progresso}%`;

  // Move o carro da esquerda (8%) até perto da linha de chegada (76%)
  const posicaoCarro = 8 + (rodadaAtual / TOTAL_RODADAS) * 68;
  carroJogador.style.left = `${posicaoCarro}%`;

  // Destaca a linha de chegada nas últimas rodadas
  if (rodadaAtual >= TOTAL_RODADAS - 2) {
    linhaChegada.classList.add("visivel");
  } else {
    linhaChegada.classList.remove("visivel");
  }

  // Ajusta velocidade da animação das faixas da pista
  const duracaoPista = Math.max(0.2, 1.3 - velocidade / 140);
  document.documentElement.style.setProperty("--velocidade-animacao", `${duracaoPista}s`);
}

// Inicia ou reinicia a corrida
function iniciarCorrida() {
  rodadaAtual = 0;
  pontos = 0;
  acertos = 0;
  velocidade = 60;
  segundosRestantes = TEMPO_TOTAL_SEGUNDOS;
  tempoInicioMs = Date.now();

  telaInicio.classList.add("oculto");
  telaFim.classList.add("oculto");
  telaJogo.classList.remove("oculto");

  atualizarPainelEPista();
  carregarRodada();
  iniciarRelogio();
  avisarAlturaPortal();
}

// Controla a contagem regressiva do relógio
function iniciarRelogio() {
  clearInterval(intervaloRelogio);
  intervaloRelogio = setInterval(() => {
    segundosRestantes -= 1;
    if (segundosRestantes <= 0) {
      segundosRestantes = 0;
      textoTempo.textContent = "00:00";
      finalizarJogo(false);
      return;
    }
    textoTempo.textContent = formatarTempo(segundosRestantes);
  }, 1000);
}

// Monta a pergunta e os botões da rodada atual
function carregarRodada() {
  respondidoNaRodada = false;
  caixaFeedback.classList.add("oculto");
  gradeOpcoes.innerHTML = "";

  const desafio = desafiosCorrida[rodadaAtual];
  etiquetaTipo.textContent = desafio.tipo;
  enunciadoConta.textContent = desafio.pergunta;

  desafio.opcoes.forEach((opcao) => {
    const botao = document.createElement("button");
    botao.type = "button";
    botao.className = "btn-opcao";
    botao.textContent = opcao;
    botao.addEventListener("click", () => verificarResposta(opcao, botao));
    gradeOpcoes.appendChild(botao);
  });

  atualizarPainelEPista();
  avisarAlturaPortal();
}

// Verifica se o jogador acertou ou errou a conta
function verificarResposta(escolha, botaoClicado) {
  if (respondidoNaRodada) return;
  respondidoNaRodada = true;

  const desafio = desafiosCorrida[rodadaAtual];
  const todosBotoes = gradeOpcoes.querySelectorAll(".btn-opcao");

  todosBotoes.forEach((btn) => {
    btn.disabled = true;
    if (btn.textContent === desafio.correta) {
      btn.classList.add("correta");
    }
  });

  if (escolha === desafio.correta) {
    acertos += 1;
    pontos += PONTOS_POR_ACERTO;
    velocidade = Math.min(180, velocidade + 15);
    textoFeedback.innerHTML = `<strong>Turbo ativado! (+15 km/h)</strong> ${desafio.explicacao}`;
  } else {
    botaoClicado.classList.add("errada");
    velocidade = Math.max(30, velocidade - 15);
    // Perde 5 segundos extras de tempo pelo freio na pista
    segundosRestantes = Math.max(1, segundosRestantes - 5);
    textoFeedback.innerHTML = `<strong>Freio na pista! (-15 km/h e -5s)</strong> ${desafio.explicacao}`;
  }

  // Avança a posição visual para mostrar progresso na rodada
  const avancoParcial = ((rodadaAtual + 0.5) / TOTAL_RODADAS) * 100;
  barraProgresso.style.width = `${avancoParcial}%`;
  textoVelocidade.textContent = `${velocidade} km/h`;
  textoPontos.textContent = pontos;
  textoTempo.textContent = formatarTempo(segundosRestantes);

  btnProximo.textContent =
    rodadaAtual === TOTAL_RODADAS - 1 ? "Cruzar Linha de Chegada" : "Próxima Rodada";

  caixaFeedback.classList.remove("oculto");
  avisarAlturaPortal();
}

// Vai para a próxima pergunta ou encerra a corrida
function avancarRodada() {
  rodadaAtual += 1;
  if (rodadaAtual >= TOTAL_RODADAS) {
    finalizarJogo(true);
  } else {
    carregarRodada();
  }
}

// Encerra a partida (vitória ao cruzar a linha ou derrota por tempo esgotado)
function finalizarJogo(venceu) {
  clearInterval(intervaloRelogio);

  telaJogo.classList.add("oculto");
  telaFim.classList.remove("oculto");

  const tituloFim = document.getElementById("titulo-fim");
  const mensagemFim = document.getElementById("mensagem-fim");
  const fimPontos = document.getElementById("fim-pontos");
  const fimAcertos = document.getElementById("fim-acertos");
  const fimTempo = document.getElementById("fim-tempo");

  const tempoGastoSegundos = TEMPO_TOTAL_SEGUNDOS - segundosRestantes;
  const tempoEmMs = Math.max(1000, Date.now() - tempoInicioMs);
  const maximoPontos = TOTAL_RODADAS * PONTOS_POR_ACERTO;

  if (venceu) {
    barraProgresso.style.width = "100%";
    carroJogador.style.left = "78%";
    tituloFim.textContent = "Você cruzou a linha de chegada!";
    mensagemFim.textContent = `Parabéns! Você completou as ${TOTAL_RODADAS} rodadas na estrada noturna a ${velocidade} km/h.`;
  } else {
    tituloFim.textContent = "O tempo acabou!";
    mensagemFim.textContent = "O relógio zerou antes da linha de chegada. Tente responder mais rápido na próxima!";
  }

  fimPontos.textContent = `${pontos} / ${maximoPontos}`;
  fimAcertos.textContent = `${acertos} de ${TOTAL_RODADAS}`;
  fimTempo.textContent = formatarTempo(tempoGastoSegundos);

  // Envia resultado final para o portal
  window.parent.postMessage(
    {
      type: "vrgame:finish",
      score: pontos,
      maxScore: maximoPontos,
      timeMs: tempoEmMs,
      detail: { jogo: "velocidade-exata" }
    },
    "*"
  );

  avisarAlturaPortal();
}

// Alterna entre tema claro e escuro
function aplicarTema(tema) {
  if (tema === "light" || tema === "claro") {
    document.body.classList.add("tema-claro");
  } else {
    document.body.classList.remove("tema-claro");
  }
}

btnTema.addEventListener("click", () => {
  document.body.classList.toggle("tema-claro");
  avisarAlturaPortal();
});

btnIniciar.addEventListener("click", iniciarCorrida);
btnProximo.addEventListener("click", avancarRodada);
btnReiniciar.addEventListener("click", iniciarCorrida);

// Comunicação obrigatória com o portal
function avisarAlturaPortal() {
  const altura = document.documentElement.scrollHeight;
  window.parent.postMessage({ type: "vrgame:resize", height: altura }, "*");
}

window.addEventListener("message", (evento) => {
  const dados = evento.data;
  if (!dados || typeof dados !== "object") return;

  if (dados.type === "vrgame:theme" && dados.theme) {
    aplicarTema(dados.theme);
  }

  if (dados.type === "vrgame:fullscreen") {
    avisarAlturaPortal();
  }
});

window.addEventListener("resize", avisarAlturaPortal);

window.addEventListener("load", () => {
  window.parent.postMessage({ type: "vrgame:ready" }, "*");
  avisarAlturaPortal();
});