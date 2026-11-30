"use strict";

const MONTHLY_SALARY = 1400;
const GRAVITY = 960;
const IMPULSE = -315;
const STEP = 1 / 120;
const PHASE_MONTHS = [0, 3, 7, 12];
const PHASE_NAMES = ["Restaurant fermé", "Liquidation en cours", "Dossier toujours en cours", "Matériel en vente"];
const CREDITS = ["Salaire versé", "Nouveau mois validé", "La liquidation continue", "Personne n’a posé de question"];
const UPDATES = ["Aucun mail depuis 23 jours", "Le mandataire existe toujours", "Situation inchangée", "Dossier toujours en cours"];
const ALERTS = ["Quelqu’un a consulté ton LinkedIn", "Ton CV a été transmis", "Un restaurateur veut te parler", "Appel manqué — RH", "Entretien demain 9 h"];
const STORAGE_KEY = "flappy-dodik-record";
const currency = new Intl.NumberFormat("fr-FR");
const amount = value => currency.format(value) + "\u00a0€";
const duration = value => value + " mois sans travailler";
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const pick = values => values[Math.floor(Math.random() * values.length)];

const byId = id => document.getElementById(id);
const game = byId("game");
const canvas = byId("flight");
const ctx = canvas.getContext("2d");
const start = byId("start");
const hud = byId("hud");
const topBar = game.querySelector(".top");
const footer = game.querySelector(".bottom");
const again = byId("again");
const sound = byId("sound");
const money = byId("money");
const toast = byId("toast");
const room = game.querySelector(".kitchen");
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const sprite = byId("home").querySelector("img");

let viewWidth, viewHeight, surfaceScale, pixelRatio, ceiling, floor;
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
let toastUntil = 0;
let crashedAt = 0;
let rareLast = false;
let soundEnabled = false;
let audioContext;
let best = readRecord();

function readRecord() {
  const clean = number => Number.isSafeInteger(number) && number >= 0 ? number : 0;
  try {
    const record = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return { amount: clean(record?.amount), months: clean(record?.months), score: clean(record?.score) };
  } catch {
    return { amount: 0, months: 0, score: 0 };
  }
}

function updateRecord() {
  if (score <= best.months && score <= best.score && score * MONTHLY_SALARY <= best.amount) return;
  best = {
    amount: Math.max(best.amount, score * MONTHLY_SALARY),
    months: Math.max(best.months, score),
    score: Math.max(best.score, score)
  };
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(best)); } catch {}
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

sound.addEventListener("click", () => {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  try {
    audioContext ??= new Audio();
    soundEnabled = !soundEnabled;
    sound.setAttribute("aria-pressed", soundEnabled);
    sound.setAttribute("aria-label", soundEnabled ? "Couper le son" : "Activer le son");
    if (soundEnabled) audioContext.resume().then(() => tune([[520, 0, .13, .08]])).catch(() => {});
  } catch {}
});

function resize() {
  const bounds = game.getBoundingClientRect();
  const oldCeiling = ceiling;
  const oldRange = floor - ceiling;
  const oldWidth = viewWidth;
  surfaceScale = Math.min(bounds.width / 400, bounds.height / 500);
  viewWidth = bounds.width / surfaceScale;
  viewHeight = bounds.height / surfaceScale;
  pixelRatio = Math.min(window.devicePixelRatio || 1, 2.5);
  canvas.width = Math.round(bounds.width * pixelRatio);
  canvas.height = Math.round(bounds.height * pixelRatio);
  const safeTop = topBar.offsetTop;
  const safeBottom = parseFloat(getComputedStyle(footer).bottom);
  ceiling = (safeTop + 136) / surfaceScale;
  floor = viewHeight - (safeBottom + 31) / surfaceScale;
  if (player && oldRange && mode !== "home") {
    const reflow = y => ceiling + (y - oldCeiling) / oldRange * (floor - ceiling);
    player.y = clamp(reflow(player.y), ceiling + 20, floor - 20);
    const shift = playerX() - Math.min(115, oldWidth * .26);
    for (const obstacle of obstacles) {
      obstacle.x += shift;
      obstacle.center = clamp(reflow(obstacle.center),
        ceiling + obstacle.gap / 2 + 18, floor - obstacle.gap / 2 - 18);
    }
    opening = reflow(opening);
  }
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
  byId("result").hidden = value !== "result";
  byId("footer-label").textContent = value === "home" ? "Évitez le retour à l’emploi." : "Meilleur encaissement";
  byId("footer-value").textContent = value === "home" ? "" : amount(best.amount);
}

function showScore() {
  money.textContent = amount(score * MONTHLY_SALARY);
  byId("duration").textContent = duration(score);
  byId("footer-value").textContent = amount(best.amount);
  if (score && !motion.matches && money.animate) {
    money.animate([{ transform: "scale(1.09)", color: "#f7c66b" }, { transform: "scale(1)", color: "#fff3d4" }],
      { duration: 280, easing: "ease-out" });
  }
}

function play() {
  if (mode === "playing" || mode === "crash") return;
  if (!sprite.naturalWidth) {
    sprite.addEventListener("load", play, { once: true });
    return;
  }
  game.setAttribute("data-assets-ready", "");
  elapsed = accumulator = score = flash = glide = 0;
  player = { y: ceiling + (floor - ceiling) * .52, v: IMPULSE, kick: 1, angle: -.28 };
  opening = player.y - 5;
  spawnIn = 0;
  toastUntil = 0;
  eventAt = 12 + Math.random() * 5;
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
  if (mode !== "playing") {
    play();
    return;
  }
  player.v = IMPULSE;
  player.kick = 1;
}

game.addEventListener("pointerdown", event => {
  if (!event.isPrimary || event.button !== 0 || event.target.closest("button")) return;
  if (mode === "home" || mode === "playing") {
    event.preventDefault();
    flap();
  }
});
start.addEventListener("click", play);
again.addEventListener("click", play);
window.addEventListener("keydown", event => {
  if ((event.code !== "Space" && event.code !== "ArrowUp") || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.code === "Space" && (event.target === sound || (mode !== "playing" && event.target instanceof HTMLButtonElement))) return;
  event.preventDefault();
  if (!event.repeat) flap();
});

function playerX() { return Math.min(115, viewWidth * .26); }

function notice(message, credit = "", alert = false) {
  byId("notice").textContent = message;
  byId("credit").textContent = credit;
  toast.dataset.alert = alert;
  toast.hidden = false;
  toastUntil = elapsed + 1.65;
}

function cleared(obstacle) {
  obstacle.passed = true;
  score++;
  updateRecord();
  showScore();
  const level = PHASE_MONTHS.filter(month => score >= month).length - 1;
  if (level !== phase) setPhase(level);
  if (score === 1 || score % 4 === 0 || PHASE_MONTHS.includes(score)) {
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

function spawn(speed, difficulty) {
  const gap = Math.min(218 - 63 * difficulty, floor - ceiling - 45);
  const swing = 70 + 27 * difficulty;
  const first = elapsed < STEP * 2;
  const offset = first ? 0 : (Math.random() - .5) * 2 * swing;
  opening = clamp(opening + offset, ceiling + gap / 2 + 20, floor - gap / 2 - 20);
  const late = score >= 2 && !rareLast && Math.random() < .045 + difficulty * .3;
  const variant = first ? OFFICE[0] : pick(late ? CONTACTS : OFFICE);
  rareLast = late;
  obstacles.push({ x: viewWidth + 10, center: opening, gap, variant, passed: false });
  // Distance sets the spacing even as the horizontal speed increases.
  spawnIn = (292 - difficulty * 44) / speed;
}

function crash() {
  setMode("crash");
  toast.hidden = true;
  flash = 1;
  crashedAt = elapsed;
  tune([[180, 0, .2, .11], [105, .055, .23, .09]]);
}

function finish() {
  byId("total").textContent = amount(score * MONTHLY_SALARY);
  byId("months").textContent = duration(score);
  byId("record").textContent = amount(best.amount);
  setMode("result");
  if (matchMedia("(pointer: fine)").matches) again.focus({ preventScroll: true });
}

function update(dt) {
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
  const speed = 146 + difficulty * 91;
  glide += speed * dt;
  spawnIn -= dt;
  if (spawnIn <= 0) spawn(speed, difficulty);

  player.v = Math.min(545, player.v + GRAVITY * dt);
  player.y += player.v * dt;
  player.angle += (clamp(player.v / 660, -.39, .87) - player.angle) * Math.min(1, dt * 14);

  if (player.y - 17 < ceiling || player.y + 18 > floor) {
    crash();
    return;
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
    const left = obstacle.x + 2;
    const right = obstacle.x + obstacleWidth - 2;
    const top = obstacle.center - obstacle.gap / 2;
    const bottom = obstacle.center + obstacle.gap / 2;
    if (hits(headX, headY, 14, left, right, top, bottom)
        || hits(fishX - 18 * cos, fishY - 18 * sin, 9, left, right, top, bottom)
        || hits(fishX + 18 * cos, fishY + 18 * sin, 9, left, right, top, bottom)) {
      crash();
      return;
    }
    if (!obstacle.passed && right < x - 31) cleared(obstacle);
  }
  while (obstacles[0]?.x < -obstacleWidth - 10) obstacles.shift();

  if (elapsed > toastUntil && !toast.hidden) toast.hidden = true;
  if (elapsed >= eventAt && elapsed > toastUntil + 2) {
    const alert = score >= 3 && Math.random() < .24 + difficulty * .68;
    notice(pick(alert ? ALERTS : UPDATES), "", alert);
    eventAt = elapsed + 16 + Math.random() * 17 - difficulty * 5;
  }

  for (const particle of particles) {
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.life -= dt;
  }
  particles = particles.filter(particle => particle.life > 0);
}

function hits(x, y, radius, left, right, top, bottom) {
  const dx = x - clamp(x, left, right);
  // A center outside the gap is already vertically inside an obstacle.
  if (y < top || y > bottom) return Math.abs(dx) < radius;
  const edgeDistance = Math.min(y - top, bottom - y);
  return dx * dx + edgeDistance * edgeDistance < radius * radius;
}

function draw() {
  ctx.setTransform(pixelRatio * surfaceScale, 0, 0, pixelRatio * surfaceScale, 0, 0);
  ctx.clearRect(0, 0, viewWidth + 1, viewHeight + 1);
  if (mode === "home") return;
  const animate = !motion.matches;
  if (animate && mode === "playing") {
    const nextDrift = Math.round(Math.sin(glide / 1000) * -6);
    if (nextDrift !== drift) {
      drift = nextDrift;
      room.style.setProperty("--drift", drift + "px");
    }
  }
  ctx.save();
  if (flash && animate) ctx.translate(Math.sin(flash * 62) * flash * 5, Math.cos(flash * 45) * flash * 3);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, ceiling, viewWidth, floor - ceiling);
  ctx.clip();
  if (phase >= 2 && animate) {
    ctx.fillStyle = "rgba(233, 220, 180, .25)";
    for (let i = 0; i < 9; i++) {
      const x = viewWidth - (elapsed * (3 + i % 4) + i * 149) % viewWidth;
      const y = ceiling + (i * 127 + elapsed * 6) % (floor - ceiling);
      ctx.fillRect(x, y, i % 3 ? 1 : 2, i % 3 ? 1 : 2);
    }
  }
  const length = Math.ceil(viewHeight / 100) * 100;
  for (const obstacle of obstacles) {
    if (obstacle.x > viewWidth + 8) continue;
    drawOfficeObject(ctx, obstacle.x, Math.round(obstacle.center - obstacle.gap / 2), true, obstacle.variant, length);
    drawOfficeObject(ctx, obstacle.x, Math.round(obstacle.center + obstacle.gap / 2), false, obstacle.variant, length);
  }
  ctx.restore();
  ctx.strokeStyle = "#f4d39655";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, Math.round(ceiling) + .5);
  ctx.lineTo(viewWidth, Math.round(ceiling) + .5);
  ctx.moveTo(0, Math.round(floor) + .5);
  ctx.lineTo(viewWidth, Math.round(floor) + .5);
  ctx.stroke();

  for (const particle of particles) {
    ctx.fillStyle = "#ffd282";
    ctx.globalAlpha = Math.min(1, particle.life * 3);
    ctx.fillRect(particle.x, particle.y, 3, 3);
  }
  ctx.globalAlpha = 1;
  ctx.translate(playerX(), player.y);
  ctx.rotate(player.angle);
  const squash = animate ? player.kick * .05 : 0;
  ctx.scale(1 - squash, 1 + squash);
  ctx.shadowColor = "#070b0bd9";
  ctx.shadowOffsetY = 4;
  ctx.shadowBlur = 7;
  ctx.drawImage(sprite, -34, -35, 68, 70);
  ctx.restore();
}

function loop(now) {
  const dt = previous ? Math.min((now - previous) / 1000, .05) : 0;
  previous = now;
  if (mode === "playing" || mode === "crash") {
    accumulator += dt;
    while (accumulator >= STEP) {
      accumulator -= STEP;
      update(STEP);
    }
    draw();
  } else if (mode === "result" && flash) {
    flash = 0;
    draw();
  }
  requestAnimationFrame(loop);
}

window.addEventListener("resize", () => {
  resize();
  draw();
});
document.addEventListener("visibilitychange", () => {
  previous = 0;
  accumulator = 0;
});
resize();
requestAnimationFrame(loop);
