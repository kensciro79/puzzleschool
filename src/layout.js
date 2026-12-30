// Il foglio A4: dove sta l'immagine e quanti pezzi escono. Millimetri, senza DOM.

export const MAX_SIDE = 8;
export const COUNTS = [4, 6, 9, 12, 16, 24];
export const MARGIN = 12; // le stampanti non arrivano al bordo, e sopra ci sta il nome
const A4 = { short: 210, long: 297 };
const MIN_PIECE = 30; // sotto i 3 cm un bambino fatica con le forbici
const MIN_DPI = 75;

export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

/** La griglia di `count` pezzi piu' vicini a un quadrato, per un'immagine larga `ratio` volte l'altezza. */
export function bestGrid(count, ratio) {
  let best = null;
  for (let rows = 1; rows <= MAX_SIDE; rows += 1) {
    const cols = count / rows;
    if (!Number.isInteger(cols) || cols > MAX_SIDE) continue;
    const stretch = Math.abs(Math.log((ratio * rows) / cols));
    if (!best || stretch < best.stretch - 1e-9) best = { rows, cols, stretch };
  }
  return best && { rows: best.rows, cols: best.cols };
}

export function computeLayout({ image, rows, cols, cut }) {
  const ratio = image.width / image.height;
  const landscape = ratio > 1;
  const page = landscape ? { width: A4.long, height: A4.short } : { width: A4.short, height: A4.long };
  const width = Math.min(page.width - 2 * MARGIN, (page.height - 2 * MARGIN) * ratio);
  const height = width / ratio;
  const rect = { x: (page.width - width) / 2, y: (page.height - height) / 2, width, height };
  const piece = { width: width / cols, height: height / rows };
  const dpi = image.width / (width / 25.4);
  return {
    page, rect, rows, cols, cut, piece, dpi,
    count: rows * cols,
    small: Math.min(piece.width, piece.height) < MIN_PIECE,
    blurry: dpi < MIN_DPI,
  };
}

export const formatCm = (mm) => (mm / 10).toLocaleString('it-IT', { maximumFractionDigits: mm < 100 ? 1 : 0 });
