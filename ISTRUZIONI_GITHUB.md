# 📚 Come Caricare il Progetto su GitHub

## 🚀 Guida Passo-Passo per Creare la Repository

### 1️⃣ Crea un Account GitHub (se non ce l'hai)
1. Vai su [github.com](https://github.com)
2. Clicca su "Sign up" e segui le istruzioni

### 2️⃣ Crea una Nuova Repository
1. Accedi a GitHub
2. Clicca sul **+** in alto a destra
3. Seleziona **"New repository"**
4. Compila i campi:
   - **Repository name**: `puzzle-maker`
   - **Description**: "Web app per creare puzzle personalizzati per la scuola dell'infanzia"
   - **Public/Private**: Scegli Public per renderlo accessibile a tutti
   - ❌ **NON** selezionare "Initialize this repository with a README" (abbiamo già il nostro)
5. Clicca **"Create repository"**

### 3️⃣ Scarica e Prepara i File

#### Opzione A: Download Manuale
1. Scarica tutti i file del progetto:
   - `index.html`
   - `css/style.css`
   - `js/main.js`
   - `README.md`
   - `.gitignore`
   - `LICENSE`
   - `package.json`
   - `CONTRIBUTING.md`

2. Crea una cartella sul tuo computer chiamata `puzzle-maker`
3. Organizza i file nella struttura corretta:
```
puzzle-maker/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── main.js
├── README.md
├── .gitignore
├── LICENSE
├── package.json
└── CONTRIBUTING.md
```

### 4️⃣ Carica su GitHub usando Git

#### Se hai Git installato:

1. Apri il terminale/prompt dei comandi
2. Naviga nella cartella del progetto:
```bash
cd percorso/alla/cartella/puzzle-maker
```

3. Inizializza Git:
```bash
git init
```

4. Aggiungi tutti i file:
```bash
git add .
```

5. Crea il primo commit:
```bash
git commit -m "Initial commit: Puzzle Maker per Scuola dell'Infanzia"
```

6. Collega alla repository GitHub (sostituisci [tuo-username]):
```bash
git remote add origin https://github.com/[tuo-username]/puzzle-maker.git
```

7. Carica i file:
```bash
git branch -M main
git push -u origin main
```

### 5️⃣ Alternativa: Upload Manuale via Browser

Se non hai Git installato, puoi caricare i file direttamente da GitHub:

1. Nella tua nuova repository su GitHub, clicca **"uploading an existing file"**
2. Trascina tutti i file e le cartelle nella finestra del browser
3. Scrivi un messaggio di commit: "Initial commit: Puzzle Maker"
4. Clicca **"Commit changes"**

### 6️⃣ Attiva GitHub Pages (per Demo Online)

1. Vai nelle **Settings** della repository
2. Scorri fino a **"Pages"** nella sidebar sinistra
3. In **"Source"**, seleziona:
   - Branch: `main`
   - Folder: `/ (root)`
4. Clicca **"Save"**
5. Dopo qualche minuto, il tuo sito sarà disponibile su:
   ```
   https://[tuo-username].github.io/puzzle-maker/
   ```

### 7️⃣ Aggiorna il README

1. Modifica il file `README.md`
2. Sostituisci tutti i `[tuo-username]` con il tuo username GitHub
3. Aggiungi il link della demo online nella sezione "Demo Online"

## 📝 Comandi Git Utili

```bash
# Vedere lo stato dei file
git status

# Aggiungere modifiche
git add .

# Fare un commit
git commit -m "Descrizione delle modifiche"

# Caricare su GitHub
git push

# Scaricare aggiornamenti
git pull

# Vedere la cronologia
git log --oneline
```

## 🆘 Troubleshooting

### Errore: "remote origin already exists"
```bash
git remote remove origin
git remote add origin https://github.com/[tuo-username]/puzzle-maker.git
```

### Errore: "Permission denied"
- Assicurati di essere loggato su Git:
```bash
git config --global user.email "tua-email@example.com"
git config --global user.name "Tuo Nome"
```

### File troppo grandi
- Controlla che non ci siano file superiori a 100MB
- Usa `.gitignore` per escludere file non necessari

## 🎉 Fatto!

Una volta completati questi passaggi, il tuo progetto sarà:
- ✅ Salvato su GitHub
- ✅ Versionato con Git
- ✅ Accessibile online tramite GitHub Pages
- ✅ Pronto per collaborazioni

## 📧 Supporto

Se hai problemi, puoi:
1. Consultare la [documentazione GitHub](https://docs.github.com)
2. Cercare aiuto su [Stack Overflow](https://stackoverflow.com)
3. Chiedere nella [Community GitHub](https://github.community)

---

💡 **Tip**: Salva questo file per future reference quando dovrai caricare altri progetti su GitHub!