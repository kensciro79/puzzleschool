// Stato dell'app e collegamento con la pagina.
import { COUNTS, MAX_SIDE, bestGrid, clamp, computeLayout, formatCm, orientationFor } from './layout.js';
import { describeBaseSheet, describeCutSheet } from './sheet.js';
import { drawTable, tableScale } from './table.js';
import { loadPicture } from './picture.js';
import { download, makePdf } from './export.js';

const $ = (id) => document.getElementById(id);
const DEFAULTS = {
  picture: null, rows: 3, cols: 4, format: 'a4', cut: 'knob', line: 'medium', base: 'none', view: 'sheet',
  orientation: 'portrait', fit: 'whole', focus: { x: 0.5, y: 0.5 },
};
const DEFAULT_COUNT = 12;
const CUT_NOTES = {
  straight: 'Il più facile con le forbici, per chi comincia.',
  wave: 'Una curva per lato: allena a girare il foglio.',
  knob: 'I pezzi si agganciano: serve già un po\' di mano.',
};
const EXAMPLE = 'Balena di esempio';

let state = { ...DEFAULTS };
let layout = null;
let demo = null; // la balena gia' ritagliata della schermata iniziale
let loading = 0;
let busy = false;

const canvas = $('table');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

/** La griglia di `count` pezzi piu' quadrati, nell'area che l'immagine occupa con queste scelte. */
function gridFor(count, patch = {}) {
  const { picture, ...rest } = { ...state, ...patch };
  const { rect } = computeLayout({ image: picture, ...rest });
  return bestGrid(count, rect.width / rect.height);
}

function update(patch) {
  state = { ...state, ...patch };
  render();
}

/* ---------- Disegno della pagina ---------- */

$('counts').innerHTML = COUNTS.map((count) => `<label><input type="radio" name="count" value="${count}" aria-label="${count} pezzi"><span>${count}</span></label>`).join('');

function render() {
  const { picture, base } = state;
  if (state.view === 'base' && base === 'none') state.view = 'sheet';
  const ready = Boolean(picture);
  layout = ready ? computeLayout({ image: picture, ...state }) : null;

  document.body.dataset.state = ready ? 'ready' : 'empty';
  $('start').hidden = ready;
  for (const id of ['controls', 'downloads', 'stageBar', 'scaleNote']) $(id).hidden = !ready;
  if (ready) {
    renderControls();
    renderTexts();
  }
  renderWarning();
  const movable = ready && canMove();
  canvas.classList.toggle('movable', movable);
  if (movable) canvas.tabIndex = 0;
  else canvas.removeAttribute('tabindex');
  canvas.setAttribute('aria-label', tableLabel() + (movable ? ' Usa le frecce per spostare l\'immagine.' : ''));
  animateTable();
}

function renderControls() {
  const { picture, rows, cols, format, orientation, fit, cut, line, base, view } = state;
  $('pictureName').textContent = picture.name;
  $('pictureName').title = picture.name;
  $('pageControl').hidden = picture.pages < 2;
  $('page').max = picture.pages;
  for (const [name, value] of Object.entries({ rows, cols, page: picture.page })) {
    $(name).value = value;
    const [less, more] = document.querySelectorAll(`[data-stepper="${name}"] button`);
    const other = { rows: cols, cols: rows }[name];
    less.disabled = value <= 1 || value * other <= 2; // un pezzo solo non e' un puzzle
    more.disabled = value >= (name === 'page' ? picture.pages : MAX_SIDE);
  }
  for (const input of document.querySelectorAll('input[name="count"]')) input.checked = Number(input.value) === rows * cols;
  for (const [name, value] of Object.entries({ format, orientation, fit, cut, line, base, view })) {
    document.querySelector(`input[name="${name}"][value="${value}"]`).checked = true;
  }
  $('formats').dataset.orientation = orientation;
  $('fitNote').hidden = !canMove();
  $('cutNote').textContent = CUT_NOTES[cut];
  $('baseView').hidden = base === 'none';
}

function renderTexts() {
  const { count, piece } = layout;
  const detail = document.createElement('span');
  detail.textContent = ` da ${formatCm(piece.width)} × ${formatCm(piece.height)} cm`;
  $('size').replaceChildren(`${count} pezzi`, detail);
}

function renderWarning() {
  const messages = [];
  if (layout?.small) messages.push('Pezzi sotto i 3 cm: sono difficili da ritagliare per un bambino.');
  if (layout?.blurry) messages.push('L\'immagine è piccola: stampata sembrerà sfocata.');
  $('warning').textContent = messages.join(' ');
  $('warning').hidden = !messages.length;
}

function tableLabel() {
  if (!layout) return 'Il disegno di una balena ritagliato in pezzi di puzzle, su un tappetino da taglio.';
  return {
    sheet: `Il foglio ${layout.format.toUpperCase()} con le linee da ritagliare: ${layout.count} pezzi.`,
    pieces: `I ${layout.count} pezzi già ritagliati.`,
    base: 'Il foglio base con le sagome dei pezzi.',
  }[state.view];
}

/* ---------- Tappetino ---------- */

let shown = 1; // 0 foglio intero, 1 pezzi separati
let zoom = 1; // 1 quando il foglio ha la misura del suo formato
let lastSide = 0; // lato lungo del foglio sullo schermo, per partire da li' quando cambia formato
let frame = 0;

const sideOnScreen = () => (layout
  ? tableScale(canvas.clientWidth, canvas.clientHeight, layout) * Math.max(layout.page.width, layout.page.height) : 0);

/** Il foglio si apre nei suoi pezzi o si ricompone, e cresce o si restringe quando cambia formato. */
function animateTable() {
  cancelAnimationFrame(frame);
  const from = shown;
  const side = sideOnScreen();
  const zoomFrom = side && lastSide ? lastSide / side : 1;
  const to = !layout || state.view === 'pieces' ? 1 : 0;
  if ((from === to && Math.abs(zoomFrom - 1) < 0.01) || reducedMotion.matches || document.hidden) {
    shown = to;
    zoom = 1;
    paintTable();
    return;
  }
  const start = performance.now();
  const tick = (now) => {
    const t = clamp((now - start) / 420, 0, 1);
    const eased = 1 - (1 - t) ** 3;
    shown = t === 1 ? to : from + (to - from) * eased;
    zoom = t === 1 ? 1 : zoomFrom + (1 - zoomFrom) * eased;
    paintTable();
    if (t < 1) frame = requestAnimationFrame(tick);
  };
  tick(start);
}

function paintTable() {
  const { clientWidth: width, clientHeight: height } = canvas;
  if (!width || !height) return;
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const pixelWidth = Math.round(width * ratio);
  const pixelHeight = Math.round(height * ratio);
  if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
  }
  const context = canvas.getContext('2d');
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  const scene = layout ? { layout, picture: state.picture.preview } : demo;
  if (!scene) {
    context.clearRect(0, 0, width, height);
    return;
  }
  const sheet = layout && (state.view === 'base' ? describeBaseSheet(layout, state.base) : describeCutSheet(layout, state.line));
  drawTable(context, width, height, { ...scene, sheet, zoom, cut: layout ? shown : 1, hero: !layout });
  lastSide = sideOnScreen() * zoom;
}

new ResizeObserver(paintTable).observe(canvas);
document.fonts.load('500 14px Lexend').then(paintTable, () => {});

/* ---------- Spostare l'immagine quando riempie il foglio ---------- */

const canMove = () => layout.crop.width < 0.999 || layout.crop.height < 0.999;

/** Sposta l'immagine di tot pixel dello schermo. */
function moveBy(dx, dy) {
  const { crop, rect } = layout;
  const scale = tableScale(canvas.clientWidth, canvas.clientHeight, layout);
  const move = (value, pixels, part, side) => (part < 0.999
    ? clamp(value - ((pixels / (side * scale)) * part) / (1 - part), 0, 1) : value);
  update({ focus: { x: move(state.focus.x, dx, crop.width, rect.width), y: move(state.focus.y, dy, crop.height, rect.height) } });
}

let drag = null;
canvas.addEventListener('pointerdown', (event) => {
  if (!layout || !canMove() || !event.isPrimary) return;
  drag = { x: event.clientX, y: event.clientY };
  canvas.setPointerCapture(event.pointerId);
});
canvas.addEventListener('pointermove', (event) => {
  if (!drag || !event.isPrimary || !layout || !canMove()) return;
  const { x, y } = drag;
  drag = { x: event.clientX, y: event.clientY };
  moveBy(event.clientX - x, event.clientY - y);
});
for (const type of ['pointerup', 'pointercancel']) canvas.addEventListener(type, () => { drag = null; });
canvas.addEventListener('keydown', (event) => {
  const direction = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
  if (!direction || !layout || !canMove()) return;
  event.preventDefault();
  moveBy(direction[0] * 12, direction[1] * 12);
});

/* ---------- Immagine ---------- */

async function openPicture(load) {
  const ticket = ++loading; // se ne arriva un'altra, vale l'ultima
  const slow = setTimeout(() => toast('Apro il file…'), 400);
  try {
    const picture = await load();
    if (ticket !== loading) return;
    const count = state.picture ? state.rows * state.cols : DEFAULT_COUNT;
    hideToast();
    // Un'immagine nuova sceglie il verso che le sta meglio; un'altra pagina dello stesso PDF tiene quello scelto.
    const samePdf = state.picture?.openPage && state.picture.openPage === picture.openPage;
    const patch = { picture, focus: { ...DEFAULTS.focus }, orientation: samePdf ? state.orientation : orientationFor(picture) };
    update({ ...patch, ...gridFor(count, patch) });
  } catch (error) {
    if (ticket !== loading) return;
    console.error(error);
    toast(error.name === 'PasswordException'
      ? 'Questo PDF è protetto da una password. Salvane una copia senza password e riprova.'
      : 'Non riesco ad aprire questo file. Prova con un JPG, un PNG o un PDF.');
    if (state.picture) renderControls(); // il numero di pagina torna quello mostrato
  } finally {
    clearTimeout(slow);
  }
}

function openFile(file) {
  if (file && !busy) openPicture(() => loadPicture(file, file.name || 'Immagine incollata'));
}

async function loadExample() {
  const response = await fetch('assets/esempio.svg');
  if (!response.ok) throw new Error(`esempio: ${response.status}`);
  return loadPicture(await response.blob(), EXAMPLE);
}

for (const id of ['choose', 'change']) $(id).addEventListener('click', () => $('file').click());
$('file').addEventListener('change', (event) => {
  openFile(event.target.files[0]);
  event.target.value = ''; // cosi' si puo' riscegliere lo stesso file
});
$('example').addEventListener('click', () => openPicture(async () => demo?.source ?? loadExample()));

let dragDepth = 0;
const carriesFile = (event) => event.dataTransfer?.types.includes('Files');
function showDrop(visible) {
  if (!visible) dragDepth = 0;
  $('drop').hidden = !visible;
}
window.addEventListener('dragenter', (event) => {
  if (!carriesFile(event)) return;
  dragDepth += 1;
  showDrop(true);
});
window.addEventListener('dragleave', (event) => {
  if (!carriesFile(event)) return;
  dragDepth -= 1;
  if (dragDepth <= 0) showDrop(false);
});
window.addEventListener('dragover', (event) => { if (carriesFile(event)) event.preventDefault(); });
window.addEventListener('drop', (event) => {
  if (!carriesFile(event)) return;
  event.preventDefault();
  showDrop(false);
  openFile(event.dataTransfer.files[0]);
});
window.addEventListener('paste', (event) => {
  const file = [...(event.clipboardData?.files ?? [])].find(({ type }) => type.startsWith('image/') || type === 'application/pdf');
  if (file) openFile(file);
});

/* ---------- Comandi ---------- */

function setStepper(name, wanted) {
  if (name === 'page') {
    const page = clamp(wanted, 1, state.picture.pages);
    if (page === state.picture.page) renderControls();
    else if (!busy) openPicture(() => state.picture.openPage(page));
    return;
  }
  const other = name === 'rows' ? state.cols : state.rows;
  update({ [name]: clamp(wanted, other === 1 ? 2 : 1, MAX_SIDE) });
}

for (const stepper of document.querySelectorAll('[data-stepper]')) {
  const name = stepper.dataset.stepper;
  const current = () => (name === 'page' ? state.picture.page : state[name]);
  stepper.addEventListener('click', (event) => {
    const button = event.target.closest('[data-step]');
    if (!button) return;
    setStepper(name, current() + Number(button.dataset.step));
    if (button.disabled) $(name).focus({ preventScroll: true }); // il fuoco non si perde ai limiti
  });
  $(name).addEventListener('change', (event) => {
    setStepper(name, Math.round(Number(event.target.value)) || current());
  });
}

$('counts').addEventListener('change', (event) => {
  update(gridFor(Number(event.target.value)));
});
for (const name of ['format', 'cut', 'line', 'view']) {
  for (const input of document.querySelectorAll(`input[name="${name}"]`)) {
    input.addEventListener('change', () => update({ [name]: input.value }));
  }
}
for (const name of ['orientation', 'fit']) {
  for (const input of document.querySelectorAll(`input[name="${name}"]`)) {
    input.addEventListener('change', () => {
      const patch = { [name]: input.value };
      update({ ...patch, ...gridFor(state.rows * state.cols, patch) });
    });
  }
}
for (const input of document.querySelectorAll('input[name="format"], input[name="orientation"]')) {
  input.addEventListener('change', hideToast); // l'avviso del PDF di prima parla di un'altra carta
}
for (const input of document.querySelectorAll('input[name="base"]')) {
  // Scelta la base, la si guarda subito.
  input.addEventListener('change', () => update({ base: input.value, view: input.value === 'none' ? 'sheet' : 'base' }));
}
$('controls').addEventListener('submit', (event) => event.preventDefault());

$('reset').addEventListener('click', () => {
  const before = state;
  loading += 1;
  update({ ...DEFAULTS });
  $('choose').focus();
  toast('Puzzle tolto dal tavolo.', () => {
    loading += 1;
    update(before);
  });
});

$('pdf').addEventListener('click', async () => {
  if (busy) return;
  busy = true;
  const buttons = ['pdf', 'reset', 'change'].map($);
  const label = $('pdf').textContent;
  buttons.forEach((button) => { button.disabled = true; });
  $('pdf').textContent = 'Preparo il PDF…';
  hideToast();
  const { picture, line, base, format } = state;
  const paper = format.toUpperCase();
  const pages = [describeCutSheet(layout, line)];
  if (base !== 'none') pages.push(describeBaseSheet(layout, base));
  const { count } = layout;
  try {
    await new Promise((resolve) => { setTimeout(resolve, 30); }); // il tempo di mostrare il pulsante cambiato
    download(await makePdf(picture, pages, format), `puzzle-${count}-pezzi-${format}.pdf`);
    toast(pages.length > 1
      ? `PDF scaricato. Stampa le due pagine su carta ${paper}, al 100%.`
      : `PDF scaricato. Stampalo su carta ${paper}, al 100%.`);
  } catch (error) {
    console.error(error);
    toast('Il PDF non è pronto. Controlla la connessione e riprova.');
  } finally {
    busy = false;
    $('pdf').textContent = label;
    buttons.forEach((button) => { button.disabled = false; });
    $('pdf').focus({ preventScroll: true });
  }
});

/* ---------- Avvisi ---------- */

let toastTimer = 0;
function toast(message, undo) {
  const [text, button] = $('toast').children;
  text.textContent = message;
  button.hidden = !undo;
  button.onclick = undo ? () => { hideToast(); undo(); } : null;
  $('toast').classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(hideToast, undo ? 10_000 : 7_000);
}
function hideToast() {
  clearTimeout(toastTimer);
  $('toast').classList.remove('visible');
}

render();
loadExample().then((source) => {
  const grid = bestGrid(DEFAULT_COUNT, source.width / source.height);
  demo = { source, picture: source.preview, layout: computeLayout({ image: source, ...grid, cut: 'knob' }) };
  paintTable();
}, console.error);
