"use strict";

const MONTHLY_SALARY = 1400;
const LEVELS = {
  easy: { label: "Facile", speed: .85, gap: 27, moving: 13 },
  normal: { label: "Normal", speed: 1, gap: 0, moving: 9 },
  hard: { label: "Difficile", speed: 1.17, gap: -23, moving: 6 }
};
const POLICE_QUESTIONS = [
  ["Le PV classe un mégaphone, une banderole et un sachet qui contient du THC. Quel objet intéresse le labo ?", ["Le mégaphone", "Le sachet", "La banderole"], 1],
  ["Une pancarte dit « LE POISSON AVEC NOUS ». Les agents notent deux manifestants : Dodik et son poisson. Lequel peut signer le PV ?", ["Dodik", "Le poisson", "La pancarte"], 0],
  ["Le chef défile avec « RENDEZ-NOUS NOS CLIENTS ». Depuis la fermeture du resto, qu’est-ce qu’il réclame ?", ["Une deuxième 206", "Un congélateur municipal", "Des clients"], 2],
  ["Un autocollant sur la 206 dit « EN GRÈVE DE CUISSON ». Qu’est-ce que les manifestants ont arrêté ?", ["De cuire", "De klaxonner", "De remplir le réservoir"], 0],
  ["La manif s’arrête devant un feu rouge. Même le mégaphone s’est tu. Pourquoi le cortège attend-il ?", ["Le micro a faim", "La banderole est en panne", "Le feu est rouge"], 2],
  ["Le chien renifle la glacière. À l’intérieur : de la glace pilée et le poisson de Dodik. Qu’est-ce qui sent la marée ?", ["La glace", "Le poisson", "Le joint de portière"], 1],
  ["Le labo a étiqueté trois scellés : « thym », « romarin » et « cannabis ». Lequel contient de la weed ?", ["Le thym", "Le romarin", "Le cannabis"], 2],
  ["Le procès-verbal a trois rubriques : véhicule, conducteur, passager. Où inscrire le poisson qui n’a jamais touché au volant ?", ["Véhicule", "Passager", "Conducteur"], 1],
  ["Les agents ont saisi un ticket qui dit « Deux cafés, zéro client ». Quel chiffre inquiète le chef ?", ["Zéro client", "Deux cafés", "Le numéro de la table"], 0]
];
const MUSIC_CUES = ["police", "turbo", "god", "fish", "vomit", "bab"];
const SOUNDS = {
  pass: [[523, 0, .13, .12, "triangle"], [784, .038, .14, .10, "triangle"], [1046, .076, .21, .08, "sine"]],
  perfect: [[659, 0, .13, .13, "triangle"], [988, .045, .18, .10, "triangle"], [1318, .10, .25, .085, "sine"]],
  turbo: [[146, 0, .14, .13, "sawtooth"], [196, .07, .17, .11, "triangle"], [294, .15, .20, .09, "square"]],
  god: [[392, 0, .15, .12, "triangle"], [588, .08, .16, .11, "square"], [784, .16, .24, .10, "triangle"], [1175, .28, .32, .08, "sine"]],
  shield: [[660, 0, .12, .10, "triangle"], [880, .055, .15, .10, "sine"], [1175, .105, .20, .08, "sine"]],
  hit: [[186, 0, .13, .13, "square"], [112, .065, .24, .11, "triangle"], [66, .115, .31, .12, "sine"]],
  smash: [[115, 0, .12, .16, "square"], [193, .04, .13, .11, "sawtooth"], [82, .09, .18, .13, "sine"]],
  saved: [[392, 0, .12, .12, "triangle"], [523, .08, .18, .10, "triangle"], [784, .13, .23, .08, "sine"]]
};
const GOD_SECONDS = 8;
const GOD_SPEED = 3.35;
const GOD_IMPULSE = -440;
const GOD_CALLOUTS = ["BUS DE COMBAT", "BUTIN LÉGENDAIRE", "LLAMA TROUVÉ", "DOUBLE POMPE", "TOP 1 · ZÉRO CONTRAT"];
const GOD_COLORS = ["#fcda77", "#50edff", "#cf8cff", "#ff8fc9"];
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
  ["Bab", "ON T’AIME DDDDDDDDD, OUI DDDDD!!!!"],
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
interruptArt.src = "assets/interrupt.webp";
const INTERRUPT_SECONDS = 1.5;
const money = byId("money");
const toast = byId("toast");
const shieldOrb = byId("shield-orb");
const resumeOverlay = byId("flight-resume");
const resumeFlight = byId("resume-flight");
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
let messageAt = 0;
let messageIndex = 0;
try {
  const saved = Number(localStorage.getItem("flappy-dodik-next-message"));
  if (Number.isInteger(saved) && saved >= 0 && saved < MESSAGES.length) messageIndex = saved;
} catch {}
let toastUntil = 0;
let nextNoticeAt = 0;
let queuedStory = null;
let rareLast = false;
const SOUND_PREFERENCE = "flappy-dodik-sound";
let soundEnabled = true;
let autoplayBlocked = false;
let playAttempt = 0;
try { soundEnabled = localStorage.getItem(SOUND_PREFERENCE) !== "muted"; } catch {}
let interruptRemaining = 0;
let interruptFrame = -1;
let audioContext;
let recordKey = STORAGE_KEY;
let best = readRecord();
let challengeDay = "";
let levelId = "normal";
let policeBonus = 0;
let detained = false;
let policeQuestion;
let lastPoliceQuestion;
let policeQuestionsLeft = [];
let fishingTurn;
let babTurn;
let resumeNotice;
let resultEntry;
let publishing = false;
let rankingRequest = 0;
let leaderRequest = 0;
const selectedLevel = () => game.querySelector("input[name=level]:checked").value;
const police = byId("police");
const fishing = byId("fishing");
const bab = byId("bab");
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
let godSmashes = 0;
let deferredEncounters = [];
let encounterGap = 0;
let turboUntil = 0;
const brief = byId("brief");
byId("brief-credit").textContent = "+" + amount(MONTHLY_SALARY);
let briefSeen = false;
let briefDaily = false;
const carArt = new Image();
carArt.src = "assets/peugeot-206.webp";
let pickupRemaining = 0;
let awaitingResume = false;
const pickup = byId("pickup");
const pickupArt = byId("pickup-art").getContext("2d");
const godStatus = byId("god-status");
const storm = byId("storm");
const photo = byId("message-photo");
let hiredFor;
let precision = 0;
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

function earnings() { return score * MONTHLY_SALARY + precision * PRECISION_BONUS + policeBonus; }

async function renderRanking() {
  const request = ++rankingRequest;
  const list = byId("rank-list");
  const status = byId("rank-status");
  list.replaceChildren();
  status.hidden = false;
  status.textContent = "Chargement…";
  try {
    const rows = await leaderboardApi.list(rankingLevel.value);
    if (request !== rankingRequest) return;
    status.hidden = rows.length > 0;
    status.textContent = "Aucun score publié dans ce niveau.";
    list.replaceChildren(...rows.map((entry, index) => {
      const row = document.createElement("li");
      const place = document.createElement("span");
      place.className = "rank-place";
      place.textContent = "#" + (index + 1);
      const summary = document.createElement("span");
      summary.textContent = entry.nickname;
      const gain = document.createElement("strong");
      gain.textContent = amount(entry.amount);
      row.append(place, summary, gain);
      return row;
    }));
  } catch {
    if (request === rankingRequest) status.textContent = "Classement indisponible. Réessaie dans un instant.";
  }
}

async function refreshLeader() {
  const request = ++leaderRequest;
  const level = selectedLevel();
  const preview = byId("leader-preview");
  preview.textContent = "Meilleurs scores · " + LEVELS[level].label;
  try {
    const [leader] = await leaderboardApi.list(level, 1);
    if (leader && request === leaderRequest) preview.textContent = `${leader.nickname} · ${amount(leader.amount)}`;
  } catch {}
}

function openRanking(level) {
  rankingLevel.value = level;
  ranking.showModal();
  renderRanking();
}

rankingLevel.addEventListener("change", renderRanking);
byId("leaderboard").addEventListener("click", () => openRanking(selectedLevel()));
byId("result-board").addEventListener("click", () => openRanking(levelId));
game.querySelectorAll("input[name=level]").forEach(input => input.addEventListener("change", refreshLeader));
refreshLeader();

byId("publish-name").addEventListener("input", event => event.currentTarget.setCustomValidity(""));
byId("publish-form").addEventListener("submit", async event => {
  event.preventDefault();
  if (publishing || !resultEntry) return;
  const input = byId("publish-name");
  const entry = resultEntry;
  const nickname = input.value.trim();
  if ([...nickname].length < 2) {
    input.setCustomValidity("Choisis un pseudo d’au moins deux caractères.");
    input.reportValidity();
    return;
  }
  const status = byId("publish-status");
  const submit = byId("publish-submit");
  publishing = submit.disabled = true;
  status.hidden = false;
  status.textContent = "Publication…";
  try {
    await leaderboardApi.submit({...entry, nickname});
    try { localStorage.setItem("flappy-dodik-nickname", nickname); } catch {}
    refreshLeader();
    if (resultEntry !== entry) return;
    resultEntry = null;
    status.textContent = "Score enregistré au classement.";
    submit.hidden = input.hidden = true;
    byId("publish-label").hidden = true;
  } catch {
    if (resultEntry === entry) status.textContent = "Score non confirmé. Tu peux réessayer.";
  } finally {
    publishing = submit.disabled = false;
  }
});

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
  for (const [frequency, delay, length, volume, wave = "sine"] of notes) {
    const oscillator = audioContext.createOscillator();
    const envelope = audioContext.createGain();
    const time = now + delay;
    oscillator.type = wave;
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
    const loading = fetch(`assets/cue-${name === "god" ? "god-rush" : name}.mp3`).then(response => {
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
  if (mode === "bab") return "bab";
  if (interruptRemaining > 0) return "vomit";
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
      source.loop = next !== "fish" && next !== "vomit";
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

  if (next !== "main") {
    playAttempt++;
    soundtrack.pause();
  } else if (soundtrack.paused) {
    const attempt = ++playAttempt;
    soundtrack.play().then(() => {
      if (attempt !== playAttempt) return;
      autoplayBlocked = false;
      syncSoundButton();
    }).catch(error => {
      if (attempt !== playAttempt || error.name !== "NotAllowedError") return;
      autoplayBlocked = true;
      syncSoundButton();
    });
  }
}

function syncSoundButton() {
  sound.dataset.blocked = String(soundEnabled && autoplayBlocked);
  sound.setAttribute("aria-pressed", soundEnabled && !autoplayBlocked);
  sound.setAttribute("aria-label", soundEnabled && !autoplayBlocked ? "Couper le son" : "Activer le son");
}

function unlockSound() {
  if (!soundEnabled) return;
  syncSoundtrack();

  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio || audioContext?.state === "running") return;
  try {
    audioContext ??= new Audio();
    audioContext.resume().then(() => {
      if (!soundEnabled) return;
      MUSIC_CUES.forEach(loadCue);
      syncSoundtrack();
    }).catch(() => {});
  } catch {}
}

syncSoundButton();
syncSoundtrack();
sound.addEventListener("click", () => {
  if (soundEnabled && autoplayBlocked) {
    unlockSound();
    return;
  }
  soundEnabled = !soundEnabled;
  autoplayBlocked = false;
  try { localStorage.setItem(SOUND_PREFERENCE, soundEnabled ? "on" : "muted"); } catch {}
  syncSoundButton();
  if (soundEnabled) unlockSound();
  else syncSoundtrack();
});

function unlockOnInput(event) {
  if (!event.isTrusted || event.target.closest?.("#sound, input, select")) return;
  unlockSound();
}

game.addEventListener("pointerup", unlockOnInput);
game.addEventListener("click", unlockOnInput);
window.addEventListener("keydown", event => {
  if (!event.repeat && ["Space", "Enter", "ArrowUp"].includes(event.code)) unlockOnInput(event);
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
      obstacle.baseGap = Math.min(obstacle.baseGap ?? obstacle.gap, nextFloor - nextCeiling - 45);
      obstacle.gap = obstacle.baseGap;
      obstacle.baseCenter = reflow(obstacle.baseCenter ?? obstacle.center);
      if (obstacle.motion || obstacle.flip || obstacle.shutter) setObstacleCenter(obstacle, nextCeiling, nextFloor, playerLane(nextWidth));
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
  if (value !== "playing") shieldOrb.hidden = true;
  byId("home").hidden = value !== "home";
  hud.hidden = value !== "playing";
  pilot.hidden = value === "home";
  canvas.hidden = value === "home";
  byId("result").hidden = value !== "result";
  byId("footer-home").hidden = value !== "home";
  byId("next-offer").hidden = value === "home";
  if (value === "playing") updateNextOffer();
  if (value === "home") refreshLeader();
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
  if (mode === "playing" || mode === "crash" || mode === "police" || mode === "fishing" || mode === "bab" || !layoutReady) return;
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
  policeBonus = 0;
  detained = false;
  resultEntry = null;
  best = readRecord();
  const seed = Number(challengeDay.replaceAll("-", ""));
  offerRandom = daily ? seededRandom(seed) : Math.random;
  drawOffer = daily ? makeOfferDrawer(seededRandom(seed ^ 0x9e3779b9)) : freeOffers;
  spawned = 0;
  deferredEncounters = [];
  encounterGap = 0;
  firstItem = Math.floor(offerRandom() * 3);
  shield = false;
  deflection = undefined;
  godUntil = turboUntil = 0;
  pickupRemaining = 0;
  interruptRemaining = 0;
  interrupt.hidden = true;
  pickup.hidden = true;
  updateGodStatus();
  hiredFor = undefined;
  precision = 0;
  byId("shield-status").hidden = true;
  elapsed = accumulator = score = flash = glide = 0;
  player = { y: ceiling + (floor - ceiling) * .52, v: IMPULSE, kick: 1, angle: -.28 };
  opening = player.y - 5;
  spawnIn = 0;
  toastUntil = nextNoticeAt = 0;
  queuedStory = null;
  messageAt = 1.25;
  eventAt = 15 + Math.random() * 4;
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
  const resuming = awaitingResume;
  if (resuming) {
    awaitingResume = false;
    resumeOverlay.hidden = true;
    document.activeElement?.blur();
    accumulator = 0;
    previous = 0;
    if (resumeNotice) notice(...resumeNotice);
    resumeNotice = null;
  }
  player.v = elapsed < godUntil ? GOD_IMPULSE : elapsed < turboUntil || resuming ? TURBO_IMPULSE : IMPULSE;
  player.kick = 1;
}

game.addEventListener("pointerdown", event => {
  if (brief.open || stampBook.open || ranking.open || police.open || fishing.open || bab.open || !event.isPrimary || event.button !== 0 || event.target.closest("button, label, input, select, a")) return;
  if (mode === "home" || mode === "playing") {
    event.preventDefault();
    flap();
  }
});
resumeFlight.addEventListener("click", flap);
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
  if (brief.open || stampBook.open || ranking.open || police.open || fishing.open || bab.open || (event.code !== "Space" && event.code !== "ArrowUp") || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.target instanceof HTMLInputElement && event.target.type === "text") return;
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

function canNotify(priority = false) {
  if (!toast.hidden || elapsed < godUntil || elapsed < turboUntil || pickupRemaining) return false;
  if (!priority && elapsed < nextNoticeAt) return false;
  const lane = playerX();
  const distance = priority ? 80 : 230;
  return !obstacles.some(obstacle => (obstacle.car || obstacle.bonus || obstacle.token || obstacle.police || obstacle.fishing || obstacle.bab)
    && obstacle.x + 50 >= lane - 15 && obstacle.x + 50 < lane + distance);
}

function updateNextOffer() {
  const obstacle = obstacles.find(obstacle => !obstacle.passed);
  const next = obstacle?.variant;
  byId("next-role").textContent = next ? next.rows.join(" ") : "Aucune offre";
  byId("next-detail").textContent = next?.detail ?? "";
  game.querySelector(".offer-heading").textContent = obstacle?.flip ? "Inversion haut / bas" : obstacle?.shutter ? "Passage rétractable"
    : obstacle?.motion ? "Obstacle mobile" : "À éviter";
}

function cleared(obstacle) {
  obstacle.passed = true;
  updateNextOffer();
  if (obstacle.unpaid) return;
  score++;
  if (score === 6) unlockStamp("six");
  const close = !obstacle.deflected && obstacle.clearance <= 8;
  if (close) {
    precision++;
    unlockStamp("close");
  }
  updateRecord();
  showScore();
  const level = PHASE_MONTHS.filter(month => score >= month).length - 1;
  if (level !== phase) setPhase(level);
  const availableNotice = elapsed < messageAt && canNotify();
  if (close && availableNotice) {
    notice("Prime de justesse", "+" + amount(PRECISION_BONUS));
  } else if ((score === 1 || PHASE_MONTHS.includes(score))
      && availableNotice) {
    const headline = score === 1 ? CREDITS[0] : score === 3 || score === 12 ? CREDITS[2] : pick(CREDITS);
    notice(headline, "+" + amount(MONTHLY_SALARY));
  }
  tune(close ? SOUNDS.perfect : SOUNDS.pass);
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

function setObstacleCenter(obstacle, low, high, lane = playerX()) {
  const approach = obstacle.x - lane;
  const sweep = clamp((335 - approach) / 265, 0, 1);
  const blend = sweep * sweep * (3 - 2 * sweep);
  const tightening = obstacle.shutter ? Math.sin(Math.PI * blend) * 29 : 0;
  obstacle.gap = obstacle.baseGap - tightening;
  const lower = low + obstacle.gap / 2 + 18;
  const upper = high - obstacle.gap / 2 - 18;
  if (obstacle.flip) {
    const center = (lower + upper) / 2;
    const spread = Math.min(86, Math.max(0, (upper - lower) * .44));
    obstacle.center = center + obstacle.direction * spread * (1 - 2 * blend);
    return;
  }
  const range = Math.min(obstacle.motion, Math.max(0, (upper - lower) / 2));
  const base = clamp(obstacle.baseCenter, lower + range, upper - range);
  const phase = (elapsed - obstacle.bornAt) * 2.45;
  obstacle.center = base + range * Math.sin(phase) * obstacle.direction;
}

function spawn(speed, difficulty) {
  const number = spawned + 1;
  const itemIndex = number === 3 ? 0 : number >= 18 && (number - 18) % 7 === 0
    ? 1 + (number - 18) / 7 : -1;
  const scheduled = number === 15 && !challengeDay ? "bab" : number === 11 ? "police" : number === 6 && !challengeDay ? "fishing" : itemIndex < 0 ? "" : ["fish", "car", "token"][(firstItem + itemIndex) % 3];
  const item = !scheduled && elapsed >= godUntil && number >= encounterGap
    ? deferredEncounters.shift() ?? "" : scheduled;
  if (item === "fishing" || item === "police" || item === "bab") encounterGap = number + 3;
  const level = LEVELS[levelId];
  const flip = !item && levelId === "hard" && number >= 8 && number % 4 === 0;
  const shutter = !item && levelId === "hard" && number >= 9 && number % 4 === 1;
  const moving = !item && spawned >= level.moving && (spawned % 2 === level.moving % 2 || spawned >= level.moving + 6);
  const motionRange = moving ? Math.min(levelId === "hard" ? 65 : 50, 23 + (spawned - level.moving) * 2) : 0;
  const gap = Math.min(218 + level.gap - 63 * difficulty, floor - ceiling - 45);
  if (spawned === 5) {
    queuedStory = {
      args: ["Passe me voir. J’ai un poste pour toi.", "", false, "Le chef"],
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
    x: viewWidth + 10, baseCenter: opening, center: opening, gap, baseGap: gap, variant, passed: false,
    bornAt: elapsed, motion: motionRange, flip, shutter, direction: (flip ? Math.floor(number / 4) : spawned) % 2 ? 1 : -1,
    bonus: item === "fish", token: item === "token", car: item === "car", police: item === "police", fishing: item === "fishing", bab: item === "bab", deflected: false, clearance: Infinity
  };
  if (obstacle.motion || obstacle.flip || obstacle.shutter) setObstacleCenter(obstacle, ceiling, floor);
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
  if (active) parts.push(`GOD ×${GOD_SPEED} · ${Math.ceil(godUntil - elapsed)} s`);
  if (turbo) parts.push(`206 · ${Math.ceil(turboUntil - elapsed)} s`);
  const label = parts.join(" / ");
  if (godStatus.textContent !== label) godStatus.textContent = label;
  if (musicChanged) syncSoundtrack();
}

function collectCar() {
  turboUntil = elapsed + TURBO_SECONDS;
  player.v = clamp(player.v, TURBO_IMPULSE, -45);
  updateGodStatus();
  tune(SOUNDS.turbo);
  burst(playerX(), player.y + 12, 16, ["#ff7950", "#ffcb79", "#ffe4c1"]);
  holdPickup("car", "Peugeot 206", "+52 % de vitesse · sauts courts · 8 s");
}

function godCallout(title) {
  const panel = byId("god-callout");
  panel.textContent = title;
  panel.getAnimations().forEach(animation => animation.cancel());
  if (!motion.matches) panel.animate([
    {transform: "translateX(-10px) scale(.93)", opacity: .65},
    {transform: "translateX(0) scale(1)", opacity: 1}
  ], {duration: 220, easing: "ease-out"});
}

function collectToken() {
  turboUntil = 0;
  godSmashes = 0;
  godUntil = elapsed + GOD_SECONDS;
  player.v = -110;
  updateGodStatus();
  godCallout("LE BUS EST PARTI");
  tune(SOUNDS.god);
  burst(playerX(), player.y, 48, GOD_COLORS);
  holdPickup("token", "Fortnite · God Mode", "×3,35 · 8 s · un seul salaire");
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
  tune(SOUNDS.hit);
  startDefeat();
}

function hiringReason() {
  if (detained) return "Contrôle à L’Arbresle · Mauvaise réponse.";
  if (!hiredFor) return "Atterrissage devant le chef.";
  const title = hiredFor.rows.join(" ").toLocaleLowerCase("fr");
  return `Embauché comme ${title} · ${hiredFor.detail}`;
}

function finish() {
  toast.hidden = true;
  if (!challengeDay && score <= 500 && !resultEntry && typeof crypto.randomUUID === "function") {
    resultEntry = {id: crypto.randomUUID(), level: levelId, score, amount: earnings(), detained};
  }
  byId("publish-form").hidden = !resultEntry;
  const input = byId("publish-name");
  input.hidden = byId("publish-submit").hidden = byId("publish-label").hidden = false;
  byId("publish-status").hidden = true;
  input.setCustomValidity("");
  try { input.value = localStorage.getItem("flappy-dodik-nickname") ?? ""; } catch {}
  byId("outcome").textContent = detained ? "GARDE À VUE" : "EMBAUCHÉ !";
  byId("crash-reason").textContent = hiringReason();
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
  if (awaitingResume || pickupRemaining > 0 || interruptRemaining > 0) return;
  if (mode !== "playing") return;
  elapsed += dt;
  player.kick = Math.max(0, player.kick - dt * 7);
  flash = Math.max(0, flash - dt * 3);
  const difficulty = 1 - Math.exp(-score / 15);
  const god = elapsed < godUntil;
  const leavingGod = !god && godUntil > 0;
  const turbo = elapsed < turboUntil;
  const normalSpeed = (128 + difficulty * 85) * LEVELS[levelId].speed;
  const speedFactor = god ? GOD_SPEED : turbo ? TURBO_SPEED : 1;
  const speed = normalSpeed * speedFactor;
  if (godUntil || turboUntil || !godStatus.hidden) updateGodStatus();
  glide += speed * dt;
  spawnIn -= dt * speedFactor;
  if (spawnIn <= 0) {
    const courseDifficulty = challengeDay ? 1 - Math.exp(-Math.max(0, spawned - 2) / 15) : difficulty;
    spawn(normalSpeed, courseDifficulty);
  }

  if (leavingGod) {
    player.y = clamp(player.y, ceiling + 78, floor - 78);
    player.v = 0;
  }
  player.v = Math.min(545, player.v + (god ? 1180 : turbo ? TURBO_GRAVITY : GRAVITY) * dt);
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
    if (obstacle.motion || obstacle.flip || obstacle.shutter) setObstacleCenter(obstacle, ceiling, floor);
    const left = obstacle.x + 2;
    const right = obstacle.x + obstacleWidth - 2;
    const top = obstacle.center - obstacle.gap / 2;
    const bottom = obstacle.center + obstacle.gap / 2;
    const tokenY = obstacle.center + (obstacle.bonus ? -48 : 0);
    if (!god && obstacle.bab && Math.hypot(x - (obstacle.x + 50), player.y - obstacle.center) < 38) {
      obstacle.bab = false;
      startBab();
      return;
    }
    if (!god && obstacle.fishing && Math.hypot(x - (obstacle.x + 50), player.y - obstacle.center) < 38) {
      obstacle.fishing = false;
      startFishing();
      return;
    }
    if (!god && obstacle.police && Math.hypot(x - (obstacle.x + 50), player.y - obstacle.center) < 39) {
      obstacle.police = false;
      startInterrogation();
      return;
    }
    if (!god && obstacle.car && Math.hypot(x - (obstacle.x + 50), player.y - tokenY) < 38) {
      obstacle.car = false;
      collectCar();
      return;
    }
    if (!god && obstacle.token && Math.hypot(x - (obstacle.x + 50), player.y - tokenY) < 36) {
      obstacle.token = false;
      collectToken();
      return;
    }
    if (!god && obstacle.bonus && Math.hypot(x - (obstacle.x + 50), player.y - obstacle.center) < 33) {
      obstacle.bonus = false;
      shield = true;
      byId("shield-status").hidden = false;
      tune(SOUNDS.shield);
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
    if (!obstacle.deflected && god && left <= x + 47 && right >= x - 24) {
      obstacle.deflected = true;
      obstacle.smashed = true;
      obstacle.unpaid = godSmashes > 0;
      if (obstacle.fishing || obstacle.police || obstacle.bab) {
        deferredEncounters.push(obstacle.fishing ? "fishing" : obstacle.police ? "police" : "bab");
        obstacle.fishing = obstacle.police = obstacle.bab = false;
      }
      godSmashes++;
      godCallout(`${GOD_CALLOUTS[(godSmashes - 1) % GOD_CALLOUTS.length]} · ×${godSmashes}`);
      burst(x + 34, player.y, 34, GOD_COLORS);
      burst(x + 55, top + 8, 12, GOD_COLORS);
      burst(x + 55, bottom - 8, 12, GOD_COLORS);
      flash = .23;
      tune(SOUNDS.smash);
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
      tune(SOUNDS.saved);
      break;
    }
    if (!obstacle.passed && right < x - 31) cleared(obstacle);
  }
  while (obstacles[0]?.x < -obstacleWidth - 10) obstacles.shift();

  if (elapsed > toastUntil && !toast.hidden) toast.hidden = true;
  if (queuedStory && elapsed >= queuedStory.expires) queuedStory = null;
  if (elapsed >= messageAt && canNotify(true)) {
    const [sender, message] = MESSAGES[messageIndex];
    messageIndex = (messageIndex + 1) % MESSAGES.length;
    try { localStorage.setItem("flappy-dodik-next-message", messageIndex); } catch {}
    notice(message, "", false, sender);
    messageAt = elapsed + 13;
  } else if (queuedStory && canNotify()) {
    notice(...queuedStory.args);
    queuedStory = null;
  } else if (elapsed >= eventAt && canNotify()) {
    const alert = score >= 3 && Math.random() < .24 + difficulty * .68;
    notice(pick(alert ? ALERTS : UPDATES), "", alert);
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
  if (!policeQuestionsLeft.length) policeQuestionsLeft = [...POLICE_QUESTIONS];
  const choices = policeQuestionsLeft.filter(entry => entry !== lastPoliceQuestion);
  lastPoliceQuestion = pick(choices.length ? choices : policeQuestionsLeft);
  policeQuestionsLeft.splice(policeQuestionsLeft.indexOf(lastPoliceQuestion), 1);
  const [question, options, correct] = lastPoliceQuestion;
  policeQuestion = correct;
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
  answers.hidden = true;
  police.showModal();
  tune([[206, 0, .28, .10], [268, .18, .28, .09]]);
  setTimeout(() => {
    if (mode !== "police") return;
    answers.hidden = false;
    renderPoliceQuestion();
  }, motion.matches ? 0 : 1320);
}

function answerInterrogation(index) {
  if (mode !== "police" || byId("police-answers").hidden) return;
  if (index !== policeQuestion) {
    police.close();
    detained = true;
    tune(SOUNDS.hit);
    godUntil = turboUntil = 0;
    updateGodStatus();
    setMode("crash");
    startDefeat();
    return;
  }
  police.close();
  policeBonus = earnings();
  tune(SOUNDS.perfect);
  updateRecord();
  prepareResume(["Contrôle terminé", "+" + amount(policeBonus)]);
}

function prepareResume(notification = null) {
  setMode("playing");
  updateGodStatus();
  accumulator = 0;
  previous = 0;
  resumeNotice = notification;
  const lane = playerX();
  const gate = obstacles.find(obstacle => obstacle.x < lane + 45 && obstacle.x + obstacleWidth > lane - 45);
  player.y = clamp(gate?.center ?? player.y, ceiling + 65, floor - 45);
  player.v = player.angle = player.kick = 0;
  awaitingResume = true;
  resumeOverlay.hidden = false;
  resumeFlight.focus({preventScroll: true});
  showScore();
}

police.addEventListener("cancel", event => event.preventDefault());

function startFishing() {
  toast.hidden = true;
  setMode("fishing");
  fishing.dataset.scene = "wait";
  byId("fish-wait").hidden = false;
  byId("fish-track").hidden = byId("reel").hidden = true;
  byId("fish-result").hidden = byId("fish-return").hidden = true;
  fishing.showModal();
  const turn = {position: 0};
  fishingTurn = turn;
  const marker = byId("fish-marker");
  const started = performance.now();
  function move(now) {
    if (fishingTurn !== turn || !fishing.open) return;
    const age = now - started;
    if (age < 1050) {
      requestAnimationFrame(move);
      return;
    }
    if (fishing.dataset.scene === "wait") {
      fishing.dataset.scene = "bite";
      byId("fish-wait").hidden = true;
      byId("fish-track").hidden = byId("reel").hidden = false;
      byId("reel").focus({preventScroll: true});
      tune([[380, 0, .13, .11, "triangle"], [580, .09, .12, .09]]);
    }
    const pass = Math.max(0, age - 1050) / 1450 % 2;
    turn.position = pass <= 1 ? pass : 2 - pass;
    marker.style.left = `${turn.position * 100}%`;
    requestAnimationFrame(move);
  }
  marker.style.left = "0%";
  requestAnimationFrame(move);
}

byId("reel").addEventListener("click", () => {
  if (!fishingTurn || fishing.dataset.scene !== "bite") return;
  const caught = fishingTurn.position >= .48 && fishingTurn.position <= .74;
  fishingTurn = null;
  fishing.dataset.scene = caught ? "caught" : "missed";
  if (caught) {
    shield = true;
    byId("shield-status").hidden = false;
    tune(SOUNDS.perfect);
  } else tune(SOUNDS.hit);
  byId("fish-track").hidden = byId("reel").hidden = true;
  const result = byId("fish-result");
  result.hidden = byId("fish-return").hidden = false;
  result.textContent = caught ? "L’esturgeon de Thev absorbera le prochain contrat." : "Il est reparti avec l’appât.";
  byId("fish-return").focus({preventScroll: true});
});

byId("fish-return").addEventListener("click", () => {
  fishing.close();
  prepareResume();
});
fishing.addEventListener("cancel", event => event.preventDefault());


const BAB_BEATS = [
  {at: .39, width: .21, duration: 1830},
  {at: .64, width: .17, duration: 1550},
  {at: .48, width: .135, duration: 1300}
];

function startBab() {
  toast.hidden = true;
  setMode("bab");
  bab.dataset.outcome = "";
  byId("bab-intro").hidden = false;
  byId("bab-track").hidden = byId("bab-hit").hidden = byId("bab-return").hidden = true;
  byId("bab-feedback").textContent = "";
  bab.showModal();
  byId("bab-go").focus({preventScroll: true});
}

function babBeat(round) {
  const beat = BAB_BEATS[round];
  const track = byId("bab-track");
  const marker = byId("bab-marker");
  const turn = {round, started: performance.now(), ...beat};
  babTurn = turn;
  track.style.setProperty("--target-left", `${(beat.at - beat.width / 2) * 100}%`);
  track.style.setProperty("--target-width", `${beat.width * 100}%`);
  marker.style.left = "0%";
  byId("bab-count").textContent = `Temps ${round + 1} / ${BAB_BEATS.length}`;
  function move(now) {
    if (babTurn !== turn || !bab.open) return;
    const position = Math.max(0, now - turn.started) / turn.duration;
    if (position > turn.at + turn.width / 2) {
      finishBab(false, "Trop tard. Bab rembobine.");
      return;
    }
    marker.style.left = `${position * 100}%`;
    requestAnimationFrame(move);
  }
  requestAnimationFrame(move);
}

function finishBab(won, message) {
  babTurn = null;
  bab.dataset.outcome = won ? "win" : "miss";
  byId("bab-track").hidden = byId("bab-hit").hidden = true;
  byId("bab-feedback").textContent = message;
  byId("bab-return").hidden = false;
  if (won) {
    shield = true;
    byId("shield-status").hidden = false;
  }
  tune(won ? SOUNDS.perfect : SOUNDS.hit);
  byId("bab-return").focus({preventScroll: true});
}

byId("bab-go").addEventListener("click", () => {
  byId("bab-intro").hidden = true;
  byId("bab-track").hidden = byId("bab-hit").hidden = false;
  byId("bab-hit").focus({preventScroll: true});
  babBeat(0);
});

byId("bab-hit").addEventListener("click", () => {
  if (!babTurn) return;
  const {round, at, width, started, duration} = babTurn;
  const position = (performance.now() - started) / duration;
  if (Math.abs(position - at) > width / 2) {
    finishBab(false, position < at ? "Trop tôt. Bab rembobine." : "Trop tard. Bab rembobine.");
  } else if (round + 1 === BAB_BEATS.length) {
    finishBab(true, "Kama validé. Bab t’offre un bouclier.");
  } else {
    tune(SOUNDS.pass);
    byId("bab-feedback").textContent = "Bien calé.";
    babBeat(round + 1);
  }
});

byId("bab-return").addEventListener("click", () => {
  bab.close();
  prepareResume();
});
bab.addEventListener("cancel", event => event.preventDefault());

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

function drawFishingToken(x, y, animate) {
  drawItemBrackets(x, y, "#8ee4b5");
  ctx.save();
  ctx.translate(x - 34, y - 25);
  ctx.fillStyle = "#091d26";
  ctx.fillRect(4, 0, 60, 53);
  ctx.fillRect(0, 5, 68, 43);
  ctx.fillStyle = "#83cea7";
  ctx.fillRect(4, 3, 60, 47);
  ctx.fillStyle = "#173f42";
  ctx.fillRect(6, 5, 56, 35);
  ctx.fillStyle = "#245d70";
  ctx.fillRect(6, 27, 56, 13);
  ctx.fillStyle = "#63c0d0";
  ctx.fillRect(9, 29, 13, 2);
  ctx.fillRect(14, 35, 13, 2);
  ctx.fillRect(39, 36, 15, 2);
  const ripple = animate ? Math.floor(elapsed * 6) % 4 : 0;
  ctx.fillRect(36 + ripple, 31, 24 - ripple * 2, 2);

  // The rod arcs toward its bobber in stepped two-pixel segments.
  const rod = [[12, 27, 8], [17, 22, 7], [22, 17, 7], [27, 13, 7], [32, 10, 7], [37, 8, 8], [44, 9, 6], [48, 11, 4]];
  ctx.fillStyle = "#102029";
  for (const [px, py, width] of rod) ctx.fillRect(px - 1, py - 1, width + 2, 6);
  ctx.fillStyle = "#edb365";
  for (const [px, py, width] of rod) ctx.fillRect(px, py, width, 3);
  ctx.fillStyle = "#ffe5a1";
  ctx.fillRect(29, 13, 5, 1);
  ctx.fillRect(37, 8, 8, 1);
  ctx.fillStyle = "#ddf8e0";
  ctx.fillRect(50, 13, 1, 13);
  ctx.fillRect(49, 26, 4, 2);
  ctx.fillStyle = "#b06342";
  ctx.fillRect(10, 29, 7, 4);
  ctx.fillStyle = "#153040";
  ctx.fillRect(16, 23, 8, 8);
  ctx.fillStyle = "#f3ca74";
  ctx.fillRect(18, 24, 4, 5);
  ctx.fillStyle = "#f26b5e";
  ctx.fillRect(47, 28, 8, 4);
  ctx.fillStyle = "#fff2bc";
  ctx.fillRect(44, 25, 2, 3);
  ctx.fillRect(56, 24 + ripple % 2, 2, 3);

  ctx.fillStyle = "#102a2e";
  ctx.fillRect(6, 40, 56, 9);
  ctx.fillStyle = "#fce0a4";
  ctx.font = "700 10px Barlow Semi Condensed, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("PÊCHE · THEV", 34, 45);
  ctx.restore();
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
  shieldOrb.hidden = !shield || mode !== "playing";
  if (!shieldOrb.hidden) {
    shieldOrb.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${surfaceScale})`;
  }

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
    if (obstacle.bab) {
      const px = Math.round(obstacle.x + 50);
      const py = Math.round(obstacle.center);
      drawItemBrackets(px, py, "#f5b667");
      ctx.fillStyle = "#192032";
      ctx.fillRect(px - 27, py - 17, 54, 35);
      ctx.fillStyle = "#ad684a";
      ctx.fillRect(px - 23, py - 12, 46, 22);
      ctx.fillStyle = "#fdc57b";
      ctx.fillRect(px - 9, py - 16, 18, 3);
      ctx.fillStyle = "#21253b";
      ctx.fillRect(px - 19, py - 8, 14, 14);
      ctx.fillRect(px + 5, py - 8, 14, 14);
      ctx.fillStyle = "#9ce3ad";
      ctx.fillRect(px - 3, py - 5, 6, 3);
      ctx.fillStyle = "#fce0a4";
      ctx.font = "700 12px Barlow Semi Condensed, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("KAMAS · BAB", px, py + 25);
    }
    if (obstacle.fishing) drawFishingToken(Math.round(obstacle.x + 50), Math.round(obstacle.center), animate);
    if (obstacle.police) {
      const px = Math.round(obstacle.x + 50);
      const py = Math.round(obstacle.center);
      drawItemBrackets(px, py, "#a9c9ff");
      ctx.fillStyle = "#0e1c32";
      ctx.fillRect(px - 25, py - 18, 50, 34);
      ctx.fillStyle = "#344d77";
      ctx.fillRect(px - 18, py - 13, 36, 24);
      ctx.fillStyle = "#cfdaea";
      ctx.fillRect(px - 14, py - 11, 28, 4);
      ctx.fillStyle = "#ffcc7b";
      ctx.fillRect(px - 7, py - 5, 14, 11);
      ctx.fillRect(px - 4, py + 6, 8, 3);
      ctx.fillStyle = "#fff4d9";
      ctx.fillRect(px - 2, py - 4, 4, 9);
      ctx.fillRect(px - 5, py - 1, 10, 3);
      ctx.fillStyle = "#7ec2ff";
      ctx.fillRect(px - 27, py - 17, 7, 5);
      ctx.fillStyle = "#ff8e83";
      ctx.fillRect(px + 20, py - 17, 7, 5);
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
    if (age > 2.2 && age < 5) {
      const dropX = Math.round(viewWidth * .78 - (age - 2.2) * 55);
      const dropY = Math.round(ceiling + 35 + (age - 2.2) * 38);
      ctx.fillStyle = "#ffda8b";
      ctx.fillRect(dropX - 10, dropY - 30, 28, 12);
      ctx.fillRect(dropX - 6, dropY - 34, 20, 4);
      ctx.fillRect(dropX - 3, dropY - 18, 2, 15);
      ctx.fillRect(dropX + 10, dropY - 18, 2, 15);
      ctx.fillStyle = "#4255d4";
      ctx.fillRect(dropX - 7, dropY - 4, 22, 16);
      ctx.fillStyle = "#8ff1ff";
      ctx.fillRect(dropX - 1, dropY - 4, 10, 4);
    }
    for (let i = 0; i < 28; i++) {
      const sparkX = viewWidth - (elapsed * (440 + i * 24) + i * 113) % viewWidth;
      const sparkY = ceiling + (i * 73 + 12) % (floor - ceiling);
      ctx.fillStyle = i % 3 ? "#b894ff88" : "#7ce6ff99";
      ctx.fillRect(Math.round(sparkX), Math.round(sparkY), 16 + i % 5 * 9, i % 3 ? 2 : 3);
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

function startDefeat() {
  tune([[392, 0, .13, .13, "triangle"], [294, .12, .17, .11, "triangle"], [196, .27, .33, .10, "triangle"]]);
  if (!interruptArt.naturalWidth) {
    finish();
    return;
  }
  interruptRemaining = INTERRUPT_SECONDS;
  interruptFrame = -1;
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
      finish();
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
  if (awaitingResume) {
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
