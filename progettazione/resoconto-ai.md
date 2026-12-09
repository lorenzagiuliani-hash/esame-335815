# Resoconto del lavoro con l'AI

Strumento usato: **Claude** (Anthropic), modello Claude Opus 5.5, in chat.
Il codice viene scritto con l'AI, copiato in VS Code, controllato nel browser e salvato su GitHub con un commit per ogni passo.

## Sessione 1 — Base del sito

**Che cosa ho fatto io**
- La **moodboard** l'ho fatta io: palette (sabbia `#E1A32F`, marrone `#752802`, arancio `#D87702`), caratteri (Boldonse e Futura) e immagini di riferimento. Ho scritto anche la pagina delle scelte visive, con gli esempi di codice.
- Ho disegnato il **layout della prima pagina** con lo sfondo e le posizioni degli elementi, e l'ho dato all'AI come riferimento.

**Che cosa ho chiesto**
- Di creare da zero la base del sito con tre pagine (Jaac.po, Vedo cose, Faccio cose), seguendo le mie indicazioni precise:
  - sfondo sabbia su tutte le pagine;
  - la scritta «JAAC.PO» in Boldonse, color arancio, in basso a sinistra, larga circa l'85% dello schermo;
  - il menu in alto a destra, in Futura, color marrone e sottolineato, con le dimensioni del mio layout;
  - il grassetto sulla pagina in cui ci si trova e passando sopra con il mouse;
  - un menu che non resta fisso ma scorre via con la pagina.
- Che il sito sia **responsive**, cioè che funzioni su telefono, tablet e computer.

**Che cosa è stato usato, modificato o scartato**
- **Usato:** i colori e i caratteri sono definiti una sola volta in `style.css`, con variabili (`--sabbia`, `--marrone`, `--arancio`), così si cambiano in un punto solo.
- **Usato:** per il titolo e il margine l'AI ha usato misure che si adattano allo schermo (`vw` e `clamp()`), per mantenere le proporzioni del mio layout su ogni dispositivo.
- **Modificato:** sul telefono il titolo è leggermente più grande (16,4vw invece di 15,5vw), per occupare tutta la larghezza disponibile senza uscire dallo schermo.

**Come ho verificato**
- Ho aperto le pagine nel browser e controllato che il menu porti alle tre pagine.
- Ho controllato il sito a 375, 768, 1280 e 1920 px di larghezza: non c'è scorrimento orizzontale e il titolo resta dentro lo schermo.
- Ho controllato la navigazione con il tasto Tab: il focus si vede sulle voci del menu.
- Ho verificato che ogni pagina abbia `lang="it"`, un titolo della scheda diverso e un solo h1.
- Contrasto: il marrone sul sabbia è circa 4,6:1, sopra il minimo di 4,5:1 per i testi. Il titolo arancio sul sabbia ha un contrasto basso, ed è una scelta voluta: «JAAC.PO» funziona come logotipo, e le regole WCAG (criterio 1.4.3) escludono i logotipi dal requisito di contrasto. Il nome si legge comunque nel menu e nel titolo della scheda.

**Problemi risolti**
- Il passaggio al grassetto faceva spostare le voci del menu. Ora il testo in grassetto è già presente in modo invisibile (`::after`), così lo spazio è riservato e le voci restano ferme.
- Futura non è un carattere web gratuito. Dove non è installata (Windows, Android) compare Jost da Google Fonts, che ha forme simili.
