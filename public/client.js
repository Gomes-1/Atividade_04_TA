const socket = io();

let nome = "";
let tempoRestante = 10;
let timer;
let intervalAnim;

// Entrar no jogo
document.getElementById("entrar").addEventListener("click", () => {
  nome = document.getElementById("nome").value.trim();
  if (nome) {
    socket.emit("entrar", nome);
    document.getElementById("login").style.display = "none";
    document.getElementById("game").style.display = "block";
  }
});

// Receber escudo + alternativas
socket.on("escudo", (data) => {
  const escudoImg = document.getElementById("escudo");
  escudoImg.style.opacity = 0;
  setTimeout(() => { escudoImg.src = data.url; escudoImg.style.opacity = 1; }, 300);

  const alternativasDiv = document.getElementById("alternativas");
  alternativasDiv.innerHTML = "";

  data.opcoes.forEach(opcao => {
    const btn = document.createElement("button");
    btn.textContent = opcao;
    btn.onclick = () => responder(opcao, data.nome);
    alternativasDiv.appendChild(btn);
  });

  startTimer(data.nome);
});

// Start timer com animação
function startTimer(correta) {
  clearInterval(timer);
  clearInterval(intervalAnim);
  tempoRestante = 10;
  const timerCircle = document.getElementById("timer-circle");
  timerCircle.style.strokeDashoffset = 0;
  document.getElementById("timer-text").textContent = tempoRestante;

  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  timerCircle.style.strokeDasharray = circumference;

  timer = setInterval(() => {
    tempoRestante--;
    document.getElementById("timer-text").textContent = tempoRestante;
    const offset = circumference - (tempoRestante / 10) * circumference;
    timerCircle.style.strokeDashoffset = offset;

    if (tempoRestante <= 0) {
      clearInterval(timer);
      mostrarRespostaTimeout(correta);
    }
  }, 1000);
}

// Responder
function responder(resposta, correta) {
  clearInterval(timer);
  socket.emit("responder", { nome, resposta, correta });
}

// Feedback da resposta
socket.on("feedback", ({ correta, respostaJogador }) => {
  const botoes = document.querySelectorAll("#alternativas button");
  botoes.forEach(btn => {
    btn.disabled = true;
    if (btn.textContent === correta) {
      btn.classList.add("acerto");
    } else if (btn.textContent === respostaJogador) {
      btn.classList.add("erro");
    }
  });
  setTimeout(() => {
    socket.emit("proxima");
  }, 2000);
});

// Quando o tempo acaba sem resposta
function mostrarRespostaTimeout(correta) {
  const botoes = document.querySelectorAll("#alternativas button");
  botoes.forEach(btn => {
    btn.disabled = true;
    if (btn.textContent === correta) btn.classList.add("acerto");
  });
  setTimeout(() => {
    socket.emit("proxima");
  }, 2000);
}

// Ranking
socket.on("ranking", (ranking) => {
  const lista = document.getElementById("lista-ranking");
  lista.innerHTML = "";
  ranking.forEach(j => {
    const li = document.createElement("li");
    li.textContent = `${j.nome}: ${j.pontos} pontos`;
    lista.appendChild(li);
  });
});
