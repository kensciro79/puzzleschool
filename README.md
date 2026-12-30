# Puzzle Maker

Trasforma un'immagine o una pagina di PDF in un puzzle da stampare (A6, A5, A4, A3 o A2), ritagliare e ricomporre.
Per la scuola dell'infanzia. Pagina statica, senza build e senza CDN.

```bash
npm run serve   # http://localhost:5189
npm test
npm run copertina   # rigenera cover.webp da strumenti/cover.html
```

| File | Cosa fa |
|---|---|
| `src/cut.js` | geometria del taglio: dritto, a onde, a incastro (senza DOM) |
| `src/layout.js` | formati del foglio, griglia, misura dei pezzi, avvisi (senza DOM) |
| `src/sheet.js` | cosa c'e' sul foglio da ritagliare e sul foglio base |
| `src/paint.js` | disegna quell'elenco su canvas (anteprima) o su jsPDF (stampa) |
| `src/table.js` | il tappetino da 1 cm a quadretto e i pezzi separati |
| `src/picture.js` | apre immagini e PDF |
| `src/export.js` | il PDF da scaricare |
| `src/app.js` | stato e comandi |

In `vendor/`: jsPDF 3.0.1 (MIT) e pdf.js 5.6.205 (Apache 2.0), caricati solo quando servono.
