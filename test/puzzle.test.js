import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CUTS, cutLines, edge, pieceOutline, pieces, reverse } from '../src/cut.js';
import { COUNTS, FORMATS, MAX_SIDE, bestGrid, computeLayout } from '../src/layout.js';
import { tableScale } from '../src/table.js';
import { describeBaseSheet, describeCutSheet } from '../src/sheet.js';

const IMAGES = [{ width: 3000, height: 4000 }, { width: 1600, height: 900 }, { width: 500, height: 500 }, { width: 4000, height: 500 }];
const GRIDS = [[1, 2], [2, 2], [3, 4], [6, 2], [8, 8], [2, 8]];

function* cases() {
  for (const image of IMAGES) for (const [rows, cols] of GRIDS) for (const cut of CUTS) {
    yield { layout: computeLayout({ image, rows, cols, cut }), name: `${image.width}x${image.height} ${rows}x${cols} ${cut}` };
  }
}

function flatten({ start, curves }, steps = 14) {
  const points = [start];
  let [x0, y0] = start;
  for (const [x1, y1, x2, y2, x, y] of curves) {
    for (let i = 1; i <= steps; i += 1) {
      const t = i / steps; const s = 1 - t;
      points.push([
        s ** 3 * x0 + 3 * s * s * t * x1 + 3 * s * t * t * x2 + t ** 3 * x,
        s ** 3 * y0 + 3 * s * s * t * y1 + 3 * s * t * t * y2 + t ** 3 * y,
      ]);
    }
    [x0, y0] = [x, y];
  }
  return points;
}
const area = (points) => points.reduce((sum, [x, y], i) => {
  const [a, b] = points[(i + 1) % points.length];
  return sum + (x * b - a * y) / 2;
}, 0);
const side = ([ax, ay], [bx, by], [cx, cy]) => (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
const crosses = (a, b, c, d) => side(a, b, c) * side(a, b, d) < -1e-9 && side(c, d, a) * side(c, d, b) < -1e-9;

test('i pezzi insieme fanno esattamente l\'immagine', () => {
  for (const { layout, name } of cases()) {
    const areas = pieces(layout).map(({ row, col }) => area(flatten(pieceOutline(layout, row, col))));
    assert.ok(areas.every((value) => value > 0), name);
    const total = areas.reduce((a, b) => a + b, 0);
    assert.ok(Math.abs(total - layout.rect.width * layout.rect.height) < 0.01, name);
  }
});

test('due pezzi vicini hanno lo stesso lato, letto nei due versi', () => {
  const layout = computeLayout({ image: IMAGES[0], rows: 3, cols: 3, cut: 'knob' });
  const right = edge(layout, 'v', 1, 0);
  const outline = JSON.stringify(pieceOutline(layout, 0, 1).curves.slice(-right.curves.length));
  assert.equal(outline, JSON.stringify(reverse(right).curves));
  assert.deepEqual(reverse(reverse(right)), right);
});

test('il contorno di un pezzo non si incrocia mai da solo', () => {
  for (const { layout, name } of cases()) {
    for (const { row, col } of pieces(layout)) {
      const points = flatten(pieceOutline(layout, row, col), 8);
      const last = points.length - 1;
      for (let i = 0; i < last; i += 1) for (let j = i + 2; j < last; j += 1) {
        assert.ok(!crosses(points[i], points[i + 1], points[j], points[j + 1]), `${name} pezzo ${row},${col}`);
      }
    }
  }
});

test('le linee da ritagliare sono il bordo piu\' quelle interne', () => {
  const layout = computeLayout({ image: IMAGES[0], rows: 4, cols: 3, cut: 'wave' });
  assert.equal(cutLines(layout).length, 1 + 3 + 2);
});

test('l\'immagine sta nei margini del foglio e non si deforma', () => {
  for (const image of IMAGES) for (const [format, { short, long, margin }] of Object.entries(FORMATS)) {
    const { page, rect } = computeLayout({ image, rows: 2, cols: 2, cut: 'knob', format });
    assert.deepEqual([page.width, page.height].sort((a, b) => a - b), [short, long]);
    assert.ok(rect.x >= margin - 1e-9 && rect.y >= margin - 1e-9);
    assert.ok(Math.min(rect.x, rect.y) < margin + 1e-9, 'riempie il foglio');
    assert.ok(Math.abs(rect.width / rect.height - image.width / image.height) < 1e-9);
    assert.equal(page.width > page.height, image.width > image.height);
  }
});

test('ogni numero proposto ha una griglia, coi pezzi il piu\' quadrati possibile', () => {
  for (const count of COUNTS) for (const ratio of [0.2, 0.75, 1, 1.5, 6]) {
    const { rows, cols } = bestGrid(count, ratio);
    assert.equal(rows * cols, count);
    assert.ok(rows <= MAX_SIDE && cols <= MAX_SIDE);
  }
  assert.deepEqual(bestGrid(12, 0.75), { rows: 4, cols: 3 });
  assert.deepEqual(bestGrid(12, 1.5), { rows: 3, cols: 4 });
});

test('ogni immagine sta in tutti e due i versi, intera o a riempire', () => {
  for (const image of IMAGES) for (const orientation of ['portrait', 'landscape']) {
    const whole = computeLayout({ image, rows: 2, cols: 2, cut: 'knob', orientation });
    assert.equal(whole.page.width > whole.page.height, orientation === 'landscape');
    assert.deepEqual(whole.crop, { x: 0, y: 0, width: 1, height: 1 });
    for (const focus of [{ x: 0, y: 0 }, { x: 1, y: 1 }]) {
      const { crop, rect, page, margin } = computeLayout({ image, rows: 2, cols: 2, cut: 'knob', orientation, fit: 'fill', focus });
      assert.ok(Math.abs(rect.width - (page.width - 2 * margin)) < 1e-9 && Math.abs(rect.height - (page.height - 2 * margin)) < 1e-9);
      assert.ok(crop.x >= 0 && crop.y >= 0 && crop.x + crop.width <= 1 + 1e-9 && crop.y + crop.height <= 1 + 1e-9);
      const shape = (crop.width * image.width) / (crop.height * image.height);
      assert.ok(Math.abs(shape - rect.width / rect.height) < 1e-6, 'non si deforma');
    }
  }
});

test('in anteprima un formato piu\' grande si vede piu\' grande e sta nel tappetino', () => {
  for (const [width, height] of [[928, 730], [672, 483], [390, 300], [820, 432], [1568, 963], [320, 220]]) {
    for (const orientation of ['portrait', 'landscape']) {
      const sides = Object.keys(FORMATS).map((format) => {
        const layout = computeLayout({ image: IMAGES[0], rows: 2, cols: 2, cut: 'knob', format, orientation });
        const scale = tableScale(width, height, layout);
        assert.ok(layout.page.width * scale < width && layout.page.height * scale < height);
        return layout.page.width * scale;
      });
      for (let i = 1; i < sides.length; i += 1) assert.ok(sides[i] > sides[i - 1] * 1.08, `${width}x${height} ${orientation} ${sides}`);
    }
  }
});

test('avvisa per i pezzi piccoli e per le immagini sgranate', () => {
  const big = computeLayout({ image: IMAGES[0], rows: 2, cols: 2, cut: 'knob' });
  assert.ok(!big.small && !big.blurry);
  assert.ok(computeLayout({ image: IMAGES[0], rows: 8, cols: 8, cut: 'knob' }).small);
  assert.ok(computeLayout({ image: { width: 300, height: 400 }, rows: 2, cols: 2, cut: 'knob' }).blurry);
});

test('la base ha le stesse linee del foglio da ritagliare', () => {
  const layout = computeLayout({ image: IMAGES[1], rows: 3, cols: 4, cut: 'knob' });
  const cut = describeCutSheet(layout, 'medium').ops.filter(({ dash }) => dash).map(({ curves }) => curves);
  const base = describeBaseSheet(layout, 'pale').ops.filter(({ type }) => type === 'path').slice(0, cut.length).map(({ curves }) => curves);
  assert.deepEqual(base, cut);
});
