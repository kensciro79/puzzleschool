// Il tappetino da taglio: quadretti da 1 cm nella stessa scala del foglio che ci sta sopra.
import { noise, pieceOutline, pieces } from './cut.js';
import { paintOnCanvas, trace } from './paint.js';

const MAT = '#6C6296';
const SPREAD = 0.17; // quanto si allontanano i pezzi quando il foglio e' ritagliato

/**
 * `cut` va da 0 (foglio intero) a 1 (pezzi separati).
 * `sheet` e' la descrizione del foglio, `picture` il canvas dell'immagine.
 */
export function drawTable(context, width, height, { layout, sheet, picture, cut }) {
  const { page, rect } = layout;
  const scale = Math.min(width / (page.width * 1.1), height / (page.height * 1.1));
  const origin = { x: (width - page.width * scale) / 2, y: (height - page.height * scale) / 2 };

  drawMat(context, width, height, scale, origin);
  context.save();
  context.translate(origin.x, origin.y);
  context.scale(scale, scale);
  drawScissors(context, page, origin.x / scale);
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
}

function shadow(context, scale, blur, drop) {
  context.shadowColor = blur ? 'rgba(30, 18, 48, 0.42)' : 'transparent';
  // Le ombre non seguono la scala del contesto: vanno date in pixel veri.
  const ratio = context.getTransform().a / scale;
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
  context.drawImage(picture, rect.x, rect.y, rect.width, rect.height);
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
      context.fillStyle = i % 5 ? 'rgba(255, 255, 255, 0.1)' : 'rgba(255, 255, 255, 0.26)';
      draw(Math.round(start + i * cell));
    }
  };
  lines(width, origin.x, (x) => context.fillRect(x, 0, 1, height));
  lines(height, origin.y, (y) => context.fillRect(0, y, width, 1));
}

/** Forbici da bambino con la punta tonda, lunghe 13 cm, accanto al foglio quando c'e' posto. */
function drawScissors(context, page, room) {
  if (room < 78) return;
  context.save();
  context.translate(page.width + Math.min(room / 2, 70), page.height * 0.5);
  context.rotate(0.12);
  context.lineCap = 'round';
  for (const side of [-1, 1]) {
    context.save();
    context.rotate(side * 0.2);
    context.scale(side, 1);
    context.shadowColor = 'rgba(30, 18, 48, 0.35)';
    context.shadowBlur = 8;
    context.shadowOffsetY = 3;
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
