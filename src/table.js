// Il tappetino da taglio: quadretti da 1 cm nella stessa scala del foglio che ci sta sopra.
import { noise, pieceOutline, pieces } from './cut.js';
import { drawCropped, paintOnCanvas, trace } from './paint.js';

const MAT = '#6C6296';
const SPREAD = 0.17; // quanto si allontanano i pezzi quando il foglio e' ritagliato

const SCISSORS = { room: 78, height: 135 }; // millimetri: 13 cm di forbici accanto al foglio
const EDGE = 34; // pixel attorno, per le misure scritte sui lati
// Quanto spazio prende ogni formato. Le proporzioni vere (l'A2 e' quattro volte l'A6) renderebbero l'A6 illeggibile:
// il foglio cresce un po' meno del vero, ma forbici e quadretti sono sempre nella sua scala.
const PRESENCE = { a6: 0.5, a5: 0.63, a4: 0.77, a3: 0.89, a2: 1 };

/** Pixel per millimetro. */
export function tableScale(width, height, { page, format }, hero = false) {
  if (hero) return Math.min(width / (page.width * 1.1), height / (page.height * 1.1));
  const fit = Math.min(
    (width - 2 * EDGE) / (page.width + SCISSORS.room),
    (height - 2 * EDGE) / Math.max(page.height, SCISSORS.height),
  );
  return Math.max(0.01, fit * PRESENCE[format]);
}

/**
 * `cut` va da 0 (foglio intero) a 1 (pezzi separati). `zoom` serve all'animazione da un formato all'altro.
 * `sheet` e' la descrizione del foglio, `picture` il canvas dell'immagine. `hero`: solo i pezzi, grandi, per la copertina.
 */
export function drawTable(context, width, height, { layout, sheet, picture, cut, zoom = 1, hero = false }) {
  const { page, rect } = layout;
  const scale = tableScale(width, height, layout, hero) * zoom;
  const beside = hero ? 0 : SCISSORS.room;
  const origin = { x: (width - (page.width + beside) * scale) / 2, y: (height - page.height * scale) / 2 };

  drawMat(context, width, height, scale, origin);
  context.save();
  context.translate(origin.x, origin.y);
  context.scale(scale, scale);
  if (!hero) drawScissors(context, page, scale);
  if (cut < 1) {
    context.globalAlpha = 1 - cut;
    shadow(context, scale, 14, 4);
    context.fillStyle = '#FFFFFF';
    context.fillRect(0, 0, page.width, page.height);
    shadow(context, scale, 0, 0);
    if (cut === 0) paintOnCanvas(context, sheet, picture);
  }
  context.globalAlpha = 1;
  if (cut > 0) for (const piece of pieces(layout)) drawPiece(context, layout, rect, piece, picture, cut, scale);
  context.restore();
  if (cut < 1 && !hero) drawMeasures(context, page, scale, origin, 1 - cut);
}

/** Larghezza e altezza del foglio, scritte lungo i lati come su un disegno tecnico. */
function drawMeasures(context, page, scale, origin, strength) {
  const cm = (mm) => `${(mm / 10).toLocaleString('it-IT')} cm`;
  const write = (text, length, x, y, angle) => {
    context.save();
    context.translate(x, y);
    context.rotate(angle);
    context.fillText(text, 0, 0);
    const half = context.measureText(text).width / 2 + 8;
    for (const side of [-1, 1]) {
      if (length / 2 <= half + 4) break;
      context.fillRect(side < 0 ? -length / 2 : half, -0.75, length / 2 - half, 1.5);
      context.fillRect((side * length) / 2 - 0.75, -5, 1.5, 10);
    }
    context.restore();
  };
  context.save();
  context.globalAlpha = strength;
  context.fillStyle = '#FFFFFF';
  context.font = '500 14px Lexend, sans-serif';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  const width = page.width * scale;
  const height = page.height * scale;
  write(cm(page.width), width, origin.x + width / 2, origin.y + height + 17, 0);
  write(cm(page.height), height, origin.x - 17, origin.y + height / 2, -Math.PI / 2);
  context.restore();
}

function shadow(context, scale, blur, drop) {
  context.shadowColor = blur ? 'rgba(30, 18, 48, 0.42)' : 'transparent';
  // Le ombre non seguono la scala del contesto: vanno date in pixel veri.
  const { a, b } = context.getTransform();
  const ratio = Math.hypot(a, b) / scale;
  context.shadowBlur = blur * ratio;
  context.shadowOffsetY = drop * ratio;
}

function drawPiece(context, layout, rect, { row, col }, picture, cut, scale) {
  const center = { x: rect.x + (col + 0.5) * layout.piece.width, y: rect.y + (row + 0.5) * layout.piece.height };
  const away = (value, middle, size, salt) => (value - middle) * SPREAD * cut
    + (noise(row, col, salt) - 0.5) * size * 0.05 * cut;
  context.save();
  context.translate(
    center.x + away(center.x, rect.x + rect.width / 2, layout.piece.width, 5),
    center.y + away(center.y, rect.y + rect.height / 2, layout.piece.height, 6),
  );
  context.rotate((noise(row, col, 7) - 0.5) * 0.17 * cut);
  context.translate(-center.x, -center.y);
  trace(context, pieceOutline(layout, row, col));
  shadow(context, scale, 7 * cut, 3 * cut);
  context.fillStyle = '#FFFFFF';
  context.fill();
  shadow(context, scale, 0, 0);
  context.save();
  context.clip();
  drawCropped(context, picture, layout.crop, rect);
  context.restore();
  // Il filo di carta bianca del bordo tagliato.
  context.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  context.lineWidth = 0.7;
  context.stroke();
  context.restore();
}

function drawMat(context, width, height, scale, origin) {
  context.fillStyle = MAT;
  context.fillRect(0, 0, width, height);
  const cell = 10 * scale;
  const lines = (size, start, draw) => {
    for (let i = Math.ceil(-start / cell); start + i * cell <= size; i += 1) {
      if (i % 5 && cell < 6) continue; // troppo fitti: restano solo quelli da 5 cm
      context.fillStyle = i % 5 ? 'rgba(255, 255, 255, 0.1)' : 'rgba(255, 255, 255, 0.26)';
      draw(Math.round(start + i * cell));
    }
  };
  lines(width, origin.x, (x) => context.fillRect(x, 0, 1, height));
  lines(height, origin.y, (y) => context.fillRect(0, y, width, 1));
}

/** Forbici da bambino con la punta tonda, lunghe 13 cm: il paragone per capire quanto e' grande il foglio. */
function drawScissors(context, page, scale) {
  context.save();
  context.translate(page.width + 46, page.height / 2 + 6);
  context.rotate(0.12);
  context.lineCap = 'round';
  for (const side of [-1, 1]) {
    context.save();
    context.rotate(side * 0.2);
    context.scale(side, 1);
    shadow(context, scale, 6, 2);
    context.fillStyle = side < 0 ? '#E6E3EF' : '#CFCADF';
    context.beginPath();
    context.moveTo(-4, 6);
    context.lineTo(-3.5, -62);
    context.bezierCurveTo(-3.5, -70, 5, -69, 5, -61);
    context.lineTo(5, 6);
    context.fill();
    context.strokeStyle = '#FAC95F';
    context.lineWidth = 7;
    context.beginPath();
    context.moveTo(0, 5);
    context.lineTo(-5, 24);
    context.stroke();
    context.beginPath();
    context.ellipse(-10, 40, 11, 17, 0.18, 0, Math.PI * 2);
    context.stroke();
    context.restore();
  }
  context.fillStyle = '#7F2569';
  context.beginPath();
  context.arc(0, 0, 3, 0, Math.PI * 2);
  context.fill();
  context.restore();
}
