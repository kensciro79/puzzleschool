// Apre un'immagine o una pagina di PDF: una copia piena per la stampa, una leggera per l'anteprima.

const MAX_PIXELS = 16_000_000; // oltre, Safari su iPad lascia il canvas vuoto
const PREVIEW_SIDE = 1600;
const PDF_SIDE = 3200; // il lato lungo di un A4 a circa 290 punti per pollice

const WHOLE = { x: 0, y: 0, width: 1, height: 1 };

const isPdf = (blob, name) => blob.type === 'application/pdf' || /\.pdf$/i.test(name);

/** `picture.pages` e `picture.page` servono solo ai PDF; `openPage` apre un'altra pagina dello stesso file. */
export const loadPicture = (blob, name) => (isPdf(blob, name) ? loadPdf(blob, name) : loadImage(blob, name));

async function loadImage(blob, name) {
  const url = URL.createObjectURL(blob);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const { naturalWidth: width, naturalHeight: height } = image;
    if (!width || !height) throw new Error('immagine senza misure');
    return prepare(name, copy(image, width, height, Math.min(1, Math.sqrt(MAX_PIXELS / (width * height)))));
  } finally {
    URL.revokeObjectURL(url);
  }
}

const vendor = (path) => new URL(`../vendor/pdfjs/${path}`, import.meta.url).href;

async function loadPdf(blob, name) {
  const pdfjs = await import(vendor('pdf.min.mjs'));
  pdfjs.GlobalWorkerOptions.workerSrc = vendor('pdf.worker.min.mjs');
  const openPage = async (number) => {
    const task = pdfjs.getDocument({
      data: await blob.arrayBuffer(), wasmUrl: vendor('wasm/'), standardFontDataUrl: vendor('standard_fonts/'),
    });
    try {
      const file = await task.promise;
      const page = await file.getPage(number);
      const base = page.getViewport({ scale: 1 });
      const viewport = page.getViewport({ scale: PDF_SIDE / Math.max(base.width, base.height) });
      const { canvas } = blank(viewport.width, viewport.height);
      await page.render({ canvas, viewport }).promise;
      return { ...prepare(name, canvas), page: number, pages: file.numPages, openPage };
    } finally {
      task.destroy();
    }
  };
  return openPage(1);
}

function prepare(name, full) {
  const { width, height } = full;
  const scale = Math.min(1, PREVIEW_SIDE / Math.max(width, height));
  return { name, width, height, full, preview: scale < 1 ? copy(full, width, height, scale) : full, page: 1, pages: 1 };
}

function blank(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const context = canvas.getContext('2d');
  context.imageSmoothingQuality = 'high';
  context.fillStyle = '#FFFFFF'; // le trasparenze diventano carta, non nero
  context.fillRect(0, 0, canvas.width, canvas.height);
  return { canvas, context };
}

export function copy(source, width, height, scale, crop = WHOLE) {
  const { canvas, context } = blank(width * crop.width * scale, height * crop.height * scale);
  context.drawImage(source, width * crop.x, height * crop.y, width * crop.width, height * crop.height, 0, 0, canvas.width, canvas.height);
  return canvas;
}
