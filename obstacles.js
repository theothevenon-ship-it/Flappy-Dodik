"use strict";

const JOBS = [
  ["PLONGEUR"], ["COMMIS"], ["CHEF", "DE PARTIE"], ["CHEF", "PÂTISSIER"],
  ["SERVEUR"], ["GRILLARDIN"], ["ÉCAILLER"], ["CUISINIER"],
  ["BARMAN"], ["TRAITEUR"], ["PIZZAÏOLO"], ["AIDE", "CUISINE"],
  ["CAISSIER"], ["LIVREUR"], ["VIGILE"], ["AGENT", "DE QUAI"], ["AGENT", "D’ENTRETIEN"]
];
// Two-tone sprites drawn on a nine-pixel grid. The order follows JOBS.
const JOB_ART = [
  ["#f3eee1", "#83b3c5", [".........","..#####..",".+++++++.",".#######.",".........","..#####..",".+++++++.",".#######.","..#####.."]],
  ["#d9aa6a", "#b8d0d5", ["........+","......+++","....++++.","..+++++..","...+++...","...#.....","..##.....",".##......","##......."]],
  ["#efeee0", "#9eb5bf", [".###.###.","#########","#########",".#######.","..#####..","..+++++..","..#####..","..#####..","........."]],
  ["#ffd681", "#ee8c88", ["....+....","...+++...","..++#++..",".++###+..",".+++++++.",".#######.",".#++#++#.","#########","..#####.."]],
  ["#cddce0", "#fff4d4", ["....+....","...+++...","..#####..",".######+.",".#####++.",".######+.",".+++++++.","#########","..#####.."]],
  ["#d98b59", "#f7b755", ["#+..+...#","#+.+.+.++","..+#+#...","..+++++..",".........","#########","#.#.#.#.#","#########",".#.....#."]],
  ["#ded4b6", "#98c4bd", ["..#####..",".#++#++#.","#+++#+++#","#++###++#","#++###++#",".#++#++#.","..##+##..","...###...","........."]],
  ["#bfd5d4", "#d18b53", ["..+..+...","...+..+..",".........",".#######.","#######.#",".#+++++#.",".#+++++#.","..#####..","........."]],
  ["#d7e4df", "#e7ae65", ["#########",".#.....#.","..#+++#..","...#+#...","....#....","....#....","....#....","..#####..","........."]],
  ["#e0ad68", "#eee1ba", [".........","...+++...","...+.+...",".#######.","#########","#++###++#","#++###++#","#########","........."]],
  ["#f6c56a", "#bd453e", ["....#....","...###...","...#+#...","..#####..","..+##+#..",".#######+",".##+####.","#########","........."]],
  ["#b8d7cb", "#fff3d4", ["..#...#..","..#...#..","..#####..","..###++..",".####++#.","#####++##","###+++###","###+++###","#########"]],
  ["#cdd7db", "#79c6ac", ["..#####..","..#+++#..","..#####..","...#.....",".#######.",".#++#++#.",".#######.","#########",".#######."]],
  ["#80c9df", "#e7bb76", [".........",".#####...","######+..","###+##++.",".#####++.",".#######.","#########","..++..++.","..++..++."]],
  ["#b5bdd4", "#e9c679", ["..#####..",".#######.","#########","##..+..##","##.+++.##",".#..+..#.",".##...##.","..#####..","...###..."]],
  ["#d9aa6a", "#9dced2", ["..##.##..",".#######.",".###+###.",".###+###.",".#######.",".........","+++++++++",".++...++.","+++++++++"]],
  ["#b9d1c9", "#f0d283", [".......#.","......##.",".....##..","....##...","...##....","..+++....",".+++++...","+++++++..","+++++++.."]]
];

const TERMS = [
  "1 semaine", "Ce soir", "Dès lundi", "Extra samedi", "Service midi",
  "Service du soir", "En coupure", "Pour un banquet", "Pour la saison", "CDD 3 mois", "Mission intérim"
];
const ODD_JOB_TERMS = ["Mission intérim", "Renfort inventaire", "CDD 3 mois",
  "Dès lundi", "Extra samedi", "Équipe du matin", "1 semaine"];
const FORMATS = ["ticket", "poster", "clipboard", "classified"];
function contractFor(offer) {
  const { rows, detail } = offer;
  if (detail === "Mission intérim" || detail === "Renfort inventaire") return "INTÉRIM";
  if (detail === "Ce soir" || detail === "Extra samedi" || detail === "Pour un banquet") return "EXTRA";
  if (detail === "Pour la saison") return "SAISONNIER";
  if (detail === "1 semaine" || detail === "CDD 3 mois") return "CDD";
  if (rows === JOBS[1] && detail === "Débutant OK") return "ALTERNANCE";
  return detail === "Dès lundi" || detail === "Service du soir" || detail === "Motivé et sérieux" ? "CDI" : "CDD";
}

function makeOfferDrawer(random) {
  let jobDeck = [];
  let previousJob;
  let previousFormat;

  return function drawJobOffer(phone) {
    if (!jobDeck.length) {
      jobDeck = JOBS.flatMap((rows, job) => {
        const details = job >= 12 ? ODD_JOB_TERMS
          : job === 1 ? [...TERMS, "Motivé et sérieux", "Débutant OK"] : TERMS;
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
    return { ...offer, type, contract: contractFor(offer) };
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
  const showTitle = available >= variant.rows.length * 19 + 37;
  const showContract = available >= 25;
  const key = JSON.stringify([variant.rows, variant.type, variant.contract, top, showTitle, showContract]);
  if (!officeArt.has(key)) {
    if (officeArt.size >= 12) officeArt.delete(officeArt.keys().next().value);
    officeArt.set(key, paintOfficeObject(top, variant, capLength, showTitle, showContract));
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

function paintOfficeObject(top, { rows, type, contract = "CDD" }, length, showTitle, showContract = true) {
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

  const labelHeight = rows.length * 19 + 12;
  const roleDepth = 23;
  const artDepth = showTitle ? labelHeight + roleDepth + 4 : showContract ? roleDepth + 4 : 9;
  const [main, accent, pixels] = JOB_ART[JOBS.indexOf(rows)] ?? JOB_ART[0];
  let label;
  let ink;
  let rim;
  if (type === "ticket") {
    // Thermal order slip, with twin perforations and a translucent red spindle.
    rim = "#b04839";
    label = "#fff1d2";
    ink = "#33201b";
    silhouette([[2, 0], [98, 0], [98, 33], [94, 37], [98, 41], [98, 178],
      [2, 178], [2, 42], [6, 37], [2, 33]], "#f0d7aa", "#492b22");
    panel(8, 0, 3, 174, "#ba7862");
    panel(89, 0, 3, 174, "#ba7862");
    for (let depth = 14; depth < length; depth += 14) {
      panel(5, depth, 4, 4, "#5d3b31");
      panel(91, depth, 4, 4, "#5d3b31");
    }
    for (let x = 20; x < 82; x += 6) panel(x, artDepth + 62, (x % 4) + 1, 21, "#805c49");
  } else if (type === "poster") {
    // Hand-tacked job board, with folded paper corners and a brass rail.
    rim = "#a86226";
    label = "#f9c96b";
    ink = "#35241d";
    silhouette([[3, 0], [97, 0], [97, 52], [91, 61], [91, 178], [9, 178],
      [9, 71], [3, 63]], "#67442e", "#2f2521");
    silhouette([[11, 6], [89, 6], [89, 171], [21, 171], [11, 159]], "#d99f48", "#79512c");
    silhouette([[11, 159], [21, 159], [21, 171]], "#f2cb6a", "#8d5f31");
    panel(9, artDepth + 58, 82, 5, "#a86226");
    panel(45, artDepth + 60, 10, 10, "#743633");
    panel(45, artDepth + 60, 5, 3, "#fba67d");
    for (const x of [6, 90]) panel(x, 12, 4, 4, "#ffdb87");
  } else if (type === "clipboard") {
    // Enamel clipboard, embossed clamp and punched checklist.
    rim = "#365f8a";
    label = "#deedf2";
    ink = "#1c303b";
    silhouette([[8, 0], [92, 0], [98, 6], [98, 178], [2, 178], [2, 6]], "#3e6389", "#1a3149");
    panel(5, 5, 4, 169, "#7ca6c8");
    panel(89, 7, 5, 167, "#294d6e");
    panel(12, 12, 76, 158, "#9abac4");
    panel(14, 12, 70, 154, "#e4ece4");
    panel(28, artDepth + 57, 44, 13, "#354f61");
    panel(31, artDepth + 58, 38, 4, "#9bc0cb");
    panel(45, artDepth + 55, 10, 6, "#dce6d6");
    for (let n = 0; n < 3; n++) {
      panel(18, artDepth + 77 + n * 9, 5, 5, "#597e8c");
      panel(28, artDepth + 79 + n * 9, 48, 2, "#82a4a7");
    }
  } else if (type === "classified") {
    // Printed classifieds with a torn edge, stacked sheets and columns of type.
    rim = "#366455";
    label = "#dcebc0";
    ink = "#243629";
    silhouette([[2, 0], [98, 0], [98, 178], [4, 178], [6, 124], [2, 117],
      [7, 110], [2, 101], [5, 92], [2, 83]], "#b3c58d", "#354a39");
    panel(87, 6, 7, 168, "#788e62");
    panel(89, 6, 2, 168, "#d9db9f");
    panel(9, artDepth + 58, 78, 13, "#486955");
    panel(14, artDepth + 61, 58, 3, "#c8d6a5");
    for (let depth = artDepth + 77; depth < length; depth += 7) {
      panel(12, depth, 29, 2, "#6d8967");
      panel(51, depth, 30, 2, "#6d8967");
    }
    panel(45, artDepth + 76, 2, 49, "#6d8967");
  } else {
    // Chunky phone with a blue glass front, speaker and physical side buttons.
    rim = "#5b84ad";
    label = "#dcecff";
    ink = "#223247";
    silhouette([[8, 0], [92, 0], [99, 8], [99, 101], [93, 109], [93, 178],
      [7, 178], [7, 109], [1, 101], [1, 8]], "#223547", "#13222e");
    panel(4, 10, 4, 151, "#6686a4");
    panel(10, 9, 80, 156, "#304d69");
    panel(14, 12, 69, 150, "#496e90");
    panel(97, 31, 4, 17, "#82a3c0");
    panel(97, 57, 4, 9, "#82a3c0");
    panel(37, artDepth + 59, 26, 3, "#b3ccdf");
    panel(25, artDepth + 69, 48, 12, "#1c3659");
    panel(35, artDepth + 72, 26, 3, "#97b4cb");
  }

  // Set the job pictogram into each material as a small illuminated enamel sign.
  panel(17, artDepth + 3, 67, 54, "#1b2b29");
  panel(19, artDepth + 1, 62, 53, accent);
  panel(21, artDepth + 3, 58, 49, "#293f39");
  panel(23, artDepth + 48, 54, 2, "#172824");
  for (const x of [23, 74]) {
    panel(x, artDepth + 5, 3, 3, label);
    panel(x, artDepth + 46, 3, 3, rim);
  }
  const artY = top ? edge - artDepth - 48 : edge + artDepth + 5;
  pixels.forEach((row, y) => [...row].forEach((pixel, x) => {
    if (pixel !== ".") block(28 + x * 5 + 2, artY + y * 5 + 2, 5, 5, "#142321");
  }));
  pixels.forEach((row, y) => [...row].forEach((pixel, x) => {
    if (pixel !== ".") block(28 + x * 5, artY + y * 5, 5, 5, pixel === "#" ? main : accent);
    if (pixel !== "." && (y === 0 || pixels[y - 1][x] === ".")) {
      block(28 + x * 5, artY + y * 5, 5, 1, "#fff3cc");
    }
  }));

  // Keep the entire label on the visible part of the obstacle.
  if (showTitle) {
    const labelTop = top ? edge - roleDepth - labelHeight : edge + roleDepth;
    panel(6, roleDepth - 1, 88, labelHeight + 2, rim);
    panel(8, roleDepth, 84, labelHeight, label);
    g.fillStyle = ink;
    g.textAlign = "center";
    g.textBaseline = "middle";
    rows.forEach((row, i) => {
      for (let size = 17; size >= 12; size--) {
        g.font = `900 ${size}px system-ui`;
        if (g.measureText(row).width <= 84) break;
      }
      g.fillText(row, 50, labelTop + 15 + i * 19, 84);
    });

  }

  if (showContract) {
    panel(6, 6, 88, 16, rim);
    g.font = "800 11px system-ui";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = "#fff4d8";
    g.fillText(contract, 50, edge + (top ? -14 : 14), 82);
  }

  // The bright edge remains the boundary of the collision opening.
  panel(1, 0, 97, 6, rim);
  panel(1, 0, 97, 2, "#fff3c7");
  for (const x of [5, 90]) panel(x, 3, 4, 2, "#fff3c7");
  return surface;
}
