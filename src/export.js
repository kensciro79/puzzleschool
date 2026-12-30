// Il PDF da stampare.
import { paintOnPdf } from './paint.js';

let library = null;
function loadLibrary() {
  library ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = new URL('../vendor/jspdf.umd.min.js', import.meta.url).href;
    script.onload = () => resolve(window.jspdf.jsPDF);
    script.onerror = () => {
      library = null; // cosi' il prossimo tentativo riprova davvero
      script.remove();
      reject(new Error('jsPDF non caricato'));
    };
    document.head.append(script);
  });
  return library;
}

export async function makePdf(picture, pages, format) {
  const JsPDF = await loadLibrary();
  const { width, height } = pages[0].page;
  const orientation = width > height ? 'landscape' : 'portrait';
  const doc = new JsPDF({ unit: 'mm', format, orientation });
  for (const [index, description] of pages.entries()) {
    if (index) doc.addPage(format, orientation);
    paintOnPdf(doc, description, picture.full);
  }
  doc.setProperties({ title: 'Puzzle da ritagliare' });
  return doc.output('blob');
}

export function download(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
