const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const fs = require("fs");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const escudos = JSON.parse(fs.readFileSync("data/escudos.json"));
const nomesFalsos = JSON.parse(fs.readFileSync("data/nomes_falsos.json"));

app.use(express.static("public"));

let jogadores = {}; // { nome: pontos }
let currentEscudo = null;

function enviarRanking() {
  const ranking = Object.keys(jogadores).map(nome => ({
    nome,
    pontos: jogadores[nome]
  })).sort((a, b) => b.pontos - a.pontos);

  io.emit("ranking", ranking);
}

function enviarEscudo() {
  currentEscudo = escudos[Math.floor(Math.random() * escudos.length)];

  let opcoes = [currentEscudo.nome];
  while (opcoes.length < 4) {
    const falso = nomesFalsos[Math.floor(Math.random() * nomesFalsos.length)];
    if (!opcoes.includes(falso)) opcoes.push(falso);
  }
  opcoes = opcoes.sort(() => Math.random() - 0.5);

  io.emit("escudo", { url: currentEscudo.url, nome: currentEscudo.nome, opcoes });
}


io.on("connection", (socket) => {
  console.log("Novo cliente conectado!");

  socket.on("entrar", (nome) => {
    jogadores[nome] = 0;
    enviarRanking();
    if (!currentEscudo) enviarEscudo();
  });

  socket.on("responder", ({ nome, resposta, correta }) => {
    let pontos = 0;
    if (resposta.toLowerCase() === correta.toLowerCase()) {
      pontos = 10;
    }
    jogadores[nome] += pontos;
    enviarRanking();

    io.emit("feedback", { correta, respostaJogador: resposta });
  });

  socket.on("proxima", () => {
    enviarEscudo();
  });
});

server.listen(3000, () => {
  console.log("Servidor rodando em http://localhost:3000");
});
