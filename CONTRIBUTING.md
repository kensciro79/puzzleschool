# 🤝 Guida per Contribuire

Grazie per il tuo interesse nel contribuire a Puzzle Maker! Questo documento fornisce le linee guida per contribuire al progetto.

## 📋 Come Contribuire

### 🐛 Segnalare Bug

1. **Verifica** che il bug non sia già stato segnalato nelle [Issues](https://github.com/[tuo-username]/puzzle-maker/issues)
2. Se non trovi una issue esistente, [aprine una nuova](https://github.com/[tuo-username]/puzzle-maker/issues/new)
3. Includi:
   - Descrizione chiara del problema
   - Passi per riprodurre il bug
   - Comportamento atteso vs comportamento attuale
   - Screenshot se applicabile
   - Browser e sistema operativo utilizzati

### 💡 Suggerire Miglioramenti

1. Apri una [nuova issue](https://github.com/[tuo-username]/puzzle-maker/issues/new)
2. Usa il prefisso `[FEATURE]` nel titolo
3. Descrivi chiaramente:
   - La funzionalità proposta
   - Il caso d'uso
   - Possibili implementazioni

### 🔧 Inviare Pull Request

1. **Fork** il repository
2. **Clona** il tuo fork:
   ```bash
   git clone https://github.com/[tuo-username]/puzzle-maker.git
   cd puzzle-maker
   ```

3. **Crea un branch** per la tua feature:
   ```bash
   git checkout -b feature/nome-feature
   ```

4. **Fai le tue modifiche** e committale:
   ```bash
   git add .
   git commit -m "Add: descrizione della feature"
   ```

5. **Push** al tuo fork:
   ```bash
   git push origin feature/nome-feature
   ```

6. **Apri una Pull Request** dal tuo fork al repository principale

## 📝 Standard del Codice

### HTML
- Usa HTML5 semantico
- Includi attributi `alt` per le immagini
- Mantieni una struttura pulita e indentata

### CSS
- Usa classi semantiche
- Evita `!important` quando possibile
- Commenta sezioni complesse
- Mantieni il codice DRY (Don't Repeat Yourself)

### JavaScript
- Usa `const` e `let` invece di `var`
- Commenta funzioni complesse
- Usa nomi di variabili descrittivi
- Gestisci sempre gli errori con try/catch

### Commit Messages
Usa questo formato per i messaggi di commit:
- `Add:` per nuove funzionalità
- `Fix:` per bug fix
- `Update:` per modifiche a funzionalità esistenti
- `Remove:` per rimozione di codice/funzionalità
- `Docs:` per modifiche alla documentazione
- `Style:` per modifiche di formattazione/stile
- `Refactor:` per refactoring del codice

Esempio:
```
Add: supporto per esportazione PNG
Fix: problema con caricamento PDF multipagina
Update: migliorata interfaccia mobile
```

## 🧪 Testing

Prima di inviare una PR, assicurati che:
1. Il codice funzioni su Chrome, Firefox e Safari
2. L'applicazione sia responsive su mobile/tablet
3. Non ci siano errori nella console
4. Le funzionalità esistenti non siano compromesse

## 📚 Risorse Utili

- [MDN Web Docs](https://developer.mozilla.org/)
- [Canvas API Documentation](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API)
- [jsPDF Documentation](https://rawgit.com/MrRio/jsPDF/master/docs/)
- [PDF.js Documentation](https://mozilla.github.io/pdf.js/)

## ❓ Domande?

Se hai domande, sentiti libero di:
- Aprire una [issue](https://github.com/[tuo-username]/puzzle-maker/issues)
- Contattare i maintainer

Grazie per contribuire! 🎉