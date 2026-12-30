// Due pennelli per la stessa descrizione di pagina: canvas (anteprima) e jsPDF (stampa, con linee vettoriali).
import { copy } from './picture.js';

const MM_PER_POINT = 25.4 / 72;
const PRINT_DPI = 250;

export function trace(context, { start, curves }) {
  context.beginPath();
  context.moveTo(...start);
  for (const curve of curves) context.bezierCurveTo(...curve);
}

export function drawCropped(context, picture, crop, rect) {
  const { width, height } = picture;
  context.drawImage(
    picture, crop.x * width, crop.y * height, crop.width * width, crop.height * height,
    rect.x, rect.y, rect.width, rect.height,
  );
}

/** Il contesto dev'essere gia' in millimetri, con l'origine nell'angolo del foglio. */
export function paintOnCanvas(context, { page, ops }, picture) {
  context.fillStyle = '#FFFFFF';
  context.fillRect(0, 0, page.width, page.height);
  for (const op of ops) {
    context.save();
    if (op.type === 'picture') {
      context.globalAlpha = op.strength;
      drawCropped(context, picture, op.crop, op);
    } else if (op.type === 'path') {
      trace(context, op);
      context.strokeStyle = op.color;
      context.lineWidth = op.width;
      context.lineJoin = 'round';
      context.setLineDash(op.dash ?? []);
      context.stroke();
    } else {
      context.fillStyle = op.color;
      context.font = `${op.size * MM_PER_POINT}px Helvetica, Arial, sans-serif`;
      context.fillText(op.value, op.x, op.y);
    }
    context.restore();
  }
}

export function paintOnPdf(doc, { ops }, picture) {
  for (const op of ops) {
    if (op.type === 'picture') {
      const scale = Math.min(1, ((op.width / 25.4) * PRINT_DPI) / (picture.width * op.crop.width));
      const print = copy(picture, picture.width, picture.height, scale, op.crop);
      if (op.strength < 1) {
        const context = print.getContext('2d');
        context.fillStyle = `rgba(255, 255, 255, ${1 - op.strength})`;
        context.fillRect(0, 0, print.width, print.height);
      }
      doc.addImage(print.toDataURL('image/jpeg', 0.92), 'JPEG', op.x, op.y, op.width, op.height);
      print.width = 0; // su iPad la memoria dei canvas e' poca: si libera subito
    } else if (op.type === 'path') {
      doc.setDrawColor(op.color).setLineWidth(op.width).setLineJoin('round').setLineDashPattern(op.dash ?? [], 0);
      let [x, y] = op.start; // jsPDF vuole ogni curva relativa al punto dove finisce quella prima
      const steps = op.curves.map((curve) => {
        const step = curve.map((value, i) => value - (i % 2 ? y : x));
        [x, y] = curve.slice(4);
        return step;
      });
      doc.lines(steps, ...op.start, [1, 1], 'S');
    } else {
      doc.setFont('helvetica', 'normal').setFontSize(op.size).setTextColor(op.color).text(op.value, op.x, op.y);
    }
  }
}
