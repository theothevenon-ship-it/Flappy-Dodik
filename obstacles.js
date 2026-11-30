"use strict";

const OFFICE = [
  [["CONTRAT", "DE TRAVAIL"], "contract", "#963d31"],
  [["ENTRETIEN", "RH"], "folder", "#896039"],
  [["OFFRE", "ALTERNANCE"], "letter", "#486956"],
  [["NOUVEL", "EMPLOYEUR"], "binder", "#455977"],
  [["CDD"], "contract", "#535b82"],
  [["CV", "TRANSMIS"], "letter", "#8c5045"],
  [["REPRISE", "D’ACTIVITÉ"], "folder", "#735447"],
  [["FRANCE", "TRAVAIL"], "binder", "#477065"],
  [["ENTRETIEN", "ANNUEL"], "folder", "#5b687a"],
  [["OFFRE", "D’EMPLOI"], "letter", "#776347"],
  [["LINKEDIN"], "phone", "#275e7e"]
];
const CONTACTS = [
  [["J’AI TRANSMIS", "TON CV"], "phone", "#794a61"],
  [["MON PATRON", "CHERCHE", "QUELQU’UN"], "phone", "#496855"],
  [["TU FAIS QUOI", "EN CE", "MOMENT ?"], "phone", "#496385"],
  [["J’AI PARLÉ", "DE TOI À", "UN PATRON"], "phone", "#865344"]
];

const obstacleWidth = 100;
const officeArt = new Map();

const capLength = 174;
const artPadding = 7;
const artWidth = obstacleWidth + artPadding * 2;
const artScale = 2;

function drawOfficeObject(ctx, x, edge, limit, top, variant) {
  const key = variant[0].join(" ") + top;
  if (!officeArt.has(key)) {
    if (officeArt.size >= 12) officeArt.delete(officeArt.keys().next().value);
    officeArt.set(key, paintOfficeObject(top, variant, capLength));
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

function paintOfficeObject(top, [rows, type, ink], length) {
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
  function line(points, color, width = 1) {
    g.beginPath();
    g.moveTo(...points[0]);
    for (const point of points.slice(1)) g.lineTo(...point);
    g.strokeStyle = color;
    g.lineWidth = width;
    g.stroke();
  }
  function circle(x, y, radius, fill) {
    g.beginPath();
    g.arc(x, y, radius, 0, Math.PI * 2);
    g.fillStyle = fill;
    g.fill();
  }
  const edge = top ? length : 0;
  const longStart = top ? -5 : 51;
  const longEnd = top ? length - 51 : length + 5;
  g.save();
  g.shadowColor = "#080d0dd9";
  g.shadowBlur = 0;
  g.shadowOffsetX = 3;
  g.shadowOffsetY = top ? 4 : -3;

  if (type === "phone") {
    shape([[13, longStart], [87, longStart], [96, longStart + 13],
      [96, longEnd - 11], [88, longEnd], [12, longEnd], [4, longEnd - 11],
      [4, longStart + 13]], "#253738", "#080f10");
    shape([[7, edge + (top ? -96 : 0)], [92, edge + (top ? -96 : 0)],
      [99, edge + (top ? -85 : 12)], [99, edge + (top ? -9 : 85)],
      [90, edge + (top ? 0 : 96)], [9, edge + (top ? 0 : 96)],
      [1, edge + (top ? -9 : 85)], [1, edge + (top ? -85 : 12)]], "#1c2a2b", "#0c1719");
  } else {
    shape([[2, 0], [63, 0], [72, 6], [97, 6], [98, length - 6],
      [92, length], [3, length], [0, length - 7]], ink);
  }
  g.restore();

  if (type === "phone") {
    const screenY = top ? length - 88 : 8;
    block(9, screenY, 82, 72, "#3b5452");
    block(9, screenY, 82, 7, ink);
    line([[41, screenY + 78], [60, screenY + 78]], "#79928d", 2);
  } else {
    const sheet = type === "binder" ? "#d9d4b8" : "#f2e7ca";
    shape([[12, 4], [91, 4], [94, length - 8], [5, length - 5]], "#a8997d");
    shape([[7, 7], [84, 3], [92, 12], [89, length - 7], [8, length - 9]], "#dacaac");
    shape([[9, 8], [78, 8], [89, 19], [89, length - 10], [9, length - 10]], sheet, "#72634d");
    shape([[78, 8], [78, 19], [89, 19]], "#cdbb97", "#a38e6c");

    if (type === "folder") {
      const y = top ? length - 32 : 0;
      shape([[1, y + 6], [13, y + 6], [20, y], [55, y], [63, y + 6],
        [97, y + 6], [97, y + 32], [1, y + 32]], ink);
    }
    if (type === "binder") {
      block(1, 0, 15, length, ink);
      line([[14, 1], [14, length - 1]], "#d1ba81");
      for (let y = 24; y < length; y += 46) {
        circle(8, y, 4, "#c8baa1");
        circle(8, y, 2, "#292921");
      }
    }
    if (type === "letter") {
      line([[11, length - 13], [50, length - 48], [88, length - 13]], "#a18a69");
      line([[11, 12], [50, 44], [87, 19]], "#a18a69");
    }

    const formTop = top ? 27 : 92;
    const formBottom = top ? length - 83 : length - 24;
    for (let y = formTop, i = 0; y < formBottom; y += 11, i++) {
      if (i % 5 === 0) {
        block(23, y, 12, 2, "#ab8c6b");
        block(38, y, 41, 2, "#c9b99b");
      } else {
        block(23, y, 54 - (i % 3) * 7, 1, "#bbae93");
      }
    }

    if (type !== "binder") {
      const cy = top ? length - 82 : 8;
      line([[74, cy + 14], [74, cy], [81, cy - 3], [85, cy + 1], [85, cy + 18],
        [80, cy + 21], [78, cy + 18], [78, cy + 4]], "#574a3b", 2.5);
      line([[74, cy + 14], [74, cy], [81, cy - 3], [85, cy + 1], [85, cy + 17]], "#f0dbc1");
    }
  }

  // Keep the label against the opening, clear of the forms and folds.
  const labelHeight = rows.length * 17 + 10;
  const labelTop = top ? edge - labelHeight - 8 : edge + 8;
  block(5, labelTop, 90, labelHeight, ink);
  block(7, labelTop + 2, 86, labelHeight - 4, "#fff3d4");
  g.fillStyle = "#201b17";
  g.font = `800 ${type === "phone" && rows.length > 1 ? 13 : 14}px system-ui`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  rows.forEach((row, i) => g.fillText(row, 50, labelTop + 14 + i * 17, 81));

  // This edge is the actual entrance to the collision opening.
  const inset = top ? edge - 5 : edge;
  block(1, inset, 97, 5, type === "phone" ? "#293d3d" : ink);
  block(1, top ? edge - 2 : edge, 97, 2, type === "phone" ? "#9abeb2" : "#fff3c7");
  return surface;
}
