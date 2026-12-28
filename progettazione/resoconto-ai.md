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

# Resoconto del lavoro con l'AI

Strumento: **Claude** (Anthropic), modello Claude Opus 5.5, in chat.
Il codice scritto con l'AI viene copiato in VS Code, controllato nel browser e salvato su GitHub con un commit per ogni passo.

## Sessione 1 — Base del sito

- **Fatto da me:** la moodboard (palette, caratteri, riferimenti, pagina delle scelte visive) e il layout della prima pagina.
- **Indicazioni date all'AI:** tre pagine (Jaac.po, Vedo cose, Faccio cose); sfondo sabbia `#E1A32F`; testi e menu marrone `#752802`; nome «JAAC.PO» in Boldonse arancio `#D87702`, in basso a sinistra, largo circa l'85% dello schermo; menu in alto a destra in Futura, sottolineato, in grassetto sulla pagina corrente e al passaggio del mouse, non fisso; sito responsive.
- **Fatto dall'AI:** ha tradotto le mie indicazioni in HTML e CSS, con i colori in variabili e misure che si adattano allo schermo.
- **Verifiche:** pagine a 375, 768, 1280 e 1920 px senza scorrimento orizzontale; navigazione con Tab; un solo h1 per pagina. Contrasto del marrone sul sabbia: 4,6:1. Il titolo arancio ha un contrasto basso per scelta: è un logotipo, escluso dal requisito WCAG 1.4.3.

## Sessione 2 — Animazione della prima pagina: titolo e testo

- **Indicazioni date all'AI:** ho disegnato i tre momenti dell'animazione e ho dato come riferimento delle immagini dell'effetto di dispersione di particelle.
  1. Scorrendo, il nome «JAAC.PO» si allunga verso l'alto (stretch).
  2. Arrivato al massimo torna alla sua forma, in alto sotto il menu.
  3. Sotto compare una breve presentazione, al massimo 5 righe (per ora lorem ipsum), che si forma parola per parola, come quando si legge, da puntini sparsi che si riordinano.
- **Correzioni mie:**
  - sul telefono il nome deve allungarsi fino in alto, senza il limite che l'AI aveva messo;
  - il testo era troppo largo: l'ho fatto restringere a circa 3/4 dello schermo;
  - le particelle erano a tempo e troppo veloci: le ho fatte collegare allo scorrimento, così le parole si formano mentre si scorre e si disfano tornando su;
  - le voci del menu erano troppo grandi: le ho fatte rimpicciolire di circa il 20%.
- **Fatto dall'AI:**
  - `titolo.js` calcola quanto si è scorso e deforma il nome con `scaleY()`, mentre la sezione resta ferma (`position: sticky`);
  - `particelle.js` ricava i punti di ogni parola e li sposta su un `canvas` in base allo scorrimento; quando la parola è formata compare il testo vero.
- **Accessibilità:** il testo vero resta sempre nella pagina ed è leggibile dai lettori di schermo; il canvas è nascosto ai lettori (`aria-hidden`). Con «riduci movimento», o senza JavaScript, nome e testo si vedono subito e fermi.
- **Verifiche:** animazione provata su computer, tablet e telefono, senza scorrimento orizzontale; scorrendo avanti e indietro le parole si formano e si disfano correttamente.


## Sessione 3 — Pagina «Vedo cose»: anello di foto e foto aperta

- **Indicazioni date all'AI:** ho disegnato il layout della foto aperta e dato come riferimento un anello di foto in 3D. L'anello gira sempre da solo, ma si può anche far girare toccandolo o trascinandolo; tutte le schede blu `#0510F5` finché non avrò le foto vere. Nella foto aperta: foto grande al centro, le altre ai lati più in basso, poi titolo, luogo e data, una descrizione di 2 righe (lorem ipsum) e il link «Guarda le altre foto di...»; «← torna indietro» con la freccia, in grassetto al passaggio del mouse. Le grandezze dei testi le ho date io nel layout.
- **Fatto dall'AI:** l'anello in CSS 3D (`perspective`, `rotateY`) con `foto.js`, con un'inerzia dopo il trascinamento; la foto aperta con la libreria **Swiper** (da CDN), che permette lo swipe col dito, il trascinamento e le frecce della tastiera; sotto, la griglia delle altre foto dello stesso luogo. Lo stile è in un file a parte, `foto.css`.
- **Accessibilità:** ogni scheda è un pulsante con un'etichetta per i lettori di schermo; «torna indietro» funziona anche con Esc; con «riduci movimento» l'anello non gira da solo.
- **Verifiche:** provata su computer e telefono, senza scorrimento orizzontale; il link «Guarda le altre foto» porta alla griglia giusta.
- **Da fare:** sostituire i rettangoli blu con le foto vere, prese da Supabase.

# Resoconto del lavoro con l'AI

Strumento: **Claude** (Anthropic), modello Claude Opus 5.5, in chat.
Il codice scritto con l'AI viene copiato in VS Code, controllato nel browser e salvato su GitHub con un commit per ogni passo.

## Sessione 1 — Base del sito

- **Fatto da me:** la moodboard (palette, caratteri, riferimenti, pagina delle scelte visive) e il layout della prima pagina.
- **Indicazioni date all'AI:** tre pagine (Jaac.po, Vedo cose, Faccio cose); sfondo sabbia `#E1A32F`; testi e menu marrone `#752802`; nome «JAAC.PO» in Boldonse arancio `#D87702`, in basso a sinistra, largo circa l'85% dello schermo; menu in alto a destra in Futura, sottolineato, in grassetto sulla pagina corrente e al passaggio del mouse, non fisso; sito responsive.
- **Fatto dall'AI:** ha tradotto le mie indicazioni in HTML e CSS, con i colori in variabili e misure che si adattano allo schermo.
- **Verifiche:** pagine a 375, 768, 1280 e 1920 px senza scorrimento orizzontale; navigazione con Tab; un solo h1 per pagina. Contrasto del marrone sul sabbia: 4,6:1. Il titolo arancio ha un contrasto basso per scelta: è un logotipo, escluso dal requisito WCAG 1.4.3.

## Sessione 2 — Animazione della prima pagina: titolo e testo

- **Indicazioni date all'AI:** ho disegnato i tre momenti dell'animazione e ho dato come riferimento delle immagini dell'effetto di dispersione di particelle.
  1. Scorrendo, il nome «JAAC.PO» si allunga verso l'alto (stretch).
  2. Arrivato al massimo torna alla sua forma, in alto sotto il menu.
  3. Sotto compare una breve presentazione, al massimo 5 righe (per ora lorem ipsum), che si forma parola per parola, come quando si legge, da puntini sparsi che si riordinano.
- **Correzioni mie:**
  - sul telefono il nome deve allungarsi fino in alto, senza il limite che l'AI aveva messo;
  - il testo era troppo largo: l'ho fatto restringere;
  - le particelle erano a tempo e troppo veloci: le ho fatte collegare allo scorrimento, così le parole si formano mentre si scorre e si disfano tornando su;
  - le voci del menu erano troppo grandi: le ho fatte rimpicciolire.
- **Fatto dall'AI:**
  - `titolo.js` calcola quanto si è scorso e deforma il nome con `scaleY()`, mentre la sezione resta ferma (`position: sticky`);
  - `particelle.js` ricava i punti di ogni parola e li sposta su un `canvas` in base allo scorrimento; quando la parola è formata compare il testo vero.
- **Accessibilità:** il testo vero resta sempre nella pagina ed è leggibile dai lettori di schermo; il canvas è nascosto ai lettori (`aria-hidden`). Con «riduci movimento», o senza JavaScript, nome e testo si vedono subito e fermi.
- **Verifiche:** animazione provata su computer, tablet e telefono, senza scorrimento orizzontale; scorrendo avanti e indietro le parole si formano e si disfano correttamente.
- **Problema risolto:** incollando il CSS si era creato un errore, segnalato da VS Code, e la pagina non scorreva. L'ho risolto reincollando il file completo.

## Sessione 3 — Pagina «Vedo cose»: anello di foto e foto aperta

- **Indicazioni date all'AI:** ho disegnato il layout della foto aperta e dato come riferimento un anello di foto in 3D. L'anello gira sempre da solo, ma si può anche far girare toccandolo o trascinandolo; tutte le schede blu `#0510F5` finché non avrò le foto vere. Nella foto aperta: foto grande al centro, le altre ai lati più in basso, poi titolo, luogo e data, una descrizione di 2 righe (lorem ipsum) e il link «Guarda le altre foto della Thailandia»; «← torna indietro» con la freccia, in grassetto al passaggio del mouse. Le grandezze dei testi le ho date io nel layout.
- **Fatto dall'AI:** l'anello in CSS 3D (`perspective`, `rotateY`) con `foto.js`, con un'inerzia dopo il trascinamento; la foto aperta con la libreria **Swiper** (da CDN), che permette lo swipe col dito, il trascinamento e le frecce della tastiera; sotto, la griglia delle altre foto dello stesso luogo. Lo stile è in un file a parte, `foto.css`.
- **Correzioni mie:** i testi erano troppo grandi. Ho fatto rimpicciolire di circa il 40% il testo della home (largo al massimo fin dove arriva la «C» del nome), il menu (più leggero, con la sottolineatura più sottile) e i testi della foto aperta. Il nome «JAAC.PO» resta com'è.
- **Accessibilità:** ogni scheda è un pulsante con un'etichetta per i lettori di schermo; «torna indietro» funziona anche con Esc; con «riduci movimento» l'anello non gira da solo.
- **Verifiche:** provata su computer e telefono, senza scorrimento orizzontale; il link «Guarda le altre foto» porta alla griglia giusta.
- **Da fare:** sostituire i rettangoli blu con le foto vere, prese da Supabase.

## Sessione 4 — Pagina «Faccio cose»: musica

- **Indicazioni date all'AI:** titolo della canzone nello stesso stile del titolo delle foto, a sinistra e non al centro; al centro delle particelle che si muovono un po' a caso per ora; sotto a destra, il link «Ascolta la canzone».
- **Correzioni mie:** non volevo che la nuvola pulsasse tutta insieme come un battito, né che sembrasse un fluido chiuso in un rettangolo: volevo un gas di puntini che si muovono da soli e formano forme astratte. Ho dato come riferimento un video e alcune immagini di particelle (spirali, anelli con raggi, archi, nebbie). Ho fatto rimpicciolire il vortice del cursore e togliere la freccia dal link. Inoltre ho modificato la velocità e altri parametri delle particellee.
- **Fatto dall'AI:** `musica.js` disegna su un `canvas` circa 12.000 puntini che, con un movimento casuale e una leggera corrente, passano ogni 7 secondi (succesivamente modificato a 5s) da una forma all'altra (nebbia, galassia, archi, sole, anello, onda, due nuclei), mentre la forma gira piano su se stessa; il cursore o il dito crea un piccolo vortice. Lo stile è in `musica.css`.
- **Accessibilità:** il canvas è nascosto ai lettori di schermo (`aria-hidden`); con «riduci movimento» la nuvola resta ferma.
- **Verifiche:** provata su computer e telefono, fluida e senza scorrimento orizzontale.
- **Da fare:** titolo e link veri della canzone; collegare i puntini al ritmo dell'anteprima audio presa con l'API iTunes.

## Sessione 5 — Cursore personalizzato

- **Indicazioni date all'AI:** al posto della freccia, un pallino marrone scuro `#752802`, che diventa arancione `#D87702` (il colore del nome) quando si passa sopra qualcosa che si può cliccare o con cui si può interagire.
- **Correzioni mie:** il pallino era troppo grande: l'ho fatto rimpicciolire di circa il 30% (da 22 a 16 px).
- **Fatto dall'AI:** `cursore.js` crea il pallino e lo fa seguire al mouse; diventa arancione sopra link, pulsanti, foto, miniature e la nuvola di puntini. Lo stile è in `cursore.css`, collegato a tutte e tre le pagine.
- **Accessibilità:** il pallino funziona solo con il mouse (su telefono e tablet non cambia nulla); se lo script non parte resta il cursore normale; il contorno di focus per chi usa la tastiera resta visibile.
- **Verifiche:** provato sulle tre pagine; il pallino cambia colore sopra il menu, le foto e i link.
- **Problema risolto:** modificando le misure era sparita la riga che arrotonda il pallino (`border-radius: 50%`) e il cursore era diventato quadrato. L'ho risolto reincollando il file completo.


## Sessione 6 — La fotocamera si avvicina alla foto

- **Indicazioni date all'AI:** quando si sceglie una foto, non deve essere la foto ad avvicinarsi ma la «fotocamera» ad avvicinarsi a lei; poi si scorre con lo swipe seguendo il cerchio; tornando indietro ci deve essere uno zoom out. Tutto fluido, senza scatti.
- **Fatto dall'AI:** `foto.js` muove l'intero anello in 3D: avvicinandosi, l'anello gira fino a mettere davanti la foto scelta, si allarga, smette di essere inclinato e le schede si girano di fronte; da vicino si trascina (o si usano le frecce) per spostarsi lungo il cerchio, fermandosi sempre su una foto; «torna indietro» riporta all'anello intero. Le animazioni usano la libreria **GSAP** (da CDN) con curve morbide; **Swiper** non serve più ed è stato tolto.
- **Correzioni mie:** una prima versione ingrandiva solo un rettangolo dalla scheda alla foto: l'ho scartata perché volevo il movimento della fotocamera. «Torna indietro» finiva sopra la foto vicina e non si leggeva: ora è sopra la foto, a sinistra.
- **Accessibilità:** con «riduci movimento» non ci sono animazioni e la foto si apre subito; le frecce e Esc funzionano da tastiera; il titolo della foto è annunciato ai lettori di schermo quando cambia.
- **Verifiche:** provato su computer e telefono: avvicinamento, trascinamento lungo il cerchio e zoom out, senza scorrimento orizzontale.
- **Problema risolto:** incollando il blocco dello zoom al posto di tutto `foto.css`, l'anello aveva perso lo stile; l'ho risolto tornando indietro e reincollando la parte di file.


## Sessione 8 — Colori più contrastati

- **Indicazioni date all'AI:** il titolo non aveva abbastanza contrasto per i requisiti (e il cliente è daltonico); ho chiesto di scurire il titolo e anche i testi, per mantenere una differenza fra i due.
- **Fatto dall'AI:** titolo da `#D87702` a `#8A4300` (contrasto sul sabbia da 1,45:1 a 3,3:1, sopra il minimo di 3:1 per i testi grandi); testi e menu da `#752802` a `#471700` (da 4,6:1 a 6,8:1). Cursore e particelle usano gli stessi colori e si sono aggiornati da soli.
- **Verifiche:** contrasti calcolati con la formula WCAG; anteprima controllata.

