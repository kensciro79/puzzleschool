# 🧩 Puzzle Maker - Scuola dell'Infanzia

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)](https://html.spec.whatwg.org/)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)](https://www.w3.org/Style/CSS/)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)

## 📋 Descrizione del Progetto
Un'applicazione web interattiva per creare puzzle personalizzati da immagini, pensata specificamente per le scuole dell'infanzia. L'app permette di caricare immagini (JPG, PNG, PDF) e trasformarle in puzzle con linee tratteggiate, pronti per essere stampati e ritagliati dai bambini.

## 🎯 Obiettivi
- Fornire uno strumento semplice e intuitivo per gli insegnanti
- Creare puzzle educativi personalizzati per i bambini
- Supportare l'apprendimento attraverso attività manuali e creative
- Permettere la stampa facile dei puzzle per attività di ritaglio

## ✨ Caratteristiche Principali

### ✅ Funzionalità Completate
1. **Caricamento Immagini**
   - Supporto per formati JPG, PNG e PDF
   - Drag & drop o selezione file
   - Conversione automatica PDF in immagine

2. **Generazione Puzzle**
   - Personalizzazione numero di pezzi (2-8 orizzontali, 2-6 verticali)
   - Linee tratteggiate per facilitare il ritaglio
   - Bordi puzzle con effetto ondulato
   - Regolazione spessore linea (1-5 px)

3. **Esportazione PDF**
   - Download del puzzle in formato PDF A4
   - Ottimizzazione per la stampa
   - Mantenimento qualità immagine

4. **Interfaccia User-Friendly**
   - Design colorato e accattivante per bambini
   - Controlli intuitivi con slider
   - Feedback visivo per tutte le azioni
   - Animazioni fluide e responsive

5. **Funzionalità Aggiuntive**
   - Preview in tempo reale del puzzle
   - Sistema di notifiche per successo/errore
   - Reset completo per nuovo puzzle
   - Loading indicator durante elaborazione

## 🚀 Come Utilizzare l'Applicazione

### Passaggi Base:
1. **Carica un'immagine** - Clicca sull'area di upload o trascina il file
2. **Personalizza il puzzle** - Usa gli slider per scegliere:
   - Numero di pezzi orizzontali
   - Numero di pezzi verticali  
   - Spessore delle linee di taglio
3. **Genera il puzzle** - Clicca su "Genera Puzzle"
4. **Scarica il PDF** - Clicca su "Scarica PDF" per salvare il puzzle
5. **Stampa e ritaglia** - Stampa il PDF e lascia che i bambini ritaglino i pezzi

## 🔗 URL e Percorsi

### Percorsi Principali:
- `/` o `/index.html` - Pagina principale dell'applicazione

### File di Progetto:
- `index.html` - Struttura HTML principale
- `css/style.css` - Stili personalizzati e animazioni
- `js/main.js` - Logica JavaScript dell'applicazione

## 📊 Modelli Dati e Strutture

### Struttura Dati Utilizzata:
- **PuzzleMaker Class**
  - `uploadedImage`: Immagine caricata dall'utente
  - `canvas`: Elemento canvas per disegno puzzle
  - `ctx`: Contesto 2D per operazioni grafiche

### Parametri Configurabili:
- `piecesX`: Numero pezzi orizzontali (2-8)
- `piecesY`: Numero pezzi verticali (2-6)
- `lineWidth`: Spessore linee tratteggiate (1-5)

## 🛠 Tecnologie Utilizzate

### Frontend Libraries (CDN):
- **Tailwind CSS** - Styling utility-first
- **Font Awesome** - Icone dell'interfaccia
- **Google Fonts (Fredoka)** - Font child-friendly
- **jsPDF** - Generazione PDF client-side
- **PDF.js** - Lettura e conversione file PDF

## 📈 Prossimi Sviluppi Consigliati

### Miglioramenti Futuri:
1. **Forme Puzzle Avanzate**
   - Implementare veri incastri puzzle invece di linee semplici
   - Aggiungere forme personalizzate per i pezzi

2. **Funzionalità Aggiuntive**
   - Salvare configurazioni preferite
   - Galleria di immagini precaricate
   - Numerazione automatica dei pezzi

3. **Ottimizzazioni**
   - Supporto per immagini ad alta risoluzione
   - Compressione intelligente per PDF più leggeri
   - Preview multipagina per puzzle grandi

4. **Funzionalità Educative**
   - Aggiungere testi o numeri sui pezzi
   - Modalità puzzle con lettere/numeri
   - Template educativi predefiniti

## 🌐 Deployment

Per pubblicare l'applicazione online:
1. Vai alla scheda **Publish** 
2. Clicca sul pulsante di pubblicazione
3. L'applicazione sarà disponibile online con URL pubblico

## 📝 Note Tecniche

### Limitazioni:
- Le operazioni avvengono completamente lato client (browser)
- La dimensione massima delle immagini dipende dalla memoria del browser
- I PDF generati sono ottimizzati per formato A4

### Browser Supportati:
- Chrome/Edge (ultime versioni)
- Firefox (ultime versioni)
- Safari (ultime versioni)
- Richiede JavaScript abilitato

## 🚀 Installazione e Utilizzo

### Utilizzo Locale:
1. Clona la repository:
   ```bash
   git clone https://github.com/[tuo-username]/puzzle-maker.git
   cd puzzle-maker
   ```

2. Apri il file `index.html` nel browser o usa un server locale:
   ```bash
   # Con Python
   python -m http.server 8000
   
   # Con Node.js (http-server)
   npx http-server
   ```

3. Naviga su `http://localhost:8000`

### Demo Online:
Puoi provare l'applicazione direttamente online (aggiungi il link dopo il deployment).

## 🤝 Contribuire

Le contribuzioni sono benvenute! Per contribuire:

1. Fork il progetto
2. Crea un branch per la tua feature (`git checkout -b feature/AmazingFeature`)
3. Commit le tue modifiche (`git commit -m 'Add some AmazingFeature'`)
4. Push al branch (`git push origin feature/AmazingFeature`)
5. Apri una Pull Request

## 📄 Licenza

Distribuito sotto licenza MIT. Vedi `LICENSE` per maggiori informazioni.

## 👨‍💻 Stato Sviluppo

**Versione**: 1.0.0  
**Stato**: ✅ Completato e Funzionante  
**Data Ultimo Aggiornamento**: 2025-01-12

## 📧 Contatti

Per domande o suggerimenti, apri una [issue](https://github.com/[tuo-username]/puzzle-maker/issues) su GitHub.

---

💡 **Suggerimento**: Per risultati ottimali, usa immagini con buon contrasto e colori vivaci che catturino l'attenzione dei bambini!

⭐ **Se ti piace questo progetto, considera di dargli una stella su GitHub!**