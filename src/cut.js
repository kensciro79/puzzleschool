// Geometria del taglio, in millimetri e senza DOM.
// Ogni lato fra due pezzi si calcola una volta sola: i due vicini usano la stessa curva, uno in un verso e uno nell'altro.
// Una curva e' [x1, y1, x2, y2, x, y]: due punti di controllo e l'arrivo.

export const CUTS = ['straight', 'wave', 'knob'];

const straight = (length) => [[length / 3, 0, (length * 2) / 3, 0, length, 0]];

/** Un'onda sola per lato: parte e finisce sull'incrocio, quindi le linee non si accavallano. */
function wave(length, size) {
  const a = size * 0.13;
  const at = (k) => length * k;
  return [
    [at(0.25), a, at(0.32), a, at(0.5), 0],
    [at(0.68), -a, at(0.75), -a, length, 0],
  ];
}

/** L'incastro classico: collo stretto e testa tonda, grande in proporzione al lato corto del pezzo. */
function knob(length, size) {
  const at = (u, v) => [length / 2 + u * size, v * size];
  const curve = (...points) => points.flatMap(([u, v]) => at(u, v));
  const [x] = at(-0.15, 0);
  return [
    [x / 3, 0, (x * 2) / 3, 0, x, 0],
    curve([-0.07, 0], [-0.045, 0.04], [-0.07, 0.09]),
    curve([-0.125, 0.2], [-0.085, 0.27], [0, 0.27]),
    curve([0.085, 0.27], [0.125, 0.2], [0.07, 0.09]),
    curve([0.045, 0.04], [0.07, 0], [0.15, 0]),
    [length - (x * 2) / 3, 0, length - x / 3, 0, length, 0],
  ];
}

const SHAPES = { straight, wave, knob };

/** Numero fra 0 e 1 che dipende solo dalla posizione: lo stesso puzzle esce sempre uguale. */
export function noise(a, b, c = 0) {
  let h = Math.imul(a + 11, 374761393) ^ Math.imul(b + 7, 668265263) ^ Math.imul(c + 3, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 2 ** 32;
}

/** Il lato `index` della linea `line`: linee orizzontali ('h') dall'alto, verticali ('v') da sinistra. */
export function edge({ rect, rows, cols, cut }, axis, line, index) {
  const width = rect.width / cols;
  const height = rect.height / rows;
  const horizontal = axis === 'h';
  const border = line === 0 || line === (horizontal ? rows : cols);
  const shape = border ? straight : SHAPES[cut];
  const side = noise(line, index, horizontal ? 0 : 1) < 0.5 ? -1 : 1;
  const place = horizontal
    ? (u, v) => [rect.x + index * width + u, rect.y + line * height + v * side]
    : (u, v) => [rect.x + line * width + v * side, rect.y + index * height + u];
  const curves = shape(horizontal ? width : height, Math.min(width, height))
    .map(([a, b, c, d, e, f]) => [...place(a, b), ...place(c, d), ...place(e, f)]);
  return { start: place(0, 0), curves };
}

export function reverse({ start, curves }) {
  const stops = [start, ...curves.map((curve) => curve.slice(4))];
  return {
    start: stops.at(-1),
    curves: curves.map(([a, b, c, d], i) => [c, d, a, b, ...stops[i]]).reverse(),
  };
}

const join = (edges) => ({ start: edges[0].start, curves: edges.flatMap(({ curves }) => curves) });
const range = (count) => Array.from({ length: count }, (_, i) => i);

/** Contorno chiuso di un pezzo, in senso orario. */
export const pieceOutline = (puzzle, row, col) => join([
  edge(puzzle, 'h', row, col),
  edge(puzzle, 'v', col + 1, row),
  reverse(edge(puzzle, 'h', row + 1, col)),
  reverse(edge(puzzle, 'v', col, row)),
]);

/** Tutte le linee da ritagliare: il bordo, poi ogni linea interna da un capo all'altro. */
export function cutLines(puzzle) {
  const { rows, cols } = puzzle;
  const line = (axis, i, count) => join(range(count).map((k) => edge(puzzle, axis, i, k)));
  return [
    join([
      line('h', 0, cols), line('v', cols, rows),
      reverse(line('h', rows, cols)), reverse(line('v', 0, rows)),
    ]),
    ...range(rows - 1).map((i) => line('h', i + 1, cols)),
    ...range(cols - 1).map((i) => line('v', i + 1, rows)),
  ];
}

export const pieces = ({ rows, cols }) => range(rows * cols).map((i) => ({ row: Math.floor(i / cols), col: i % cols }));
