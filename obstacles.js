"use strict";

const JOBS = [
  ["PLONGEUR"], ["COMMIS"], ["CHEF", "DE PARTIE"], ["CHEF", "PÂTISSIER"],
  ["SERVEUR"], ["GRILLARDIN"], ["ÉCAILLER"], ["CUISINIER"],
  ["BARMAN"], ["TRAITEUR"], ["PIZZAÏOLO"], ["AIDE", "CUISINE"]
];
// Two-tone sprites drawn on a nine-pixel grid. The order follows JOBS.
const JOB_ART = [
  ["#f3eee1", "#83b3c5", [".........","..#####..",".+++++++.",".#######.",".........","..#####..",".+++++++.",".#######.","..#####.."]],
  ["#d9aa6a", "#b8d0d5", ["........+","......+++","....++++.","..+++++..","...+++...","...#.....","..##.....",".##......","##......."]],
  ["#efeee0", "#9eb5bf", [".###.###.","#########","#########",".#######.","..#####..","..+++++..","..#####..","..#####..","........."]],
  ["#ffd681", "#ee8c88", ["....#....","...+++...","..+++++..",".+++++++.",".#######.",".##+#+##.",".#######.","#########","........."]],
  ["#cddce0", "#fff4d4", ["....+....","...+++...","..#####..",".######+.",".#####++.","#########",".........","....#....","..#####.."]],
  ["#d98b59", "#f7b755", ["#+..+...#","#+.+.+.++","..+#+#...","..+++++..",".........","#########","#.#.#.#.#","#########",".#.....#."]],
  ["#ded4b6", "#98c4bd", ["..#####..",".#++#++#.","#+++#+++#","#++###++#","#++###++#",".#++#++#.","..##+##..","...###...","........."]],
  ["#bfd5d4", "#d18b53", ["..+..+...","...+..+..",".........",".#######.","#######.#",".#+++++#.",".#+++++#.","..#####..","........."]],
  ["#d7e4df", "#e7ae65", ["#########",".#.....#.","..#+++#..","...#+#...","....#....","....#....","....#....","..#####..","........."]],
  ["#e0ad68", "#eee1ba", [".........","...+++...","...+.+...",".#######.","#########","#++###++#","#++###++#","#########","........."]],
  ["#f6c56a", "#bd453e", ["....#....","...###...","...#+#...","..#####..","..+##+#..",".#######+",".##+####.","#########","........."]],
  ["#b8d7cb", "#fff3d4", ["..#...#..","...###...","..####+..","..####+..",".########",".##+++###",".##+.+###",".##+++###",".########"]]
];

const TERMS = [
  "1 semaine", "Ce soir", "Dès lundi", "Extra samedi", "Service midi",
  "Service du soir", "En coupure", "Pour un banquet", "Pour la saison", "CDD 3 mois"
];
const FORMATS = ["ticket", "poster", "clipboard", "classified"];
function makeOfferDrawer(random) {
  let jobDeck = [];
  let previousJob;
  let previousFormat;

  return function drawJobOffer(phone) {
    if (!jobDeck.length) {
      jobDeck = JOBS.flatMap((rows, job) => {
        const details = job === 1 ? [...TERMS, "Motivé et sérieux", "Débutant OK"] : TERMS;
        return details.map(detail => ({ rows, detail }));
      });
    }
    // Prefer a different role on consecutive offers, even across a deck refill.
    const alternatives = jobDeck.filter(offer => offer.rows !== previousJob);
    const choices = alternatives.length ? alternatives : jobDeck;
    const offer = choices[Math.floor(random() * choices.length)];
    jobDeck.splice(jobDeck.indexOf(offer), 1);
    previousJob = offer.rows;
    const formats = phone ? ["phone"] : FORMATS.filter(format => format !== previousFormat);
    const type = formats[Math.floor(random() * formats.length)];
    previousFormat = type;
    return { ...offer, type };
  };
}

const obstacleWidth = 100;
const officeArt = new Map();

const capLength = 174;
const artPadding = 7;
const artWidth = obstacleWidth + artPadding * 2;
const artScale = 2;

function drawOfficeObject(ctx, x, edge, limit, top, variant) {
  const available = Math.abs(edge - limit);
  const titleHeight = variant.rows.length * 17 + 10;
  const detailBreak = variant.detail.length > 12 ? variant.detail.lastIndexOf(" ", 12) : -1;
  const details = detailBreak > 0
    ? [variant.detail.slice(0, detailBreak), variant.detail.slice(detailBreak + 1)]
    : [variant.detail];
  const showTitle = available >= titleHeight + 9;
  const showDetails = available >= titleHeight + details.length * 14 + 14;
  const key = JSON.stringify([variant.rows, showDetails ? details : [], variant.type, top, showTitle]);
  if (!officeArt.has(key)) {
    if (officeArt.size >= 12) officeArt.delete(officeArt.keys().next().value);
    officeArt.set(key, paintOfficeObject(top, variant, capLength, showTitle, showDetails ? details : []));
  }
  const art = officeArt.get(key);
  const left = Math.round(x) - artPadding;
  const start = top ? edge - capLength : edge;
  if (top && limit < start) {
    ctx.drawImage(art, 0, 27 * artScale, art.width, artScale, left, limit, artWidth, start - limit + 15);
  } else if (!top && limit > start + capLength) {
    ctx.drawImage(art, 0, (capLength - 17) * artScale, art.width, artScale,
      left, start + capLength - 16, artWidth, limit - start - capLength + 16);
  }
  ctx.drawImage(art, left, start - artPadding, artWidth, capLength + artPadding * 2);
}

function paintOfficeObject(top, { rows, type }, length, showTitle, details) {
  const surface = document.createElement("canvas");
  surface.width = artWidth * artScale;
  surface.height = (length + artPadding * 2) * artScale;
  const g = surface.getContext("2d");
  g.scale(artScale, artScale);
  g.translate(artPadding, artPadding);

  function shape(points, fill, stroke = "#292521") {
    g.beginPath();
    g.moveTo(...points[0]);
    for (const point of points.slice(1)) g.lineTo(...point);
    g.closePath();
    g.fillStyle = fill;
    g.fill();
    g.strokeStyle = stroke;
    g.lineWidth = 2;
    g.stroke();
  }
  function block(x, y, w, h, fill) {
    g.fillStyle = fill;
    g.fillRect(x, y, w, h);
  }
  // Coordinates from the opening outward, so the two ends retain the same shape.
  const edge = top ? length : 0;
  function panel(x, depth, width, height, color) {
    block(x, top ? edge - depth - height : edge + depth, width, height, color);
  }
  function silhouette(points, color, outline) {
    shape(points.map(([x, depth]) => [x, edge + (top ? -depth : depth)]), color, outline);
  }

  let label = "#fff3d4";
  const ink = "#23211b";
  let rim;
  if (type === "ticket") {
    rim = "#a44638";
    silhouette([[2, 0], [98, 0], [98, 171], [94, 178], [6, 178], [2, 171]], "#f0d7b6", "#583229");
    panel(9, 0, 3, 174, "#bf735d");
    panel(88, 0, 3, 174, "#bf735d");
    label = "#fff2dd";
    for (let depth = 88; depth < length; depth += 14) {
      panel(23, depth, 35, 2, "#c19d87");
      panel(69, depth, 9, 2, "#c19d87");
    }
    for (let x = 14; x < 90; x += 8) panel(x, 81, 4, 2, rim);
  } else if (type === "poster") {
    rim = "#a06325";
    silhouette([[5, 0], [96, 0], [96, 64], [90, 72], [90, 178], [9, 178], [9, 64], [3, 58]], "#e8b44e", "#6f4422");
    label = "#ffdc7f";
    panel(10, 78, 80, 5, "#a8672f");
    panel(44, 91, 12, 12, "#873735");
    panel(46, 93, 5, 4, "#ffae85");
    for (let depth = 118; depth < length; depth += 15) panel(18, depth, 63, 2, "#bd813c");
  } else if (type === "clipboard") {
    rim = "#355f89";
    silhouette([[8, 0], [92, 0], [98, 6], [98, 178], [2, 178], [2, 6]], "#477aa3", "#20334b");
    panel(9, 8, 82, 166, "#e1e9e9");
    panel(33, 75, 34, 13, "#364c5c");
    panel(41, 90, 18, 5, "#a9c5cc");
    label = "#edf4ef";
    for (let depth = 105; depth < length; depth += 14) {
      panel(18, depth, 5, 5, "#597e8c");
      panel(29, depth + 1, 49, 2, "#9aafb3");
    }
  } else if (type === "classified") {
    rim = "#315c50";
    silhouette([[2, 0], [98, 0], [98, 178], [3, 178], [3, 65], [8, 60], [2, 53]], "#bed7ad", "#26463e");
    label = "#e3efcb";
    panel(5, 83, 90, 13, "#477761");
    for (let depth = 108; depth < length; depth += 9) {
      panel(13, depth, 28, 2, "#6d936e");
      panel(54, depth, 27, 2, "#6d936e");
    }
    panel(47, 105, 2, 68, "#6d936e");
  } else {
    rim = "#52789a";
    silhouette([[9, 0], [91, 0], [99, 8], [99, 91], [91, 99], [91, 178],
      [9, 178], [9, 99], [1, 91], [1, 8]], "#223547", "#13222e");
    panel(8, 9, 84, 82, "#41627d");
    panel(37, 84, 26, 3, "#a7bdc8");
    label = "#dfecfa";
  }

  const titleHeight = rows.length * 17 + 10;
  const labelHeight = titleHeight + (details.length ? details.length * 14 + 5 : 0);
  const artDepth = showTitle ? labelHeight + 12 : 9;
  const [main, accent, pixels] = JOB_ART[JOBS.indexOf(rows)] ?? JOB_ART[0];
  panel(23, artDepth, 54, 53, "#1c2a26");
  panel(25, artDepth + 2, 50, 49, "#33423a");
  const artY = top ? edge - artDepth - 47 : edge + artDepth + 6;
  pixels.forEach((row, y) => [...row].forEach((pixel, x) => {
    if (pixel !== ".") block(30 + x * 4.5, artY + y * 4.5, 4.5, 4.5, pixel === "#" ? main : accent);
  }));

  // Keep the entire label on the visible part of the obstacle.
  if (showTitle) {
    const labelTop = top ? edge - 7 - labelHeight : edge + 7;
    panel(7, 7, 86, labelHeight, label);
    g.fillStyle = ink;
    g.textAlign = "center";
    g.textBaseline = "middle";
    rows.forEach((row, i) => {
      g.font = "800 14px system-ui";
      if (g.measureText(row).width > 82) g.font = "800 13px system-ui";
      g.fillText(row, 50, labelTop + 14 + i * 17);
    });
    if (details.length) {
      block(13, labelTop + titleHeight, 74, 1, rim);
      g.fillStyle = ink;
      g.font = "700 12px system-ui";
      details.forEach((row, i) => g.fillText(row, 50, labelTop + titleHeight + 11 + i * 14));
    }
  }

  // The bright edge remains the boundary of the collision opening.
  panel(1, 0, 97, 5, rim);
  panel(1, 0, 97, 2, "#fff3c7");
  return surface;
}
