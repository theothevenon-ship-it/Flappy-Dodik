"use strict";

const MONTHLY_SALARY = 1400;
const LEVELS = {
  easy: { label: "Facile", speed: .85, gap: 27, moving: 13 },
  normal: { label: "Normal", speed: 1, gap: 0, moving: 9 },
  hard: { label: "Difficile", speed: 1.17, gap: -23, moving: 6 }
};
const POLICE_QUESTIONS = [
  ["Le chien des stups a trouvé de la beuh. Au menu, le chef l’a rebaptisée « persil premium, 38 € ». On écrit quoi dans le PV ?", ["Persil premium", "Frites en garde à vue", "Menu sans permis"], 0],
  ["Bab dit « viens fumer un stuv ». Le commissaire note : « nouvelle finition de Peugeot ». Tu corriges comment ?", ["C’est la 206 toutes options", "C’est le permis du poisson", "Un stuv, c’est un joint"], 2],
  ["On a retrouvé un deuxième joint dans la 206. Le mécano précise « entre le bloc moteur et la culasse ». Tu le ranges où ?", ["Dans le brownie du commissaire", "Dans le moteur", "Au bout des dix lignes à carpe"], 1]
];
const MUSIC_CUES = ["police", "fishing", "order", "turbo", "god", "fish", "interrupt"];
const SIDE_GAMES = {
  fishing: { title: "Pêche avec Thev", instruction: "10 lignes à carpe. Une touche. Ferre quand le bouchon entre dans la zone verte.", prize: 700 },
  order: { title: "Le dernier bon", instruction: "Mémorise la commande, puis retape les trois plats dans l’ordre.", prize: 600 }
};
const MENU_ITEMS = ["Frites", "Soupe", "Tarte", "Café"];
const GOD_SECONDS = 6;
const TURBO_SECONDS = 8;
const TURBO_SPEED = 1.52;
const TURBO_IMPULSE = -218;
const TURBO_GRAVITY = 810;
const POSSESSIONS = [
  [1400, "40 tabourets sans assise"],
  [4200, "1 rond-point démontable"],
  [7000, "3 distributeurs de glaçons tièdes"],
  [11200, "1 pédalo blindé"],
  [16800, "1 friteuse à frite unique"],
  [22400, "1 ascenseur pour carpes"],
  [29400, "1 château gonflable en béton"],
  [39200, "1 sous-marin à pédales"],
  [50400, "1 péage privé pour trottinettes"],
  [70000, "1 péniche avec piscine à sec"],
  [98000, "1 moulin à vent électrique"]
];
const PRECISION_BONUS = 100;
const STAMPS = {
  six: ["Six mois sans réponse", "Éviter six offres dans la même partie."],
  fish: ["Sauvé par la poiscaille", "Laisser le poisson gober un contrat."],
  audit: ["Contrôle classé sans suite", "Franchir les trois offres du contrôle du chef."],
  close: ["À une nageoire près", "Toucher une prime de justesse."]
};
const GRAVITY = 960;
const IMPULSE = -315;
const STEP = 1 / 120;
const PHASE_MONTHS = [0, 3, 7, 12];
const PHASE_NAMES = ["Restaurant fermé", "Liquidation en cours", "Dossier toujours en cours", "Matériel en vente"];
const CREDITS = ["Salaire versé", "Nouveau mois validé", "La liquidation continue", "Personne n’a posé de question"];
const UPDATES = [
  "Aucun mail depuis 23 jours", "Le mandataire existe toujours", "Situation inchangée",
  "Dossier toujours en cours", "Le groupe du resto est encore actif", "Le planning est toujours vide"
];
const ALERTS = ["Quelqu’un a consulté ton LinkedIn", "Ton CV a été transmis", "Un restaurateur veut te parler", "Appel manqué — le chef", "Entretien demain 9 h"];
const MESSAGES = [
  ["Carla", "C’est qui cette meuf ?"],
  ["Bab", "passe à la maiz en fumer un stuv"],
  ["Thev", "pêche au lac cet aprem on tente 10 lignes à carpe"],
  ["Thib", "je viens me prendre un pied bouche par un kangourou brassaaannnt"]
];
const STORAGE_KEY = "flappy-dodik-record";
const query = new URLSearchParams(location.search);
const linkedDay = validDay(query.get("defi"));
const freeOffers = makeOfferDrawer(Math.random);
const today = () => new Date().toISOString().slice(0, 10);

function validDay(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value ?? "")) return "";
  const day = new Date(value + "T00:00:00Z");
  return Number.isFinite(day.getTime()) && day.toISOString().slice(0, 10) === value ? value : "";
}

function seededRandom(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

const currency = new Intl.NumberFormat("fr-FR");
const amount = value => currency.format(value) + "\u00a0€";
const duration = value => value + " mois sans travailler";
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const pick = values => values[Math.floor(Math.random() * values.length)];

const byId = id => document.getElementById(id);
const game = byId("game");
const canvas = byId("flight");
const ctx = canvas.getContext("2d");
const pilot = byId("pilot");
const start = byId("start");
const hud = byId("hud");
const topBar = game.querySelector(".top");
const footer = game.querySelector(".bottom");
const again = byId("again");
const sound = byId("sound");
const soundtrack = byId("soundtrack");
soundtrack.volume = .65;
const interrupt = byId("interrupt");
const interruptSurface = byId("interrupt-frame").getContext("2d");
const interruptArt = new Image();
const INTERRUPT_SECONDS = 1.5;
const money = byId("money");
const toast = byId("toast");
const eventSparks = byId("event-sparks");
for (let i = 0; i < 12; i++) {
  const spark = document.createElement("i");
  const angle = (i + .4) * Math.PI / 6;
  spark.style.setProperty("--x", Math.round(Math.cos(angle) * (92 + i % 4 * 13)) + "px");
  spark.style.setProperty("--y", Math.round(Math.sin(angle) * (46 + i % 3 * 13)) + "px");
  spark.style.setProperty("--delay", (i % 4 * 22) + "ms");
  eventSparks.append(spark);
}
const room = game.querySelector(".kitchen");
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const sprite = byId("home").querySelector("img");

let viewWidth, viewHeight, surfaceScale, ceiling, floor;
let layoutDirty = true;
let layoutReady = false;
let surfaceLost = false;
let mode = "home";
let previous = 0;
let accumulator = 0;
let phase = 0;
let elapsed = 0;
let player;
let obstacles = [];
let particles = [];
let score = 0;
let glide = 0;
let drift = 0;
let opening;
let spawnIn = 0;
let flash = 0;
let eventAt = 0;
let nextEventIsMessage = true;
let messageIndex = 0;
let toastUntil = 0;
let nextNoticeAt = 0;
let queuedStory = null;
let crashedAt = 0;
let rareLast = false;
let soundEnabled = false;
let interruptAt = Infinity;
let interruptRemaining = 0;
let interruptFrame = -1;
let audioContext;
let recordKey = STORAGE_KEY;
let best = readRecord();
let challengeDay = "";
let levelId = "normal";
let policeBonus = 0;
let sideBonus = 0;
let sideGame;
const sideDialog = byId("sidegame");
const sidePlay = byId("side-play");
let detained = false;
let policeQuestion;
let policeRound = 0;
let runRanked = false;
const police = byId("police");
const ranking = byId("ranking");
const rankingLevel = byId("ranking-level");
const levelInput = id => game.querySelector(`input[name="level"][value="${id}"]`);
const linkedLevel = query.get("niveau");
if (linkedDay && Object.hasOwn(LEVELS, linkedLevel)) levelInput(linkedLevel).checked = true;
let offerRandom = Math.random;
let drawOffer = freeOffers;
let spawned = 0;
let firstItem = 0;
let shield = false;
let deflection;
let godUntil = 0;
let turboUntil = 0;
const brief = byId("brief");
byId("brief-credit").textContent = "+" + amount(MONTHLY_SALARY);
let briefSeen = false;
let briefDaily = false;
const carArt = new Image();
carArt.src = "assets/peugeot-206.webp";
let pickupRemaining = 0;
const pickup = byId("pickup");
const pickupArt = byId("pickup-art").getContext("2d");
const godStatus = byId("god-status");
const storm = byId("storm");
const photo = byId("message-photo");
let hiredFor;
let precision = 0;
let auditCleared = 0;
const stampBook = byId("stamp-book");
const earnedStamps = new Set(readStamps());

function readStamps() {
  try {
    const saved = JSON.parse(localStorage.getItem("flappy-dodik-stamps"));
    return Array.isArray(saved) ? saved.filter(key => Object.hasOwn(STAMPS, key)) : [];
  } catch { return []; }
}

function unlockStamp(key) {
  if (earnedStamps.has(key)) return;
  earnedStamps.add(key);
  try { localStorage.setItem("flappy-dodik-stamps", JSON.stringify([...earnedStamps])); } catch {}
}

byId("stamps").addEventListener("click", () => {
  byId("stamp-list").replaceChildren(...Object.entries(STAMPS).map(([key, [title, description]]) => {
    const entry = document.createElement("li");
    entry.dataset.earned = earnedStamps.has(key);
    const name = document.createElement("strong");
    name.textContent = title;
    const hint = document.createElement("span");
    hint.textContent = (earnedStamps.has(key) ? "Obtenu · " : "À débloquer · ") + description;
    entry.append(name, hint);
    return entry;
  }));
  stampBook.showModal();
});

function earnings() { return score * MONTHLY_SALARY + precision * PRECISION_BONUS + policeBonus + sideBonus; }

function rankKey(level) { return "flappy-dodik-ranking-" + level; }

function readRanks(level) {
  try {
    const data = JSON.parse(localStorage.getItem(rankKey(level)));
    return Array.isArray(data) ? data.filter(row => row && Number.isSafeInteger(row.amount)
      && row.amount >= 0 && Number.isSafeInteger(row.score) && row.score >= 0) : [];
  } catch { return []; }
}

function saveRank() {
  if (runRanked || challengeDay || !score) return;
  runRanked = true;
  const rows = [...readRanks(levelId), {amount: earnings(), score, detained}];
  rows.sort((a, b) => b.amount - a.amount || b.score - a.score);
  try { localStorage.setItem(rankKey(levelId), JSON.stringify(rows.slice(0, 8))); } catch {}
}

function renderRanking() {
  const rows = readRanks(rankingLevel.value);
  byId("rank-empty").hidden = rows.length > 0;
  byId("rank-list").replaceChildren(...rows.map((entry, index) => {
    const row = document.createElement("li");
    const place = document.createElement("span");
    place.className = "rank-place";
    place.textContent = "#" + (index + 1);
    const summary = document.createElement("span");
    summary.textContent = entry.score + " mois" + (entry.detained ? " · GAV" : "");
    const gain = document.createElement("strong");
    gain.textContent = amount(entry.amount);
    row.append(place, summary, gain);
    return row;
  }));
}

function openRanking(level) {
  rankingLevel.value = level;
  renderRanking();
  ranking.showModal();
}

rankingLevel.addEventListener("change", renderRanking);
byId("leaderboard").addEventListener("click", () => openRanking(game.querySelector("input[name=level]:checked").value));
byId("result-board").addEventListener("click", () => openRanking(levelId));

function readRecord() {
  const clean = number => Number.isSafeInteger(number) && number >= 0 ? number : 0;
  try {
    const record = JSON.parse(localStorage.getItem(recordKey));
    return { amount: clean(record?.amount), months: clean(record?.months), score: clean(record?.score) };
  } catch {
    return { amount: 0, months: 0, score: 0 };
  }
}

function updateRecord() {
  if (score <= best.months && score <= best.score && earnings() <= best.amount) return;
  best = {
    amount: Math.max(best.amount, earnings()),
    months: Math.max(best.months, score),
    score: Math.max(best.score, score)
  };
  try { localStorage.setItem(recordKey, JSON.stringify(best)); } catch {}
}

function tune(notes) {
  if (!soundEnabled || !audioContext || audioContext.state !== "running") return;
  const now = audioContext.currentTime;
  for (const [frequency, delay, length, volume] of notes) {
    const oscillator = audioContext.createOscillator();
    const envelope = audioContext.createGain();
    const time = now + delay;
    oscillator.type = "sine";
    oscillator.frequency.value = frequency;
    envelope.gain.setValueAtTime(.001, time);
    envelope.gain.exponentialRampToValueAtTime(volume, time + .014);
    envelope.gain.exponentialRampToValueAtTime(.001, time + length);
    oscillator.connect(envelope);
    envelope.connect(audioContext.destination);
    oscillator.start(time);
    oscillator.stop(time + length);
  }
}

const cueBuffers = new Map();
let cueSource;
let currentMusic = "";
let musicRevision = 0;

function loadCue(name) {
  if (!cueBuffers.has(name)) {
    const loading = fetch(`assets/cue-${name}.mp3`).then(response => {
      if (!response.ok) throw new Error("Piste indisponible");
      return response.arrayBuffer();
    }).then(data => audioContext.decodeAudioData(data));
    cueBuffers.set(name, loading);
    loading.catch(() => cueBuffers.delete(name));
  }
  return cueBuffers.get(name);
}

function musicForState() {
  if (!soundEnabled || document.hidden) return "";
  if (mode === "police") return "police";
  if (mode === "sidegame") return sideGame.kind;
  if (interruptRemaining > 0) return "interrupt";
  if (mode === "playing") {
    if (elapsed < godUntil) return "god";
    if (elapsed < turboUntil) return "turbo";
    if (pickupRemaining > 0 && pickup.dataset.kind === "fish") return "fish";
  }
  return mode === "home" || mode === "playing" ? "main" : "";
}

function syncSoundtrack() {
  const wanted = musicForState();
  const next = wanted === "main" || audioContext?.state === "running" ? wanted : "";
  if (next !== currentMusic) {
    currentMusic = next;
    const revision = ++musicRevision;
    if (cueSource) {
      cueSource.stop();
      cueSource = null;
    }
    if (next && next !== "main") loadCue(next).then(buffer => {
      if (revision !== musicRevision || audioContext.state !== "running") return;
      const source = audioContext.createBufferSource();
      const gain = audioContext.createGain();
      source.buffer = buffer;
      source.loop = next !== "fish" && next !== "interrupt";
      gain.gain.value = .63;
      source.connect(gain);
      gain.connect(audioContext.destination);
      source.onended = () => {
        source.disconnect();
        gain.disconnect();
        if (cueSource === source) cueSource = null;
      };
      cueSource = source;
      source.start();
    }).catch(() => {});
  }

  if (next !== "main") soundtrack.pause();
  else if (soundtrack.paused) soundtrack.play().catch(() => {});
}

sound.addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  sound.setAttribute("aria-pressed", soundEnabled);
  sound.setAttribute("aria-label", soundEnabled ? "Couper le son" : "Activer le son");
  syncSoundtrack();
  if (!soundEnabled) return;
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  try {
    audioContext ??= new Audio();
    audioContext.resume().then(() => {
      if (!soundEnabled) return;
      MUSIC_CUES.forEach(loadCue);
      syncSoundtrack();
      tune([[520, 0, .13, .08]]);
    }).catch(() => {});
  } catch {}
});

function resize() {
  const { width, height } = game.getBoundingClientRect();
  const top = Math.min(topBar.offsetTop + 136, height * .42);
  const bottom = footer.offsetTop - 8;
  if (width <= 0 || bottom - top < 100) {
    layoutReady = false;
    return;
  }

  const scale = Math.min(width / 400, height / 500);
  const nextCeiling = top / scale;
  const nextFloor = bottom / scale;
  const nextWidth = width / scale;
  const nextHeight = height / scale;
  layoutReady = true;
  if (surfaceScale === scale && viewWidth === nextWidth && viewHeight === nextHeight
      && ceiling === nextCeiling && floor === nextFloor) return;

  if (player && mode !== "home") {
    const reflow = y => nextCeiling + (y - ceiling) / (floor - ceiling) * (nextFloor - nextCeiling);
    player.y = clamp(reflow(player.y), nextCeiling + 20, nextFloor - 20);
    const shift = playerLane(nextWidth) - playerX();
    for (const obstacle of obstacles) {
      obstacle.x += shift;
      obstacle.gap = Math.min(obstacle.gap, nextFloor - nextCeiling - 45);
      obstacle.baseCenter = reflow(obstacle.baseCenter ?? obstacle.center);
      if (obstacle.motion) setObstacleCenter(obstacle, nextCeiling, nextFloor);
      else obstacle.center = clamp(obstacle.baseCenter,
        nextCeiling + obstacle.gap / 2 + 18, nextFloor - obstacle.gap / 2 - 18);
    }
    opening = reflow(opening);
  }
  surfaceScale = scale;
  viewWidth = nextWidth;
  viewHeight = nextHeight;
  ceiling = nextCeiling;
  floor = nextFloor;

  // Resolve obstacle labels sharply while bounding the canvas on high-DPR phones.
  const bufferWidth = Math.round(width * 1.5);
  const bufferHeight = Math.round(height * 1.5);
  if (canvas.width !== bufferWidth) canvas.width = bufferWidth;
  if (canvas.height !== bufferHeight) canvas.height = bufferHeight;
  canvas.style.clipPath = `inset(${top}px 0 ${height - bottom}px)`;
  pilot.style.width = 68 * scale + "px";
  pilot.style.height = 70 * scale + "px";
}

function setPhase(value) {
  if (value === phase && byId("phase").textContent === PHASE_NAMES[value]) return;
  phase = value;
  game.dataset.phase = value;
  byId("phase").textContent = PHASE_NAMES[value];
}

function setMode(value) {
  mode = value;
  game.dataset.mode = value;
  byId("home").hidden = value !== "home";
  hud.hidden = value !== "playing";
  pilot.hidden = value === "home";
  canvas.hidden = value === "home";
  byId("result").hidden = value !== "result";
  byId("footer-home").hidden = value !== "home";
  byId("next-offer").hidden = value === "home";
  if (value === "playing") updateNextOffer();
  syncSoundtrack();
}

function showScore() {
  money.textContent = amount(earnings());
  byId("duration").textContent = duration(score);
  if (score && !money.hidden && !motion.matches && money.animate) {
    money.animate([{ transform: "scale(1.09)", color: "#f7c66b" }, { transform: "scale(1)", color: "#fff3d4" }],
      { duration: 280, easing: "ease-out" });
  }
}

function play(daily = mode === "home" ? Boolean(linkedDay) : Boolean(challengeDay)) {
  if (mode === "playing" || mode === "crash" || mode === "police" || mode === "sidegame" || !layoutReady) return;
  if (!sprite.naturalWidth) {
    sprite.addEventListener("load", () => play(daily), { once: true });
    return;
  }
  if (!game.hasAttribute("data-assets-ready")) {
    for (let frame = 1; frame <= 3; frame++) {
      const preload = new Image();
      preload.src = `assets/arbresle-${frame}.webp?v=3`;
    }
  }
  game.setAttribute("data-assets-ready", "");
  challengeDay = daily ? linkedDay || today() : "";
  if (mode === "home") levelId = game.querySelector("input[name=level]:checked").value;
  recordKey = STORAGE_KEY + (challengeDay ? "-" + challengeDay : "") + (levelId === "normal" ? "" : "-" + levelId);
  policeBonus = sideBonus = 0;
  sideGame = null;
  detained = false;
  runRanked = false;
  best = readRecord();
  const seed = Number(challengeDay.replaceAll("-", ""));
  offerRandom = daily ? seededRandom(seed) : Math.random;
  drawOffer = daily ? makeOfferDrawer(seededRandom(seed ^ 0x9e3779b9)) : freeOffers;
  spawned = 0;
  firstItem = Math.floor(offerRandom() * 5);
  shield = false;
  deflection = undefined;
  godUntil = turboUntil = 0;
  pickupRemaining = 0;
  interruptRemaining = 0;
  interrupt.hidden = true;
  interruptAt = !challengeDay && Math.random() < .32 ? 10 + Math.random() * 15 : Infinity;
  if (Number.isFinite(interruptAt) && !interruptArt.hasAttribute("src")) {
    interruptArt.src = "assets/interrupt.webp";
  }
  pickup.hidden = true;
  updateGodStatus();
  hiredFor = undefined;
  precision = 0;
  auditCleared = 0;
  byId("shield-status").hidden = true;
  elapsed = accumulator = score = flash = glide = 0;
  player = { y: ceiling + (floor - ceiling) * .52, v: IMPULSE, kick: 1, angle: -.28 };
  opening = player.y - 5;
  spawnIn = 0;
  toastUntil = nextNoticeAt = 0;
  queuedStory = null;
  eventAt = 11 + Math.random() * 4;
  nextEventIsMessage = true;
  rareLast = false;
  obstacles = [];
  particles = [];
  setPhase(0);
  toast.hidden = true;
  setMode("playing");
  showScore();
  document.activeElement?.blur();
}

function flap() {
  if (pickupRemaining > 0 || interruptRemaining > 0) return;
  if (mode !== "playing") {
    launch(mode === "home" ? Boolean(linkedDay) : Boolean(challengeDay));
    return;
  }
  player.v = elapsed < turboUntil ? TURBO_IMPULSE : IMPULSE;
  player.kick = 1;
}

game.addEventListener("pointerdown", event => {
  if (brief.open || stampBook.open || ranking.open || police.open || sideDialog.open || !event.isPrimary || event.button !== 0 || event.target.closest("button, label, input, select, a")) return;
  if (mode === "home" || mode === "playing") {
    event.preventDefault();
    flap();
  }
});
start.addEventListener("click", () => launch(Boolean(linkedDay)));
byId("daily").addEventListener("click", () => launch(!linkedDay));
again.addEventListener("click", () => play());
byId("menu").addEventListener("click", () => {
  setMode("home");
  start.focus({ preventScroll: true });
});
if (linkedDay) {
  start.firstElementChild.textContent = "JOUER LE DÉFI";
  byId("daily").textContent = "Partie libre";
}
window.addEventListener("keydown", event => {
  if (brief.open || stampBook.open || ranking.open || police.open || sideDialog.open || (event.code !== "Space" && event.code !== "ArrowUp") || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.code === "Space" && (event.target === sound || (mode !== "playing" && event.target instanceof HTMLButtonElement))) return;
  event.preventDefault();
  if (!event.repeat) flap();
});

function playerLane(width) { return Math.min(115, width * .26); }
function playerX() { return playerLane(viewWidth); }

function notice(message, credit = "", alert = false, sender = "") {
  byId("notice").textContent = message;
  byId("credit").textContent = credit;
  const senderLabel = byId("sender");
  senderLabel.textContent = sender;
  senderLabel.hidden = !sender;
  const avatar = byId("message-avatar");
  avatar.hidden = !sender;
  avatar.textContent = sender.slice(0, 1);
  photo.hidden = sender !== "Carla";
  toast.dataset.message = Boolean(sender);
  toast.dataset.alert = alert;
  toast.dataset.kind = credit.startsWith("+") ? "cash" : "event";
  toast.classList.remove("toast-enter");
  toast.hidden = false;
  void toast.offsetWidth;
  toast.classList.add("toast-enter");
  toastUntil = elapsed + (sender === "Carla" ? 5 : sender ? 4.2 : 2.4);
  nextNoticeAt = toastUntil + 6;
}

function canNotify() {
  if (!toast.hidden || elapsed < nextNoticeAt || elapsed < godUntil || elapsed < turboUntil || pickupRemaining) return false;
  return !obstacles.some(obstacle => (obstacle.car || obstacle.bonus || obstacle.token || obstacle.police || obstacle.sidegame)
    && obstacle.x + 50 >= playerX() - 15 && obstacle.x + 50 < playerX() + 230);
}

function updateNextOffer() {
  const obstacle = obstacles.find(obstacle => !obstacle.passed);
  const next = obstacle?.variant;
  byId("next-role").textContent = next ? next.rows.join(" ") : "Aucune offre";
  byId("next-detail").textContent = next?.detail ?? "";
  const audit = obstacle?.audit;
  game.querySelector(".offer-heading").textContent = audit ? `Contrôle du chef · ${audit}/3`
    : obstacle?.motion ? "Obstacle mobile" : "À éviter";
}

function cleared(obstacle) {
  obstacle.passed = true;
  updateNextOffer();
  score++;
  if (score === 6) unlockStamp("six");
  const close = !obstacle.deflected && obstacle.clearance <= 8;
  if (close) {
    precision++;
    unlockStamp("close");
  }
  if (obstacle.audit) auditCleared++;
  updateRecord();
  showScore();
  const level = PHASE_MONTHS.filter(month => score >= month).length - 1;
  if (level !== phase) setPhase(level);
  const availableNotice = canNotify();
  if (obstacle.audit === 3 && auditCleared === 3) {
    unlockStamp("audit");
    queuedStory = { args: ["Contrôle classé sans suite"], expires: elapsed + 18 };
  } else if (close && availableNotice) {
    notice("Prime de justesse", "+" + amount(PRECISION_BONUS));
  } else if ((score === 1 || PHASE_MONTHS.includes(score))
      && availableNotice) {
    const headline = score === 1 ? CREDITS[0] : score === 3 || score === 12 ? CREDITS[2] : pick(CREDITS);
    notice(headline, "+" + amount(MONTHLY_SALARY));
  }
  tune([[620, 0, .12, .07], [810, .065, .18, .055]]);
  if (motion.matches) return;
  for (let i = 0; i < 6; i++) {
    particles.push({ x: playerX() - 13, y: player.y + 13, vx: -22 - Math.random() * 70,
      vy: (Math.random() - .5) * 92, life: .3 + Math.random() * .18 });
  }
}

function launch(daily) {
  if (briefSeen || mode !== "home") {
    play(daily);
    return;
  }
  briefDaily = daily;
  if (!brief.open) brief.showModal();
}

byId("takeoff").addEventListener("click", () => {
  briefSeen = true;
  brief.close();
  play(briefDaily);
});

function setObstacleCenter(obstacle, low, high) {
  const lower = low + obstacle.gap / 2 + 18;
  const upper = high - obstacle.gap / 2 - 18;
  const range = obstacle.motion
    ? Math.min(obstacle.motion, Math.max(0, (upper - lower) / 2))
    : 0;
  const base = clamp(obstacle.baseCenter, lower + range, upper - range);
  const phase = (elapsed - obstacle.bornAt) * 2.45;
  obstacle.center = base + range * Math.sin(phase) * obstacle.direction;
}

function spawn(speed, difficulty) {
  const number = spawned + 1;
  const first = ["fish", "car", "token", "fishing", "order"][firstItem];
  let item = "";
  if (number === 3) item = first;
  else if (number === 11) item = "police";
  else if (number === 18) item = first === "fishing" ? "order" : "fishing";
  else if (number === 25) item = first === "fishing" ? "fishing" : "order";
  else if (number >= 32 && (number - 32) % 7 === 0) {
    item = ["fish", "car", "token"][(firstItem + (number - 32) / 7) % 3];
  }
  const audit = spawned >= 6 && spawned < 9 ? spawned - 5 : 0;
  const level = LEVELS[levelId];
  const moving = !item && spawned >= level.moving && (spawned % 2 === level.moving % 2 || spawned >= level.moving + 6);
  const motionRange = moving ? Math.min(50, 23 + (spawned - level.moving) * 2) : 0;
  const gap = Math.min(218 + level.gap - 63 * difficulty - (audit ? 14 : 0), floor - ceiling - 45);
  if (spawned === 5) {
    queuedStory = {
      args: ["Passe me voir. J’ai trois postes pour toi.", "", false, "Le chef"],
      expires: elapsed + 7
    };
  }
  const swing = 70 + 27 * difficulty;
  const offset = spawned === 0 ? 0 : (offerRandom() - .5) * 2 * swing;
  opening = clamp(opening + offset, ceiling + gap / 2 + 20, floor - gap / 2 - 20);
  const late = spawned >= 3 && !rareLast && offerRandom() < .045 + difficulty * .3;
  const variant = drawOffer(late);
  rareLast = late;
  const obstacle = {
    x: viewWidth + 10, baseCenter: opening, center: opening, gap, variant, passed: false,
    bornAt: elapsed, motion: motionRange, direction: spawned % 4 < 2 ? 1 : -1,
    bonus: item === "fish", token: item === "token", car: item === "car", police: item === "police", sidegame: SIDE_GAMES[item] ? item : "", deflected: false, clearance: Infinity, audit
  };
  if (obstacle.motion) setObstacleCenter(obstacle, ceiling, floor);
  spawned++;
  obstacles.push(obstacle);
  updateNextOffer();
  // Distance sets the spacing even as the horizontal speed increases.
  spawnIn = (292 - difficulty * 44) / speed;
}

function updateGodStatus() {
  const active = elapsed < godUntil;
  const turbo = elapsed < turboUntil;
  const musicChanged = game.dataset.god !== String(active) || game.dataset.turbo !== String(turbo);
  godStatus.hidden = !active && !turbo;
  storm.hidden = !active;
  game.dataset.god = active;
  game.dataset.turbo = turbo;
  pilot.hidden = turbo || mode === "home";
  if (!active) godUntil = 0;
  if (!turbo) turboUntil = 0;
  const parts = [];
  if (active) parts.push(`GOD · ${Math.ceil(godUntil - elapsed)} s`);
  if (turbo) parts.push(`206 · ${Math.ceil(turboUntil - elapsed)} s`);
  const label = parts.join(" / ");
  if (godStatus.textContent !== label) godStatus.textContent = label;
  if (musicChanged) syncSoundtrack();
}

function collectCar() {
  turboUntil = elapsed + TURBO_SECONDS;
  player.v = clamp(player.v, TURBO_IMPULSE, -45);
  updateGodStatus();
  tune([[155, 0, .13, .12], [215, .09, .18, .10], [315, .20, .22, .08]]);
  burst(playerX(), player.y + 12, 16, ["#ff7950", "#ffcb79", "#ffe4c1"]);
  holdPickup("car", "Peugeot 206", "+52 % de vitesse · sauts courts · 8 s");
}

function collectToken() {
  godUntil = elapsed + GOD_SECONDS;
  updateGodStatus();
  tune([[440, 0, .17, .08], [660, .1, .2, .08], [880, .22, .3, .09]]);
  burst(playerX(), player.y, 26);
  holdPickup("token", "Fortnite · God Mode", "Traverse les obstacles · 6 s");
}

function holdPickup(kind, title, effect) {
  pickupRemaining = 1;
  toast.hidden = true;
  nextNoticeAt = Math.max(nextNoticeAt, elapsed + 7);
  pickup.dataset.kind = kind;
  byId("pickup-title").textContent = title;
  byId("pickup-effect").textContent = effect;
  pickupArt.setTransform(2, 0, 0, 2, 0, 0);
  pickupArt.clearRect(0, 0, 86, 56);
  pickupArt.imageSmoothingEnabled = false;
  if (kind === "car") drawCar(43, 30, 1, pickupArt, true);
  else if (kind === "token") drawToken(43, 26, false, pickupArt, false);
  else drawFish(43, 28, false, pickupArt);
  pickup.hidden = false;
  syncSoundtrack();
}

function burst(x, y, count, colors = ["#ffe672", "#83e9ff", "#d9a1ff"]) {
  if (motion.matches) return;
  for (let i = 0; i < count; i++) {
    const angle = i * Math.PI * 2 / count;
    const speed = 80 + Math.random() * 110;
    particles.push({x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      life: .35 + Math.random() * .28, color: colors[i % colors.length]});
  }
}

function crash(offer) {
  hiredFor = offer;
  godUntil = turboUntil = 0;
  updateGodStatus();
  setMode("crash");
  toast.hidden = true;
  flash = 1;
  crashedAt = elapsed;
  tune([[180, 0, .2, .11], [105, .055, .23, .09]]);
}

function hiringReason() {
  if (detained) return "Contrôle à L’Arbresle · Mauvaise réponse.";
  if (!hiredFor) return "Atterrissage devant le chef.";
  const title = hiredFor.rows.join(" ").toLocaleLowerCase("fr");
  return `Embauché comme ${title} · ${hiredFor.detail}`;
}

function finish() {
  toast.hidden = true;
  saveRank();
  byId("outcome").textContent = detained ? "GARDE À VUE" : "EMBAUCHÉ !";
  byId("crash-reason").textContent = hiringReason();
  byId("audit-result").hidden = auditCleared !== 3;
  const precisionResult = byId("precision-result");
  precisionResult.hidden = !precision;
  precisionResult.textContent = "+" + amount(precision * PRECISION_BONUS) + " de justesse";
  byId("receipt-label").textContent = challengeDay
    ? `Défi du ${challengeDay} · ${LEVELS[levelId].label}`
    : LEVELS[levelId].label;
  byId("record-label").textContent = challengeDay ? "Record du défi" : "Record";
  byId("share").hidden = !challengeDay;
  byId("share-status").hidden = true;
  byId("total").textContent = amount(earnings());
  byId("months").textContent = duration(score);
  byId("record").textContent = amount(best.amount);
  const total = earnings();
  const possession = POSSESSIONS.reduce((latest, item) => item[0] <= total ? item : latest, null);
  byId("possession-result").hidden = !possession;
  byId("possession-value").textContent = possession?.[1] ?? "";
  setMode("result");
  if (matchMedia("(pointer: fine)").matches) again.focus({ preventScroll: true });
}

function update(dt) {
  if (pickupRemaining > 0 || interruptRemaining > 0) return;
  if (mode !== "playing" && mode !== "crash") return;
  elapsed += dt;
  player.kick = Math.max(0, player.kick - dt * 7);
  flash = Math.max(0, flash - dt * 3);
  if (mode === "crash") {
    player.v = Math.min(560, player.v + GRAVITY * dt);
    player.y = clamp(player.y + player.v * dt * .45, ceiling + 15, floor - 12);
    player.angle = Math.min(1.4, player.angle + dt * 4);
    if (elapsed - crashedAt >= .34) finish();
    return;
  }

  const difficulty = 1 - Math.exp(-score / 15);
  const turbo = elapsed < turboUntil;
  const normalSpeed = (128 + difficulty * 85) * LEVELS[levelId].speed;
  const speedFactor = turbo ? TURBO_SPEED : 1;
  const speed = normalSpeed * speedFactor;
  if (godUntil || turboUntil || !godStatus.hidden) updateGodStatus();
  glide += speed * dt;
  spawnIn -= dt * speedFactor;
  if (spawnIn <= 0) {
    const courseDifficulty = challengeDay ? 1 - Math.exp(-Math.max(0, spawned - 2) / 15) : difficulty;
    spawn(normalSpeed, courseDifficulty);
  }

  player.v = Math.min(545, player.v + (turbo ? TURBO_GRAVITY : GRAVITY) * dt);
  player.y += player.v * dt;
  player.angle += (clamp(player.v / (turbo ? 1400 : 660), turbo ? -.17 : -.39, turbo ? .25 : .87) - player.angle) * Math.min(1, dt * 14);

  const roof = turbo ? 26 : 17;
  const base = turbo ? 21 : 18;
  if (player.y - roof < ceiling || player.y + base > floor) {
    if (elapsed >= godUntil) {
      crash();
      return;
    }
    player.y = clamp(player.y, ceiling + roof, floor - base);
    player.v = 0;
  }

  const x = playerX();
  // Overlapping circles keep the head and the fish solid while trimming transparent corners.
  const cos = Math.cos(player.angle), sin = Math.sin(player.angle);
  const headX = x - 4 * cos + 17 * sin;
  const headY = player.y - 4 * sin - 17 * cos;
  const fishX = x - 14 * sin;
  const fishY = player.y + 14 * cos;
  for (const obstacle of obstacles) {
    obstacle.x -= speed * dt;
    if (obstacle.motion) setObstacleCenter(obstacle, ceiling, floor);
    const left = obstacle.x + 2;
    const right = obstacle.x + obstacleWidth - 2;
    const top = obstacle.center - obstacle.gap / 2;
    const bottom = obstacle.center + obstacle.gap / 2;
    const tokenY = obstacle.center + (obstacle.bonus ? -48 : 0);
    if (obstacle.sidegame && Math.hypot(x - (obstacle.x + 50), player.y - obstacle.center) < 39) {
      const kind = obstacle.sidegame;
      obstacle.sidegame = "";
      startSideGame(kind);
      return;
    }
    if (obstacle.police && Math.hypot(x - (obstacle.x + 50), player.y - obstacle.center) < 39) {
      obstacle.police = false;
      startInterrogation();
      return;
    }
    if (obstacle.car && Math.hypot(x - (obstacle.x + 50), player.y - tokenY) < 38) {
      obstacle.car = false;
      collectCar();
      return;
    }
    if (obstacle.token && Math.hypot(x - (obstacle.x + 50), player.y - tokenY) < 36) {
      obstacle.token = false;
      collectToken();
      return;
    }
    if (obstacle.bonus && Math.hypot(x - (obstacle.x + 50), player.y - obstacle.center) < 33) {
      obstacle.bonus = false;
      shield = true;
      byId("shield-status").hidden = false;
      tune([[610, 0, .14, .08], [880, .09, .16, .07]]);
      holdPickup("fish", "Poisson bouclier", "Absorbe un contrat");
      return;
    }
    const clearance = turbo
      ? Math.min(edgeClearance(x - 21, player.y + 6, 12, left, right, top, bottom),
        edgeClearance(x + 21, player.y + 6, 12, left, right, top, bottom),
        edgeClearance(x - 11, player.y - 13, 13, left, right, top, bottom))
      : Math.min(edgeClearance(headX, headY, 14, left, right, top, bottom),
        edgeClearance(fishX - 18 * cos, fishY - 18 * sin, 9, left, right, top, bottom),
        edgeClearance(fishX + 18 * cos, fishY + 18 * sin, 9, left, right, top, bottom));
    obstacle.clearance = Math.min(obstacle.clearance, clearance);
    if (!obstacle.deflected && clearance < 0 && elapsed < godUntil) {
      obstacle.deflected = true;
      obstacle.smashed = true;
      burst(x + 24, player.y, 18);
      tune([[145, 0, .13, .12], [280, .06, .16, .08]]);
    } else if (!obstacle.deflected && clearance < 0) {
      if (!shield) {
        crash(obstacle.variant);
        return;
      }
      shield = false;
      obstacle.deflected = true;
      unlockStamp("fish");
      deflection = { y: player.y, at: elapsed };
      byId("shield-status").hidden = true;
      player.y = obstacle.center;
      player.v = 0;
      if (canNotify()) notice("Le poisson a gobé le contrat");
      tune([[410, 0, .12, .09], [545, .08, .15, .06]]);
      break;
    }
    if (!obstacle.passed && right < x - 31) cleared(obstacle);
  }
  while (obstacles[0]?.x < -obstacleWidth - 10) obstacles.shift();

  if (elapsed > toastUntil && !toast.hidden) toast.hidden = true;
  if (queuedStory && elapsed >= queuedStory.expires) queuedStory = null;
  if (!queuedStory && score >= 2 && elapsed >= interruptAt && interruptArt.naturalWidth && canNotify()) {
    startInterrupt();
    return;
  }
  if (queuedStory && canNotify()) {
    notice(...queuedStory.args);
    queuedStory = null;
  } else if (elapsed >= eventAt && canNotify()) {
    if (nextEventIsMessage) {
      const [sender, message] = MESSAGES[messageIndex];
      messageIndex = (messageIndex + 1) % MESSAGES.length;
      notice(message, "", false, sender);
    } else {
      const alert = score >= 3 && Math.random() < .24 + difficulty * .68;
      notice(pick(alert ? ALERTS : UPDATES), "", alert);
    }
    nextEventIsMessage = !nextEventIsMessage;
    eventAt = elapsed + 12 + Math.random() * 5;
  }

  for (const particle of particles) {
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.life -= dt;
  }
  particles = particles.filter(particle => particle.life > 0);
}

function renderPoliceQuestion() {
  const [question, options, correct] = POLICE_QUESTIONS[policeRound];
  policeQuestion = correct;
  byId("police-progress").textContent = `${policeRound + 1}/${POLICE_QUESTIONS.length}`;
  byId("police-question").textContent = question;
  byId("police-options").replaceChildren(...options.map((option, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = option;
    button.addEventListener("click", () => answerInterrogation(index));
    return button;
  }));
  byId("police-options").firstElementChild.focus({preventScroll: true});
}

function startInterrogation() {
  toast.hidden = true;
  setMode("police");
  updateGodStatus();
  draw();
  const answers = byId("police-answers");
  const progress = byId("police-progress");
  policeRound = 0;
  answers.hidden = progress.hidden = true;
  police.showModal();
  tune([[206, 0, .28, .10], [268, .18, .28, .09]]);
  setTimeout(() => {
    if (mode !== "police") return;
    answers.hidden = progress.hidden = false;
    renderPoliceQuestion();
  }, motion.matches ? 0 : 1320);
}

function answerInterrogation(index) {
  if (mode !== "police" || byId("police-answers").hidden) return;
  if (index !== policeQuestion) {
    police.close();
    detained = true;
    godUntil = turboUntil = 0;
    updateGodStatus();
    finish();
    return;
  }
  policeRound++;
  if (policeRound < POLICE_QUESTIONS.length) {
    renderPoliceQuestion();
    return;
  }
  police.close();
  policeBonus = earnings();
  updateRecord();
  setMode("playing");
  updateGodStatus();
  accumulator = 0;
  previous = 0;
  showScore();
  notice("Contrôle terminé", "+" + amount(policeBonus));
}

police.addEventListener("cancel", event => event.preventDefault());

function sideButton(text, action) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = text;
  button.addEventListener("click", action);
  return button;
}

function endSideGame(won) {
  if (!sideGame || sideGame.done) return;
  sideGame.done = true;
  const prize = SIDE_GAMES[sideGame.kind].prize;
  if (won) {
    sideBonus += prize;
    updateRecord();
    tune([[650, 0, .13, .08], [880, .1, .2, .08]]);
  }
  sidePlay.replaceChildren();
  const feedback = byId("side-feedback");
  feedback.textContent = won ? "Réussi · +" + amount(prize)
    : sideGame.kind === "fishing" ? "Elle a filé avec l’appât." : "Le chef a renvoyé le bon.";
  feedback.hidden = false;
  byId("side-continue").hidden = false;
  byId("side-continue").focus({preventScroll: true});
}

function showFishing() {
  const track = document.createElement("div");
  track.className = "fish-track";
  track.setAttribute("aria-hidden", "true");
  const marker = document.createElement("i");
  track.append(marker);
  let progress = 0;
  let previousFrame;
  const turn = sideGame;
  const tick = now => {
    if (turn !== sideGame || turn.done || !sideDialog.open) return;
    const delta = previousFrame === undefined ? 0 : Math.min(60, now - previousFrame);
    previousFrame = now;
    progress = (progress + delta / 1550) % 2;
    const position = progress > 1 ? 2 - progress : progress;
    turn.position = position;
    marker.style.left = `${position * 100}%`;
    requestAnimationFrame(tick);
  };
  sidePlay.append(track, sideButton("Ferrer", () => endSideGame(turn.position >= .48 && turn.position <= .73)));
  requestAnimationFrame(tick);
}

function showOrder() {
  const turn = sideGame;
  // Own deterministic draw so side games cannot change the daily flight route.
  const random = challengeDay ? seededRandom(Number(challengeDay.replaceAll("-", "")) ^ 0x93d37) : Math.random;
  const choices = [...MENU_ITEMS];
  const order = Array.from({length: 3}, () => choices.splice(Math.floor(random() * choices.length), 1)[0]);
  const ticket = document.createElement("p");
  ticket.className = "side-ticket";
  ticket.textContent = order.join(" → ");
  sidePlay.append(ticket, sideButton("J’ai mémorisé", () => {
    let count = 0;
    const log = document.createElement("p");
    log.className = "side-ticket";
    log.textContent = "Commande · 0/3";
    const options = MENU_ITEMS.map(item => sideButton(item, () => {
      if (turn.done) return;
      if (item !== order[count++]) endSideGame(false);
      else if (count === order.length) endSideGame(true);
      else log.textContent = "Commande · " + count + "/3";
    }));
    sidePlay.replaceChildren(log, ...options);
    options[0].focus({preventScroll: true});
  }));
}

function startSideGame(kind) {
  sideGame = {kind, done: false, position: 0};
  nextNoticeAt = Math.max(nextNoticeAt, elapsed + 6);
  toast.hidden = true;
  setMode("sidegame");
  updateGodStatus();
  draw();
  sideDialog.dataset.kind = kind;
  byId("side-title").textContent = SIDE_GAMES[kind].title;
  byId("side-instructions").textContent = SIDE_GAMES[kind].instruction;
  byId("side-feedback").hidden = byId("side-continue").hidden = true;
  sidePlay.replaceChildren();
  sideDialog.showModal();
  if (kind === "fishing") showFishing();
  else showOrder();
  sidePlay.querySelector("button").focus({preventScroll: true});
}

byId("side-continue").addEventListener("click", () => {
  if (!sideGame?.done) return;
  sideDialog.close();
  sideGame = null;
  setMode("playing");
  updateGodStatus();
  accumulator = 0;
  previous = 0;
  showScore();
});
sideDialog.addEventListener("cancel", event => event.preventDefault());


function edgeClearance(x, y, radius, left, right, top, bottom) {
  const dx = x - clamp(x, left, right);
  if (Math.abs(dx) > radius + 8) return Infinity;
  const dy = Math.max(0, Math.min(y - top, bottom - y));
  return Math.hypot(dx, dy) - radius;
}

byId("share").addEventListener("click", async () => {
  const url = new URL(location.pathname, location.origin);
  url.searchParams.set("defi", challengeDay);
  url.searchParams.set("niveau", levelId);
  const title = "Flappy Dodik · Défi du jour";
  const result = `${challengeDay} · ${amount(earnings())} encaissés · ${hiringReason()}`;
  const status = byId("share-status");
  try {
    if (navigator.share) {
      try {
        await navigator.share({ title, text: result, url: url.href });
        return;
      } catch (error) {
        if (error.name === "AbortError") return;
      }
    }
    await navigator.clipboard.writeText(`${title}\n${result}\n${url.href}`);
    status.textContent = "Résultat et lien copiés.";
  } catch {
    const link = document.createElement("a");
    link.href = url.href;
    link.textContent = "Ouvrir le lien du défi";
    status.replaceChildren(link);
  }
  status.hidden = false;
});

const FISH_PIXELS = [
  ".......oo........",
  "......oyyo.....oo",
  "...oooyyyo....oyo",
  "..oyyyyyyyoooooyo",
  ".oywoyyyyyyyoyoo.",
  "oywoyyyyyyyyyoo..",
  "oyyyyyyyyyyyyoo..",
  ".owwwwwwwwwoyyoo.",
  "..oooooyoOo..oyo.",
  "......ooyo....oo.",
  ".......oo........"
];
const FISH_COLORS = { o: "#2b211b", y: "#f6bc52", w: "#fff2af", O: "#da7b29" };

function drawFish(x, y, contract = false, surface = ctx) {
  FISH_PIXELS.forEach((row, dy) => [...row].forEach((pixel, dx) => {
    if (pixel === ".") return;
    surface.fillStyle = FISH_COLORS[pixel];
    surface.fillRect(x - 25 + dx * 3, y - 16 + dy * 3, 3, 3);
  }));
  if (contract) {
    surface.fillStyle = "#fff1d2";
    surface.fillRect(x - 29, y + 3, 12, 15);
    surface.fillStyle = "#a44638";
    surface.fillRect(x - 27, y + 7, 8, 2);
    surface.fillRect(x - 27, y + 11, 6, 2);
  }
}

function drawToken(x, y, animate, surface = ctx, showLabel = true) {
  const angle = elapsed * 4.3;
  const spin = animate ? Math.abs(Math.cos(angle)) : 1;
  const bob = animate ? Math.round(Math.sin(elapsed * 5) * 3) : 0;
  surface.save();
  surface.translate(x, y + bob);

  // The text stays legible while the face of the coin spins.
  if (showLabel) {
    surface.fillStyle = "#10283b";
    surface.fillRect(-42, 25, 84, 18);
    surface.strokeStyle = "#6be9fa";
    surface.lineWidth = 2;
    surface.strokeRect(-42, 25, 84, 18);
    surface.font = "800 11px system-ui";
    surface.textAlign = "center";
    surface.textBaseline = "middle";
    surface.fillStyle = "#d5faff";
    surface.fillText("FORTNITE", 0, 34);
  }

  for (let i = 0; i < 4; i++) {
    const orbit = i * Math.PI / 2 + (animate ? elapsed * 2.2 : 0);
    surface.fillStyle = i % 2 ? "#f5f8ee" : "#71ecff";
    surface.fillRect(Math.round(Math.cos(orbit) * 28) - 2, Math.round(Math.sin(orbit) * 23) - 2, 4, 4);
  }
  surface.scale(.18 + spin * .82, 1);
  surface.fillStyle = "#12273c";
  surface.fillRect(-22, -15, 44, 30);
  surface.fillRect(-16, -22, 32, 44);
  surface.fillStyle = "#577a93";
  surface.fillRect(-19, -15, 38, 31);
  surface.fillRect(-14, -19, 28, 38);
  surface.fillStyle = "#d6e8ed";
  surface.fillRect(-19, -12, 38, 23);
  surface.fillRect(-13, -17, 26, 33);
  surface.fillStyle = "#77ecff";
  surface.fillRect(-15, -12, 30, 24);
  surface.fillRect(-11, -15, 22, 30);
  surface.fillStyle = "#1c5480";
  surface.fillRect(-11, -10, 22, 21);
  surface.fillRect(-8, -13, 16, 26);
  surface.fillStyle = "#f3fbef";
  surface.fillRect(-1, -8, 7, 4);
  surface.fillRect(-5, -4, 8, 5);
  surface.fillRect(-2, 0, 8, 4);
  surface.fillRect(-5, 3, 7, 4);
  surface.fillRect(-5, 6, 3, 4);
  surface.restore();
}

function drawCar(x, y, scale = 1, surface = ctx, driver = false) {
  surface.save();
  surface.translate(Math.round(x), Math.round(y));
  surface.scale(scale, scale);
  surface.imageSmoothingEnabled = false;
  if (carArt.naturalWidth) {
    surface.drawImage(carArt, -40, -21, 80, 36);
  } else {
    surface.fillStyle = "#b5bec6";
    surface.fillRect(-36, -4, 72, 12);
    surface.fillRect(-21, -16, 37, 13);
    surface.fillStyle = "#29343a";
    surface.fillRect(-22, 5, 11, 11);
    surface.fillRect(15, 5, 11, 11);
  }
  if (driver && sprite.naturalWidth) {
    surface.drawImage(sprite, 20, 0, 120, 115, -8, -28, 23, 22);
    surface.drawImage(sprite, 0, 124, 175, 36, 1, -8, 29, 6);
  }
  surface.restore();
}

function drawTurbo() {
  const x = playerX(), y = player.y + 4;
  if (!motion.matches) {
    for (let lane = 0; lane < 5; lane++) {
      const px = x - 27 - (elapsed * (190 + lane * 40) + lane * 25) % 115;
      ctx.fillStyle = lane % 2 ? "#f48160b0" : "#ffd78ab0";
      ctx.fillRect(Math.round(px), Math.round(y - 10 + lane * 5), 14 + lane * 3, 2);
    }
    ctx.fillStyle = "#ffad59";
    ctx.fillRect(Math.round(x - 39 - (Math.round(elapsed * 17) % 3) * 4), Math.round(y + 5), 12, 3);
  }
  drawCar(x, y, .94, ctx, true);
}

function drawBattleBus(age) {
  const x = Math.round(viewWidth * (age / 2.2) - 30);
  const y = Math.round(ceiling + 45 + Math.sin(age * 5) * 7);
  ctx.fillStyle = "#342d69";
  ctx.fillRect(x, y - 28, 37, 22);
  ctx.fillStyle = "#a888f7";
  ctx.fillRect(x + 4, y - 32, 29, 22);
  ctx.fillStyle = "#daf1ff";
  ctx.fillRect(x + 8, y - 30, 7, 13);
  ctx.fillRect(x + 9, y - 9, 2, 15);
  ctx.fillRect(x + 25, y - 9, 2, 15);
  ctx.fillStyle = "#192f56";
  ctx.fillRect(x - 5, y + 3, 47, 19);
  ctx.fillStyle = "#68a9f3";
  ctx.fillRect(x - 3, y + 6, 43, 9);
  ctx.fillStyle = "#e2f5ff";
  for (let window = 0; window < 4; window++) ctx.fillRect(x + window * 9, y + 7, 5, 5);
  ctx.fillStyle = "#252039";
  ctx.fillRect(x + 1, y + 18, 8, 8);
  ctx.fillRect(x + 28, y + 18, 8, 8);
}

function drawItemBrackets(x, y, color) {
  ctx.fillStyle = "#0c2027bb";
  ctx.fillRect(x - 42, y - 25, 84, 50);
  ctx.fillStyle = color;
  for (const side of [-1, 1]) {
    const edge = x + side * 41;
    const inset = side < 0 ? edge : edge - 10;
    ctx.fillRect(inset, y - 25, 10, 2);
    ctx.fillRect(inset, y + 23, 10, 2);
    ctx.fillRect(edge, y - 25, 2, 10);
    ctx.fillRect(edge, y + 15, 2, 10);
  }
}

function draw() {
  if (!player || !layoutReady) return;
  const animate = !motion.matches;
  if (animate && mode === "playing") {
    const nextDrift = Math.round(Math.sin(glide / 1000) * -3) * 2;
    if (nextDrift !== drift) {
      drift = nextDrift;
      room.style.setProperty("--drift", drift + "px");
    }
  }
  const shakeX = flash && animate ? Math.sin(flash * 62) * flash * 5 : 0;
  const shakeY = flash && animate ? Math.cos(flash * 45) * flash * 3 : 0;
  const squash = animate ? player.kick * .05 : 0;
  const x = Math.round((playerX() + shakeX) * surfaceScale);
  const y = Math.round((player.y + shakeY) * surfaceScale);
  pilot.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)
    rotate(${player.angle}rad) scale(${1 - squash}, ${1 + squash})`;

  if (!ctx || surfaceLost) return;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const sx = canvas.width / viewWidth;
  const sy = canvas.height / viewHeight;
  ctx.setTransform(sx, 0, 0, sy, shakeX * sx, shakeY * sy);
  ctx.imageSmoothingEnabled = false;
  if (phase >= 2 && animate) {
    ctx.fillStyle = "rgba(233, 220, 180, .25)";
    for (let i = 0; i < 9; i++) {
      const px = viewWidth - (elapsed * (3 + i % 4) + i * 149) % viewWidth;
      const py = ceiling + (i * 127 + elapsed * 6) % (floor - ceiling);
      ctx.fillRect(px, py, 2, 2);
    }
  }
  for (const obstacle of obstacles) {
    if (obstacle.x > viewWidth + 8) continue;
    const top = Math.round(obstacle.center - obstacle.gap / 2);
    const bottom = Math.round(obstacle.center + obstacle.gap / 2);
    if (!obstacle.smashed) {
      drawOfficeObject(ctx, obstacle.x, top, ceiling, true, obstacle.variant);
      drawOfficeObject(ctx, obstacle.x, bottom, floor, false, obstacle.variant);
    }
    if (obstacle.sidegame) {
      const px = Math.round(obstacle.x + 50);
      const py = Math.round(obstacle.center);
      const fishing = obstacle.sidegame === "fishing";
      const color = fishing ? "#96efe4" : "#ffd59b";
      drawItemBrackets(px, py, color);
      if (fishing) drawFish(px, py);
      else {
        ctx.fillStyle = "#fff1d2";
        ctx.fillRect(px - 15, py - 17, 30, 34);
        ctx.fillStyle = "#aa4b35";
        for (let i = 0; i < 3; i++) ctx.fillRect(px - 9, py - 8 + i * 7, 18 - i * 3, 2);
      }
      ctx.fillStyle = "#132929";
      ctx.fillRect(px - 43, py + 24, 86, 17);
      ctx.fillStyle = color;
      ctx.font = "800 10px system-ui";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(fishing ? "PÊCHE" : "COMMANDE", px, py + 32);
    }
    if (obstacle.police) {
      const px = Math.round(obstacle.x + 50);
      const py = Math.round(obstacle.center);
      drawItemBrackets(px, py, "#a9c9ff");
      ctx.fillStyle = "#233a5c";
      ctx.fillRect(px - 25, py - 11, 50, 24);
      ctx.fillStyle = "#67aaff";
      ctx.fillRect(px - 17, py - 17, 15, 11);
      ctx.fillStyle = "#ff907e";
      ctx.fillRect(px + 2, py - 17, 15, 11);
      ctx.fillStyle = "#e7f2ff";
      ctx.fillRect(px - 20, py, 40, 4);
      ctx.fillStyle = "#111e35";
      ctx.fillRect(px - 48, py + 24, 96, 17);
      ctx.fillStyle = "#cfddff";
      ctx.font = "800 10px system-ui";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("L’ARBRESLE", px, py + 32);
    }
    if (obstacle.car) {
      const x = Math.round(obstacle.x + 50);
      const y = Math.round(obstacle.center + (obstacle.bonus ? -48 : 0));
      const bob = animate ? Math.round(Math.sin(elapsed * 5) * 3) : 0;
      drawItemBrackets(x, y + bob, "#ffba8d");
      drawCar(x, y + bob);
      ctx.fillStyle = "#47292e";
      ctx.fillRect(x - 42, y + bob + 23, 84, 16);
      ctx.strokeStyle = "#ff966b";
      ctx.lineWidth = 2;
      ctx.strokeRect(x - 42, y + bob + 23, 84, 16);
      ctx.fillStyle = "#ffe6ca";
      ctx.font = "800 10px system-ui";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("PEUGEOT 206", x, y + bob + 31);
    }
    if (obstacle.token) {
      const px = Math.round(obstacle.x + 50);
      drawItemBrackets(px, obstacle.center, "#8deafa");
      drawToken(px, obstacle.center, animate);
    }
    if (obstacle.bonus) {
      const bob = animate ? Math.round(Math.sin(elapsed * 6) * 3) : 0;
      const bonusX = Math.round(obstacle.x + 50);
      const bonusY = Math.round(obstacle.center + bob);
      drawItemBrackets(bonusX, bonusY, "#ffe09d");
      drawFish(bonusX, bonusY);
      ctx.fillStyle = "#342c21";
      ctx.fillRect(bonusX - 40, bonusY + 25, 80, 16);
      ctx.fillStyle = "#ffe09d";
      ctx.font = "800 10px system-ui";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("BOUCLIER", bonusX, bonusY + 33);
    }
  }
  if (elapsed < turboUntil) drawTurbo();
  if (animate && elapsed < godUntil) {
    const age = GOD_SECONDS - (godUntil - elapsed);
    if (age < 2.2) drawBattleBus(age);
    for (let i = 0; i < 10; i++) {
      const sparkX = viewWidth - (elapsed * (145 + i * 18) + i * 113) % viewWidth;
      const sparkY = ceiling + (i * 73 + 12) % (floor - ceiling);
      ctx.fillStyle = i % 2 ? "#b894ff88" : "#7ce6ff99";
      ctx.fillRect(Math.round(sparkX), Math.round(sparkY), 10 + i % 3 * 5, 2);
    }
  }
  if (deflection && animate && elapsed - deflection.at < .7) {
    const age = elapsed - deflection.at;
    drawFish(Math.round(playerX() + 16 + age * 165), Math.round(deflection.y - age * 106), true);
  }
  ctx.fillStyle = "#dcc08c";
  ctx.fillRect(0, ceiling, viewWidth, 2);
  ctx.fillRect(0, floor - 2, viewWidth, 2);
  for (const particle of particles) {
    ctx.fillStyle = particle.color ?? "#ffd282";
    ctx.globalAlpha = Math.min(1, particle.life * 3);
    const size = particle.color ? 5 : 3;
    ctx.fillRect(particle.x, particle.y, size, size);
  }
  ctx.globalAlpha = 1;
}

function showInterruptFrame() {
  const age = INTERRUPT_SECONDS - interruptRemaining;
  const frame = motion.matches ? 5 : Math.min(15, Math.floor(age * 12));
  if (frame === interruptFrame) return;
  interruptFrame = frame;
  interruptSurface.drawImage(interruptArt, (frame % 8) * 60, Math.floor(frame / 8) * 116,
    60, 116, 0, 0, 60, 116);
}

function startInterrupt() {
  interruptAt = Infinity;
  interruptRemaining = INTERRUPT_SECONDS;
  interruptFrame = -1;
  nextNoticeAt = Math.max(nextNoticeAt, elapsed + 5);
  showInterruptFrame();
  interrupt.hidden = false;
  syncSoundtrack();
}

function loop(now) {
  requestAnimationFrame(loop);
  const frameTime = previous && !layoutDirty ? (now - previous) / 1000 : 0;
  const dt = Math.min(frameTime, .05);
  previous = now;
  const needsRedraw = layoutDirty;
  if (layoutDirty) {
    layoutDirty = false;
    resize();
  }
  if (!layoutReady || surfaceLost || document.hidden) return;
  if (interruptRemaining > 0) {
    interruptRemaining = Math.max(0, interruptRemaining - frameTime);
    if (interruptRemaining) showInterruptFrame();
    else {
      interrupt.hidden = true;
      syncSoundtrack();
    }
    return;
  }
  if (pickupRemaining > 0) {
    pickupRemaining = Math.max(0, pickupRemaining - frameTime);
    if (!pickupRemaining) {
      pickup.hidden = true;
      syncSoundtrack();
    }
    draw();
    return;
  }
  if (mode === "playing" || mode === "crash") {
    accumulator += dt;
    while (accumulator >= STEP) {
      accumulator -= STEP;
      update(STEP);
      if (pickupRemaining > 0 || interruptRemaining > 0) {
        accumulator = 0;
        break;
      }
    }
    draw();
  } else if (mode === "result" && (flash || needsRedraw)) {
    flash = 0;
    draw();
  }
}

function invalidateLayout() { layoutDirty = true; }
window.addEventListener("resize", invalidateLayout);
window.visualViewport?.addEventListener("resize", invalidateLayout);
if (typeof ResizeObserver === "function") new ResizeObserver(invalidateLayout).observe(game);
canvas.addEventListener("contextlost", () => {
  surfaceLost = true;
});
canvas.addEventListener("contextrestored", () => {
  surfaceLost = false;
  invalidateLayout();
});
document.addEventListener("visibilitychange", () => {
  previous = 0;
  accumulator = 0;
  syncSoundtrack();
  invalidateLayout();
});
resize();
requestAnimationFrame(loop);
