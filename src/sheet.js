// Cosa c'e' su ogni pagina, come elenco di cose da disegnare: lo usano sia l'anteprima sia il PDF.
import { cutLines } from './cut.js';

const CUT_COLOR = '#7F2569';
const LINES = { thin: 0.4, medium: 0.8, thick: 1.4 };

/** Il foglio da ritagliare. Sotto il tratteggio c'e' una riga bianca: si vede anche su un'immagine scura. */
export function describeCutSheet(layout, line) {
  const width = LINES[line];
  const lines = cutLines(layout);
  return {
    page: layout.page,
    ops: [
      { type: 'picture', ...layout.rect, crop: layout.crop, strength: 1 },
      ...lines.map((path) => ({ type: 'path', ...path, color: '#FFFFFF', width: width + 0.8 })),
      ...lines.map((path) => ({ type: 'path', ...path, color: CUT_COLOR, width, dash: [2.5 + width * 2, 1.5 + width] })),
    ],
  };
}

/** Il foglio su cui incollare i pezzi: stessa misura, quindi ogni pezzo copre la sua sagoma. */
export function describeBaseSheet(layout, base) {
  const { page, rect, margin } = layout;
  const small = margin < 12;
  const y = margin - 3.5;
  const from = rect.x + (small ? 10 : 13);
  const to = rect.x + Math.min(90, rect.width);
  return {
    page,
    ops: [
      ...(base === 'pale' ? [{ type: 'picture', ...rect, crop: layout.crop, strength: 0.28 }] : []),
      ...cutLines(layout).map((path) => ({ type: 'path', ...path, color: '#8A80A8', width: 0.4 })),
      { type: 'text', x: rect.x, y, size: small ? 8 : 11, color: '#5D5170', value: 'Nome' },
      {
        type: 'path', start: [from, y + 0.5], color: '#8A80A8', width: 0.3,
        curves: [[from, y + 0.5, to, y + 0.5, to, y + 0.5]],
      },
    ],
  };
}
