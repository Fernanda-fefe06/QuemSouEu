
const DATA = [
  { word: "Embarazada", correct: "Grávida", trap: "Envergonhada", extra: "Apressada", explanation: "“Embarazada” em espanhol significa GRÁVIDA. Para “envergonhada” use “avergonzada”." },
  { word: "Exquisito",  correct: "Delicioso / refinado", trap: "Esquisito (estranho)", extra: "Exigente", explanation: "“Exquisito” descreve algo DELICIOSO ou REFINADO, não estranho." },
  { word: "Largo",      correct: "Longo / comprido", trap: "Largo (amplo)", extra: "Pesado", explanation: "“Largo” quer dizer COMPRIDO. “Largo (amplo)” em espanhol é “ancho”." },
  { word: "Polvo",      correct: "Poeira / pó", trap: "Polvo (animal)", extra: "Polvilho", explanation: "“Polvo” é PÓ. O molusco polvo, em espanhol, é “pulpo”." },
  { word: "Vaso",       correct: "Copo", trap: "Vaso (de flores)", extra: "Garrafa", explanation: "“Vaso” é COPO. Para vaso de flores use “florero” ou “maceta”." },
  { word: "Oficina",    correct: "Escritório", trap: "Oficina mecânica", extra: "Loja", explanation: "“Oficina” é ESCRITÓRIO. Oficina mecânica é “taller”." },
  { word: "Apellido",   correct: "Sobrenome", trap: "Apelido", extra: "Endereço", explanation: "“Apellido” é SOBRENOME. Apelido (alcunha) é “apodo”." },
  { word: "Berro",      correct: "Agrião", trap: "Berro (grito)", extra: "Cebolinha", explanation: "“Berro” é o AGRIÃO. Grito alto em espanhol é “grito” ou “alarido”." },
  { word: "Borracha",   correct: "Bêbada", trap: "Borracha (apagador)", extra: "Tatuagem", explanation: "“Borracha” descreve uma mulher BÊBADA. Borracha de apagar é “goma”." },
  { word: "Cachorro",   correct: "Filhote (de qualquer animal)", trap: "Cachorro (cão)", extra: "Gatinho", explanation: "“Cachorro” é FILHOTE em geral. Cão adulto é “perro”." },
  { word: "Cena",       correct: "Jantar", trap: "Cena (de filme)", extra: "Sobremesa", explanation: "“Cena” é a refeição do JANTAR. Cena de filme é “escena”." },
  { word: "Crianza",    correct: "Criação / educação", trap: "Criança", extra: "Brincadeira", explanation: "“Crianza” é a CRIAÇÃO de filhos. Criança em espanhol é “niño/niña”." },
  { word: "Escoba",     correct: "Vassoura", trap: "Escova", extra: "Pá", explanation: "“Escoba” é VASSOURA. Escova é “cepillo”." },
  { word: "Fechar",     correct: "Datar (pôr data)", trap: "Fechar (uma porta)", extra: "Carimbar", explanation: "“Fechar” em espanhol é DATAR. Fechar uma porta é “cerrar”." },
  { word: "Goma",       correct: "Borracha / cola", trap: "Goma (de cabelo)", extra: "Doce", explanation: "“Goma” é BORRACHA de apagar (ou cola). Goma para cabelo é “gomina”." },
  { word: "Latido",     correct: "Latido / batida do coração", trap: "Latido só de cão", extra: "Suspiro", explanation: "“Latido” serve para latido de cão e também BATIDA do coração." },
  { word: "Pasta",      correct: "Massa / pasta", trap: "Pasta (de papel)", extra: "Salada", explanation: "“Pasta” pode ser MASSA (espaguete). Pasta de papéis é “carpeta”." },
  { word: "Pelado",     correct: "Careca", trap: "Pelado (nu)", extra: "Magro", explanation: "“Pelado” é CARECA. Estar nu é “desnudo”." },
  { word: "Rato",       correct: "Momento / instante", trap: "Rato (animal)", extra: "Hora cheia", explanation: "“Rato” é um MOMENTO curto. O animal rato é “ratón”." },
  { word: "Salada",     correct: "Salgada", trap: "Salada (verduras)", extra: "Doce", explanation: "“Salada” significa SALGADA. Salada de verduras é “ensalada”." },
];

/* -------------------------------------------------------------
   2) UTILITÁRIOS
   ------------------------------------------------------------- */

/** Embaralha um array (Fisher-Yates). */
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Toca um som curto usando WebAudio (sem arquivos externos). */
const AudioCtx = window.AudioContext || window.webkitAudioContext;
let audioCtx = null;
function sound(type) {
  try {
    if (!audioCtx) audioCtx = new AudioCtx();
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.connect(g); g.connect(audioCtx.destination);
    const now = audioCtx.currentTime;
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.18, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);

    if (type === "click")  { o.type = "triangle"; o.frequency.setValueAtTime(420, now); }
    if (type === "good")   { o.type = "sine"; o.frequency.setValueAtTime(660, now); o.frequency.exponentialRampToValueAtTime(990, now + 0.18); }
    if (type === "bad")    { o.type = "sawtooth"; o.frequency.setValueAtTime(220, now); o.frequency.exponentialRampToValueAtTime(110, now + 0.25); }
    if (type === "finish") { o.type = "square"; o.frequency.setValueAtTime(523, now); o.frequency.exponentialRampToValueAtTime(1046, now + 0.4); }
    o.start(now); o.stop(now + 0.4);
  } catch (e) { /* ignore */ }
}

/** Storage: ranking salvo no LocalStorage. */
const RANK_KEY = "qse_ranking_v1";
async function loadRanking() {
 const q = query(
  collection(window.db, "ranking"),
  orderBy("score", "desc"),
  orderBy("time", "asc"),
  limit(3)
);

  const snapshot = await getDocs(q);

  const ranking = [];

  snapshot.forEach((doc) => {
    ranking.push(doc.data());
  });

  return ranking;
}
async function saveScore(player) {
  await addDoc(
    collection(window.db, "ranking"),
    player
  );
}

/* -------------------------------------------------------------
   3) ESTADO GLOBAL DO JOGO
   ------------------------------------------------------------- */
const state = {
  player: "Jogador",
  questions: [],      // perguntas embaralhadas
  index: 0,           // pergunta atual
  score: 0,           // pontuação
  hits: 0,            // acertos
  misses: 0,          // erros
  lives: 3,
  combo: 0,
  xp: 0,              // XP acumulado (0 a 200)
  timeLeft: 15,       // timer atual
  timerId: null,      // id do setInterval
  startedAt: 0,       // timestamp início
  totalTime: 0,       // segundos totais (desempate)
  answers: [],        // histórico para revisão
  TIME_PER_Q: 15,
  TOTAL_Q: DATA.length,
};

/* -------------------------------------------------------------
   4) NAVEGAÇÃO ENTRE TELAS
   ------------------------------------------------------------- */
const screens = {
  home: document.getElementById("screen-home"),
  loading: document.getElementById("screen-loading"),
  game: document.getElementById("screen-game"),
  end: document.getElementById("screen-end"),
};

/** Mostra uma tela e esconde as outras com animação. */
function showScreen(name) {
  Object.values(screens).forEach((s) => s.classList.remove("screen-active"));
  screens[name].classList.add("screen-active");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* -------------------------------------------------------------
   5) FLUXO DO JOGO
   ------------------------------------------------------------- */

/** Inicia: prepara estado, mostra loading, depois jogo. */
function startGame() {

  clearInterval(state.timerId);
  const nameInput = document.getElementById("player-name");
const playerName = nameInput.value.trim();

if (playerName.length < 2) {
  alert("Digite um nome com pelo menos 2 caracteres.");
  nameInput.focus();
  return;
}

state.player = playerName.slice(0, 18);


  // Reset
  state.questions = shuffle(DATA).slice(0, state.TOTAL_Q);
  state.index = 0;
  state.score = 0;
  state.hits = 0;
  state.misses = 0;
  state.lives = 3;
updateLives();
  state.xp = 0;
  state.answers = [];
  state.startedAt = Date.now();

  document.getElementById("q-total").textContent = state.TOTAL_Q;
  sound("click");

  showScreen("loading");
  setTimeout(() => {
    showScreen("game");
    renderQuestion();
  }, 1200);
}

/** Renderiza a pergunta atual e suas opções. */
function renderQuestion() {
  const q = state.questions[state.index];

  // HUD
  document.getElementById("q-current").textContent = state.index + 1;
  document.getElementById("score").textContent = state.score;
document.getElementById("progress-bar").style.width =
`${((state.index + 1) / state.TOTAL_Q) * 100}%`;

  // Palavra
  document.getElementById("word").textContent = q.word;

  // Esconde explicação
  const exp = document.getElementById("explanation");
  exp.hidden = true;

  // Monta opções embaralhadas (3 opções: correct, trap, extra)
  const opts = shuffle([q.correct, q.trap, q.extra]);
  const optionsEl = document.getElementById("options");
  optionsEl.innerHTML = "";
  opts.forEach((label) => {
    const btn = document.createElement("button");
    btn.className = "option";
    btn.innerHTML = `<span>${label}</span>`;
    btn.addEventListener("click", () => handleAnswer(btn, label, q));
    optionsEl.appendChild(btn);
  });

  // Reset timer
  startTimer();
}

/** Inicia o cronômetro regressivo de 15s. */
function startTimer() {
  clearInterval(state.timerId);
  state.timeLeft = state.TIME_PER_Q;
  const el = document.getElementById("timer");
  const wrap = el.parentElement;
  el.textContent = state.timeLeft;
  wrap.classList.remove("warn");

  state.timerId = setInterval(() => {
    state.timeLeft--;
    el.textContent = state.timeLeft;
    if (state.timeLeft <= 5) wrap.classList.add("warn");
    if (state.timeLeft <= 0) {
      clearInterval(state.timerId);
      handleAnswer(null, null, state.questions[state.index]); // tempo esgotado
    }
  }, 1000);
}

/** Trata a resposta do jogador. */
function handleAnswer(btn, label, q) {

  if (
    document.getElementById("explanation").hidden === false
  ) {
    return;
  }

  clearInterval(state.timerId);

  const optionsEl = document.getElementById("options");
  const buttons = optionsEl.querySelectorAll(".option");
  const isCorrect = label === q.correct;

  // Marca visualmente todas as opções
  buttons.forEach((b) => {
    b.disabled = true;
    const text = b.textContent.trim();
    if (text === q.correct) b.classList.add("correct");
    else if (b === btn && !isCorrect) b.classList.add("wrong");
  });

  // Pontuação + XP
if (isCorrect) {

  state.combo++;

  updateCombo();


  
  let pontos = 10;

  if (state.combo >= 3) {
    pontos = 15;
  }

  if (state.combo >= 5) {
    pontos = 20;
  }

  state.score += pontos;

  state.hits++;

  state.xp = Math.min(200, state.xp + 10);

  sound("good");

  floatXp(`+${pontos}`, "good");

}
else {

  state.score = Math.max(0, state.score - 10);

  state.misses++;

  state.combo = 0;
  updateCombo();

  state.lives--;

  updateLives();

  state.xp = Math.max(0, state.xp - 10);

  sound("bad");

  floatXp("-10 XP", "bad");

  if (state.lives <= 0) {
    finishGame();
    return;
  }
}
  document.getElementById("score").textContent = state.score;
  updateXp();

  // Salva para a revisão final
  state.answers.push({
    word: q.word,
    correct: q.correct,
    chosen: label ?? "(tempo esgotado)",
    ok: isCorrect,
    explanation: q.explanation,
  });

  // Mostra explicação
  const exp = document.getElementById("explanation");
  exp.hidden = false;
  const icon = document.getElementById("result-icon");
  icon.textContent = isCorrect ? "✓" : "✕";
  icon.className = "result-icon" + (isCorrect ? "" : " bad");
  document.getElementById("result-text").textContent =
    isCorrect ? "Correto!" : (label ? "Quase!" : "Tempo esgotado");
  document.getElementById("explanation-text").textContent = q.explanation;
}

/** Atualiza barra de XP visual. */
function updateLives() {
  document.getElementById("lives").textContent =
    "❤️".repeat(state.lives);
}
function updateCombo() {
  document.getElementById("combo").textContent =
    `${state.combo}🔥`;
}
function updateXp() {
  document.getElementById("xp-bar").style.width = `${(state.xp / 200) * 100}%`;
  document.getElementById("xp-label").textContent = `${state.xp} XP`;
}

function showStreak() {
  const el = document.getElementById("streak");

  el.classList.add("show");

  setTimeout(() => {
    el.classList.remove("show");
  }, 1200);
}

/** Anima o flutuante de XP (+10 / -10). */
function floatXp(text, kind) {
  const el = document.getElementById("xp-float");
  el.textContent = text;
  el.className = `xp-float show ${kind}`;
  setTimeout(() => { el.className = "xp-float"; }, 1000);
}

/** Avança para a próxima pergunta ou finaliza. */
function nextQuestion() {
  sound("click");
  state.index++;
  if (state.index >= state.TOTAL_Q) {
    finishGame();
  } else {
    renderQuestion();
  }
}

/** Encerra a partida, calcula tempo, salva ranking, mostra resultado. */
async function finishGame() {

  state.totalTime = Math.round((Date.now() - state.startedAt) / 1000);
  sound("finish");

  // Atualiza progresso para 100%
  document.getElementById("progress-bar").style.width = "100%";

  // Stats
  document.getElementById("stat-score").textContent = state.score;
  document.getElementById("stat-hits").textContent = state.hits;
  document.getElementById("stat-miss").textContent = state.misses;
  document.getElementById("stat-time").textContent = `${state.totalTime}s`;

  // Medalha + título
  const { medal, title, sub } = computeMedal(state.score);
  document.getElementById("medal").textContent = medal;
  document.getElementById("end-title").textContent = title;
  document.getElementById("end-sub").textContent = sub;

  await saveScore({
    name: state.player,
    score: state.score,
    time: state.totalTime,
    date: new Date().toISOString(),
  });

  const ranking = await loadRanking();

  renderRanking(ranking, "ranking-list");

  const top = ranking[0];
  document.getElementById("record-holder").textContent =
    top ? `${top.name} — ${top.score} pts (${top.time}s)` : "—";

  const list = document.getElementById("review-list");
  list.innerHTML = state.answers.map(a => `
    <li>
      <strong>${a.word}</strong> → ${a.correct}.
      <em style="color:${a.ok ? '#4ade80' : '#f87171'}">
        ${a.ok ? 'Você acertou' : `Você respondeu: ${a.chosen}`}
      </em>
      <div style="opacity:.75;margin-top:4px">${a.explanation}</div>
    </li>
  `).join("");

  showScreen("end");

  if (state.score >= 120) {
    launchConfetti();
  }
}

/** Retorna medalha e mensagem conforme pontuação. */
function computeMedal(score) {
  if (score >= 170) return { medal: "🥇", title: "Mestre dos Falsos Amigos!", sub: "Desempenho impecável." };
  if (score >= 120) return { medal: "🥈", title: "Excelente!", sub: "Você domina o tema." };
  if (score >= 70)  return { medal: "🥉", title: "Muito bem!", sub: "Continue praticando." };
  if (score >= 30)  return { medal: "🎖️", title: "Bom começo!", sub: "Revise as palavras abaixo." };
  return { medal: "📘", title: "Hora de estudar!", sub: "Olhe a revisão e tente de novo." };
}

/* -------------------------------------------------------------
   6) RANKING (Top 3 com desempate por tempo)
   ------------------------------------------------------------- */

/** Renderiza o ranking no elemento <ol> indicado. */
function renderRanking(list, targetId) {
  const ol = document.getElementById(targetId);
  if (!list.length) { ol.innerHTML = `<li>Sem registros ainda.</li>`; return; }
  const medals = ["🥇", "🥈", "🥉"];
  ol.innerHTML = list.map((r, i) => `
    <li>
      <span class="rk-pos">${medals[i] || (i+1)+"º"}</span>
      <span class="rk-name">${escapeHtml(r.name)}</span>
      <span class="rk-score">${r.score} pts</span>
      <span class="rk-time">${r.time}s</span>
    </li>`).join("");
}

/** Evita injeção de HTML nos nomes do ranking. */
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c =>
    ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]));
}

/* -------------------------------------------------------------
   7) CONFETES (Canvas)
   ------------------------------------------------------------- */
function launchConfetti() {
  const canvas = document.getElementById("confetti");
  const ctx = canvas.getContext("2d");
  const resize = () => { canvas.width = innerWidth; canvas.height = innerHeight; };
  resize(); addEventListener("resize", resize);

  const colors = ["#ff5d8f", "#ffa15c", "#6ee7ff", "#a78bfa", "#4ade80"];
  const pieces = Array.from({ length: 160 }, () => ({
    x: Math.random() * canvas.width,
    y: -20 - Math.random() * canvas.height,
    r: 4 + Math.random() * 6,
    c: colors[(Math.random() * colors.length) | 0],
    vy: 2 + Math.random() * 3,
    vx: -1 + Math.random() * 2,
    rot: Math.random() * Math.PI,
    vr: -0.1 + Math.random() * 0.2,
  }));

  let frames = 0;
  function tick() {
    frames++;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pieces.forEach(p => {
      p.x += p.vx; p.y += p.vy; p.rot += p.vr;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.fillStyle = p.c; ctx.fillRect(-p.r, -p.r/2, p.r*2, p.r);
      ctx.restore();
      if (p.y > canvas.height + 20) { p.y = -20; p.x = Math.random() * canvas.width; }
    });
    if (frames < 360) requestAnimationFrame(tick);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  tick();
}

/* -------------------------------------------------------------
   8) BINDINGS — eventos da interface
   ------------------------------------------------------------- */
function unlockAudio() {
  try {
    if (!audioCtx) {
      audioCtx = new AudioCtx();
    }

    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
  } catch (e) {
    console.log(e);
  }
}

document.getElementById("btn-start").addEventListener("click", () => {
  unlockAudio();
  startGame();
});
document.getElementById("btn-next").addEventListener("click", nextQuestion);
document.getElementById("btn-play-again").addEventListener("click", () => {
  unlockAudio();
  startGame();
});
state.combo = 0;
updateCombo();
document.getElementById("btn-home").addEventListener("click", () => { sound("click"); showScreen("home"); });

document.getElementById("btn-show-ranking").addEventListener("click", async () => {
  try {
    sound("click");

    console.log("Abrindo ranking...");

    const ranking = await loadRanking();

    console.log("Ranking:", ranking);

    renderRanking(ranking, "modal-ranking-list");

    document.getElementById("modal-ranking").hidden = false;

  } catch (erro) {
    console.error("Erro ao carregar ranking:", erro);
    alert("Erro ao carregar ranking. Veja o console (F12).");
  }
});
document.querySelectorAll("[data-close]").forEach(el =>
  el.addEventListener("click", () => { document.getElementById("modal-ranking").hidden = true; })
);

// Inicializa XP visual
updateXp();

document.getElementById("player-name").addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    document.getElementById("btn-start").click();
  }
});

// Garantir que o modal comece fechado
document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("modal-ranking").hidden = true;
    showScreen("home");
});