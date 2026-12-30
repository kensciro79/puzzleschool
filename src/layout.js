// Il foglio: dove sta l'immagine e quanti pezzi escono. Millimetri, senza DOM.

export const MAX_SIDE = 8;
export const COUNTS = [4, 6, 9, 12, 16, 24];
// Il margine serve perche' le stampanti non arrivano al bordo, e sopra ci sta il nome.
export const FORMATS = {
  a6: { short: 105, long: 148, margin: 10 },
  a5: { short: 148, long: 210, margin: 10 },
  a4: { short: 210, long: 297, margin: 12 },
  a3: { short: 297, long: 420, margin: 12 },
  a2: { short: 420, long: 594, margin: 12 },
};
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

export const orientationFor = (image) => (image.width > image.height ? 'landscape' : 'portrait');

/** `crop` e' la parte d'immagine che si stampa, in frazioni da 0 a 1; `focus` dice da che parte tenerla. */
export function computeLayout({
  image, rows, cols, cut, format = 'a4', orientation = orientationFor(image), fit = 'whole', focus = { x: 0.5, y: 0.5 },
}) {
  const { short, long, margin } = FORMATS[format];
  const page = orientation === 'landscape' ? { width: long, height: short } : { width: short, height: long };
  const room = { width: page.width - 2 * margin, height: page.height - 2 * margin };
  const ratio = image.width / image.height;
  const roomRatio = room.width / room.height;
  const fill = fit === 'fill';
  const width = fill ? room.width : Math.min(room.width, room.height * ratio);
  const height = fill ? room.height : width / ratio;
  const rect = { x: (page.width - width) / 2, y: (page.height - height) / 2, width, height };
  const part = fill ? { width: Math.min(1, roomRatio / ratio), height: Math.min(1, ratio / roomRatio) } : { width: 1, height: 1 };
  const crop = { x: (1 - part.width) * focus.x, y: (1 - part.height) * focus.y, ...part };
  const piece = { width: width / cols, height: height / rows };
  const dpi = (image.width * crop.width) / (width / 25.4);
  return {
    format, margin, page, rect, crop, rows, cols, cut, piece, dpi,
    count: rows * cols,
    small: Math.min(piece.width, piece.height) < MIN_PIECE,
    blurry: dpi < MIN_DPI,
  };
}

export const formatCm = (mm) => (mm / 10).toLocaleString('it-IT', { maximumFractionDigits: mm < 100 ? 1 : 0 });
