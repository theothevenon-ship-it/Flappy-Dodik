"use strict";

const dash = byId("dash");
const messageGame = byId("message-game");
const DASH_HAZARDS = [{x: 400, w: 26}, {x: 625, w: 43}, {x: 860, w: 34}, {x: 1060, w: 52}];
const dashCtx = byId("dash-course").getContext("2d");
let dashRun;
let gearshift;
const gearPanel = byId("gearshift");

function challengeShield() {
  shield = true;
  byId("shield-status").hidden = false;
}

function endChallenge(dialog) {
  dialog.close();
  prepareResume();
}

function challengeFrames(dialog, update) {
  let previous;
  function tick(now) {
    if (!dialog.open) return;
    const dt = document.hidden || previous === undefined ? 0 : Math.min(.035, (now - previous) / 1000);
    previous = now;
    if (update(dt)) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

function startFishing() {
  toast.hidden = true;
  setMode("fishing");
  fishing.dataset.scene = "wait";
  byId("fish-wait").hidden = false;
  byId("fish-track").hidden = byId("reel").hidden = true;
  byId("fish-result").hidden = byId("fish-return").hidden = true;
  fishing.showModal();
  let age = 0, distance = 0, tension = .16, held = false;
  const reel = byId("reel");
  const release = () => { held = false; reel.setAttribute("aria-pressed", "false"); };
  const hold = () => { held = true; reel.setAttribute("aria-pressed", "true"); };
  reel.onpointerdown = e => { reel.setPointerCapture(e.pointerId); hold(); };
  reel.onpointerup = reel.onpointercancel = reel.onlostpointercapture = release;
  reel.onkeydown = e => { if (e.code === "Space" || e.code === "Enter") { e.preventDefault(); hold(); } };
  reel.onkeyup = e => { if (e.code === "Space" || e.code === "Enter") { e.preventDefault(); release(); } };
  reel.onblur = release;
  challengeFrames(fishing, dt => {
    age += dt;
    if (age < 1) return true;
    if (fishing.dataset.scene === "wait") {
      fishing.dataset.scene = "bite";
      byId("fish-wait").hidden = true;
      byId("fish-track").hidden = reel.hidden = false;
      reel.focus({preventScroll: true});
    }
    const fighting = age > 2.45 && age < 3.25 || age > 4.65 && age < 5.55;
    fishing.dataset.pull = String(fighting);
    tension = clamp(tension + (held ? fighting ? .87 : .39 : fighting ? -.29 : -.6) * dt, 0, 1);
    distance = clamp(distance + (held ? fighting ? .15 : .31 : fighting ? -.045 : 0) * dt, 0, 1);
    byId("fish-tension").value = tension;
    byId("fish-distance").value = distance;
    byId("fish-instruction").textContent = fighting ? "Il tire ! Relâche si la ligne rougit." : "Maintiens pour mouliner, relâche pour détendre.";
    const caught = distance >= 1;
    if (!caught && tension < 1 && age < 10) return true;
    release();
    fishing.dataset.scene = caught ? "caught" : "missed";
    byId("fish-track").hidden = reel.hidden = true;
    const result = byId("fish-result");
    result.hidden = byId("fish-return").hidden = false;
    result.textContent = caught ? "L’esturgeon absorbera le prochain contrat." : tension >= 1 ? "La ligne a cassé !" : "L’esturgeon a repris le large.";
    if (caught) challengeShield();
    tune(caught ? SOUNDS.perfect : SOUNDS.hit);
    byId("fish-return").focus({preventScroll: true});
    return false;
  });
}
byId("fish-return").onclick = () => endChallenge(fishing);
fishing.oncancel = e => e.preventDefault();

function startBab() {
  toast.hidden = true;
  setMode("bab");
  bab.dataset.outcome = "";
  byId("bab-intro").hidden = false;
  byId("bab-track").hidden = byId("bab-return").hidden = true;
  byId("bab-feedback").textContent = "";
  bab.showModal();
}

byId("bab-go").onclick = () => {
  byId("bab-intro").hidden = true;
  byId("bab-track").hidden = false;
  const table = byId("bab-table");
  table.focus({preventScroll: true});
  let age = 0, control = 0, stress = 0;
  function aim(e) {
    const rect = table.getBoundingClientRect();
    control = clamp((e.clientX - rect.left) / rect.width * 2 - 1, -1, 1);
  }
  table.onpointerdown = e => { table.setPointerCapture(e.pointerId); aim(e); };
  table.onpointermove = e => { if (table.hasPointerCapture(e.pointerId)) aim(e); };
  table.onkeydown = e => {
    if (e.code !== "ArrowLeft" && e.code !== "ArrowRight") return;
    e.preventDefault();
    control = clamp(control + (e.code === "ArrowLeft" ? -.14 : .14), -1, 1);
  };
  challengeFrames(bab, dt => {
    age += dt;
    const tilt = Math.sin(age * 5.1) * (.36 + age * .09) + Math.sin(age * 9) * .12;
    const slip = clamp(tilt + control, -1, 1);
    stress = clamp(stress + (Math.abs(slip) > .35 ? 1.2 : -.28) * dt, 0, 1);
    table.style.setProperty("--slip", `${slip * 44}%`);
    table.style.setProperty("--tilt", `${tilt * 13}deg`);
    byId("bab-count").textContent = `${Math.max(0, 3 - age).toFixed(1)} s`;
    byId("bab-stress").value = stress;
    if (stress < 1 && age < 3) return true;
    const won = stress < 1;
    bab.dataset.outcome = won ? "win" : "miss";
    byId("bab-track").hidden = true;
    byId("bab-feedback").textContent = won ? "VALIDÉ · Bab t’offre un bouclier." : "À REFAIRE · Tout est tombé par terre.";
    byId("bab-return").hidden = false;
    if (won) challengeShield();
    tune(won ? SOUNDS.perfect : SOUNDS.hit);
    byId("bab-return").focus({preventScroll: true});
    return false;
  });
};
byId("bab-return").onclick = () => endChallenge(bab);
bab.oncancel = e => e.preventDefault();

function drawPoliceEvidence(scene) {
  const evidence = byId("police-evidence");
  evidence.setAttribute("aria-label", {
    driver: "206 à l’arrêt. Un poisson dépasse côté conducteur. Banderole sur le capot.",
    placard: "Un poisson sur la place. Feu rouge. La pancarte dit Plus de frites.",
    crate: "Le poisson est dans la glacière bleue. Le mégaphone est par terre."
  }[scene]);
  const view = evidence.getContext("2d");
  const rect = (color,x,y,w,h) => { view.fillStyle=color; view.fillRect(x,y,w,h); };
  const label = (content,x,y,color="#ffe6aa") => {
    view.fillStyle=color;
    view.font="bold 9px monospace";
    view.fillText(content,x,y);
  };
  rect("#142c43",0,0,240,90);
  rect("#38526b",0,54,240,36);
  rect("#798174",0,56,240,3);
  view.imageSmoothingEnabled=false;
  if (scene === "driver") {
    if (carArt.naturalWidth) view.drawImage(carArt,30,19,145,67);
    else rect("#aeacad",39,46,129,25);
    drawFish(96,36,false,view);
    rect("#efd096",144,38,77,16);
    label("EN GRÈVE",150,49,"#332838");
  } else if (scene === "placard") {
    rect("#f3d9a0",24,15,101,32);
    label("PLUS DE FRITES",30,34,"#47322f");
    rect("#b28d59",66,47,5,30);
    rect("#202b3e",202,12,17,46);
    rect("#ff675e",207,17,7,8);
    drawFish(159,64,false,view);
  } else {
    rect("#367ab5",78,30,77,50);
    rect("#a9e3ed",70,22,93,13);
    drawFish(115,45,false,view);
    rect("#e59171",26,60,21,11);
    rect("#f4bd9b",24,56,7,20);
    rect("#bd7154",40,68,5,13);
  }
}

function startGearshift() {
  gearshift = {round: 0, from: elapsed + .45, surge: 0, stall: 0};
  gearPanel.hidden = false;
  byId("gear-lever").textContent = "RAPPORT 1 · G";
  byId("gear-marker").style.left = "0%";
}
function gearMultiplier() {
  if (!gearshift) return 1;
  return elapsed < gearshift.stall ? .55 : elapsed < gearshift.surge ? 1.22 : 1;
}
function updateGearshift(turbo) {
  gearPanel.hidden = !turbo || !gearshift;
  if (gearPanel.hidden || gearshift.round >= 2) return;
  const progress = clamp((elapsed - gearshift.from) / 1.3, 0, 1);
  byId("gear-marker").style.left = `${progress * 100}%`;
  if (progress === 1) shiftGear();
}
function shiftGear() {
  if (mode !== "playing" || !gearshift || !turboUntil || pickupRemaining || awaitingResume || gearshift.round >= 2 || elapsed < gearshift.from) return;
  const progress = (elapsed - gearshift.from) / 1.3;
  const good = progress >= .53 && progress <= .74;
  gearshift.round++;
  gearshift.from = elapsed + .27;
  if (good) gearshift.surge = elapsed + 1.2;
  else gearshift.stall = elapsed + .5;
  byId("gear-lever").textContent = gearshift.round === 2 ? good ? "206 · BON RAPPORT" : "206 · ÇA BROUTE" : good ? "RAPPORT 2" : "ÇA BROUTE · RAPPORT 2";
  tune(good ? SOUNDS.pass : SOUNDS.hit);
}
byId("gear-lever").onclick = shiftGear;
window.addEventListener("keydown", e => {
  if (e.code === "KeyG" && !e.repeat && !gearPanel.hidden && !e.target.matches?.("input,textarea")) shiftGear();
});

function drawDashCourse() {
  const c = dashCtx;
  const {distance, height} = dashRun;
  c.fillStyle = "#132736"; c.fillRect(0,0,360,144);
  c.fillStyle = "#24424b";
  for (let x = -(distance * .36 % 100); x < 360; x += 100) {
    c.fillRect(x,38,77,5);
    c.fillRect(x + 13,43,20,20);
    c.fillRect(x + 42,46,16,14);
  }
  c.fillStyle = "#254050";
  for (let x = -(distance % 24); x < 360; x += 24) c.fillRect(x,0,1,118);
  for (let y = 18; y < 120; y += 24) c.fillRect(0,y,360,1);
  c.fillStyle = "#f4ce79"; c.fillRect(0,119,360,3);
  c.fillStyle = "#375f69"; c.fillRect(0,122,360,22);
  for (const hazard of DASH_HAZARDS) {
    const x = hazard.x - distance;
    c.fillStyle = "#d28455"; c.fillRect(x,95,hazard.w,24);
    c.fillStyle = "#f8b679"; c.fillRect(x+3,98,hazard.w-6,3);
  }
  c.save();
  c.translate(58,103-height);
  if (!motion.matches) c.rotate(height * .016);
  c.fillStyle = "#10242a"; c.fillRect(-15,-15,30,30);
  c.fillStyle = "#70e7c2"; c.strokeRect(-15,-15,30,30);
  c.imageSmoothingEnabled=false;
  if (pilot.complete && pilot.naturalWidth) c.drawImage(pilot,-13,-13,26,26);
  c.restore();
  byId("dash-progress").value = distance / 1190;
}

function startDash() {
  toast.hidden = true;
  turboUntil = 0;
  setMode("dash");
  updateTurboStatus();
  updateGearshift(false);
  dashRun = {distance: 0, height: 0, velocity: 0, running: false};
  byId("dash-go").hidden = false;
  byId("dash-jump").hidden = byId("dash-return").hidden = true;
  byId("dash-status").textContent = "Saute par-dessus quatre caisses. Tape ou appuie sur Espace.";
  dash.showModal();
  drawDashCourse();
}
byId("dash-go").onclick = () => {
  dashRun.running = true;
  byId("dash-go").hidden = true;
  byId("dash-jump").hidden = false;
  byId("dash-jump").focus({preventScroll: true});
  challengeFrames(dash, dt => {
    const run = dashRun;
    run.distance += 200 * dt;
    if (run.height || run.velocity) {
      run.velocity -= 770 * dt;
      run.height = Math.max(0, run.height + run.velocity * dt);
      if (!run.height) run.velocity = 0;
    }
    drawDashCourse();
    const collision = DASH_HAZARDS.some(h => h.x - run.distance < 69 && h.x + h.w - run.distance > 47 && run.height < 23);
    const won = run.distance >= 1190;
    if (!collision && !won) return true;
    run.running = false;
    byId("dash-jump").hidden = true;
    byId("dash-return").hidden = false;
    byId("dash-status").textContent = won ? "Sprint réussi · Poisson bouclier." : "Dans les caisses. Reprends le vol.";
    if (won) challengeShield();
    tune(won ? SOUNDS.perfect : SOUNDS.hit);
    byId("dash-return").focus({preventScroll: true});
    return false;
  });
};
function dashJump() {
  if (!dashRun?.running || dashRun.height || dashRun.velocity) return;
  dashRun.velocity = 305;
  tune([[330, 0, .09, .08, "triangle"]]);
}
byId("dash-jump").onclick = dashJump;
byId("dash-course").onpointerdown = dashJump;
dash.addEventListener("keydown", e => {
  if (dashRun?.running && (e.code === "Space" || e.code === "ArrowUp") && !e.repeat) {
    e.preventDefault();
    dashJump();
  }
});
byId("dash-return").onclick = () => endChallenge(dash);
dash.oncancel = e => e.preventDefault();

function openMessageGame() {
  if (mode !== "playing" || toast.hidden) return;
  const carla = byId("sender").textContent === "Carla";
  toast.hidden = true;
  setMode("message");
  messageGame.dataset.kind = carla ? "carla" : "thib";
  byId("message-game-title").textContent = carla ? "La photo de Carla" : "Le vocal de Thib";
  byId("carla-detective").hidden = !carla;
  byId("thib-dodge").hidden = carla;
  byId("message-return").hidden = true;
  byId("message-game-result").textContent = "";
  byId("carla-reflection").hidden = true;
  thibRound = 0;
  if (!carla) showThibFeint();
  messageGame.showModal();
}
byId("message-action").onclick = byId("message-photo-link").onclick = openMessageGame;
function finishMessage(text, won = true) {
  tune(won ? SOUNDS.pass : SOUNDS.hit);
  byId("message-game-result").textContent = text;
  byId("message-return").hidden = false;
  byId("message-return").focus({preventScroll: true});
}

byId("carla-detective").onclick = e => {
  const choice = e.target.closest("button");
  if (!choice || !byId("message-return").hidden) return;
  if (choice.dataset.clue === "reflection") {
    byId("carla-reflection").hidden = false;
    finishMessage("Dans le reflet : Dodik offre son poisson en bouquet.");
  } else byId("message-game-result").textContent = "Rien ici. Regarde un peu plus près.";
};

let thibRound = 0;
let thibAttack;
function showThibFeint() {
  thibAttack = thibRound ? (thibAttack === "gauche" ? "droite" : "gauche") : pick(["gauche","droite"]);
  byId("thib-feint").textContent = `Le kangourou lève la patte ${thibAttack}.`;
  byId("thib-dodge").dataset.attack = thibAttack;
}
byId("thib-dodge").onclick = e => {
  const direction = e.target.closest("button")?.dataset.dodge;
  if (!direction || !byId("message-return").hidden) return;
  if (direction === thibAttack) finishMessage("Thib : « Pied-bouche. Brassaaannnt ! »", false);
  else if (++thibRound === 2) finishMessage("Deux esquives. Thib peut enfin finir son vocal.");
  else showThibFeint();
};
byId("message-return").onclick = () => endChallenge(messageGame);
messageGame.oncancel = e => { e.preventDefault(); endChallenge(messageGame); };
