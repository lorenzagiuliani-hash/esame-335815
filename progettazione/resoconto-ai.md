# Resoconto del lavoro con l'AI

Strumento: **Claude** (Anthropic), modello Claude Opus 5.5, in chat.
Il codice scritto con l'AI viene copiato in VS Code, controllato nel browser e salvato su GitHub con un commit per ogni passo.

## Sessione 1 — Base del sito

- **Fatto da me:** la moodboard (palette, caratteri, riferimenti, pagina delle scelte visive) e il layout della prima pagina.
- **Indicazioni date all'AI:** tre pagine (Jaac.po, Vedo cose, Faccio cose); sfondo sabbia `#E1A32F`; testi e menu marrone `#752802`; nome «JAAC.PO» in Boldonse arancio `#D87702`, in basso a sinistra, largo circa l'85% dello schermo; menu in alto a destra in Futura, sottolineato, in grassetto sulla pagina corrente e al passaggio del mouse, non fisso; sito responsive.
- **Fatto dall'AI:** ha tradotto le mie indicazioni in HTML e CSS, con i colori in variabili e misure che si adattano allo schermo.
- **Verifiche:** pagine a 375, 768, 1280 e 1920 px senza scorrimento orizzontale; navigazione con Tab; un solo h1 per pagina. Contrasto del marrone sul sabbia: 4,6:1. Il titolo arancio aveva un contrasto basso (poi corretto nella sessione 8).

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

- **Indicazioni date all'AI:** titolo della canzone nello stesso stile del titolo delle foto, a sinistra e non al centro; al centro delle particelle che per ora si muovono un po' a caso; sotto a destra, il link «Ascolta la canzone».
- **Correzioni mie:** non volevo che la nuvola pulsasse tutta insieme come un battito, né che sembrasse un fluido chiuso in un rettangolo: volevo un gas di puntini che si muovono da soli e formano forme astratte. Ho dato come riferimento un video e alcune immagini di particelle (spirali, anelli con raggi, archi, nebbie). Ho fatto rimpicciolire il vortice del cursore e togliere la freccia dal link. Ho anche modificato la velocità e altri parametri delle particelle.
- **Fatto dall'AI:** `musica.js` disegna su un `canvas` circa 12.000 puntini che, con un movimento casuale e una leggera corrente, passano ogni 5 secondi da una forma all'altra (nebbia, galassia, archi, sole, anello, onda, due nuclei), mentre la forma gira piano su se stessa; il cursore o il dito crea un piccolo vortice. Lo stile è in `musica.css`.
- **Accessibilità:** il canvas è nascosto ai lettori di schermo (`aria-hidden`); con «riduci movimento» la nuvola resta ferma.
- **Verifiche:** provata su computer e telefono, fluida e senza scorrimento orizzontale.
- **Da fare:** titolo e link veri della canzone; collegare i puntini al ritmo dell'anteprima audio presa con l'API iTunes.

## Sessione 5 — Cursore personalizzato

- **Indicazioni date all'AI:** al posto della freccia, un pallino marrone scuro, che diventa arancione (il colore del nome) quando si passa sopra qualcosa che si può cliccare o con cui si può interagire.
- **Correzioni mie:** il pallino era troppo grande: l'ho fatto rimpicciolire di circa il 30% (da 22 a 16 px).
- **Fatto dall'AI:** `cursore.js` crea il pallino e lo fa seguire al mouse; diventa arancione sopra link, pulsanti, foto, miniature e la nuvola di puntini. Lo stile è in `cursore.css`, collegato a tutte e tre le pagine.
- **Accessibilità:** il pallino funziona solo con il mouse (su telefono e tablet non cambia nulla); se lo script non parte resta il cursore normale; il contorno di focus per chi usa la tastiera resta visibile.
- **Verifiche:** provato sulle tre pagine; il pallino cambia colore sopra il menu, le foto e i link.
- **Problema risolto:** modificando le misure era sparita la riga che arrotonda il pallino (`border-radius: 50%`) e il cursore era diventato quadrato. L'ho risolto reincollando il file completo.

## Sessione 6 — La fotocamera si avvicina alla foto

- **Indicazioni date all'AI:** quando si sceglie una foto, non deve essere la foto ad avvicinarsi ma la «fotocamera» ad avvicinarsi a lei; poi si scorre con lo swipe seguendo il cerchio; tornando indietro ci deve essere uno zoom out. Tutto fluido, senza scatti.
- **Fatto dall'AI:** `foto.js` muove l'intero anello in 3D: avvicinandosi, l'anello gira fino a mettere davanti la foto scelta, si allarga, smette di essere inclinato e le schede si girano di fronte; da vicino si trascina (o si usano le frecce) per spostarsi lungo il cerchio, fermandosi sempre su una foto; «torna indietro» riporta all'anello intero. Le animazioni usano la libreria **GSAP** (da CDN) con curve morbide; **Swiper** non serve più ed è stato tolto.
- **Correzioni mie:** una prima versione ingrandiva solo un rettangolo dalla scheda alla foto: l'ho scartata perché volevo il movimento della fotocamera. «Torna indietro» finiva sopra la foto vicina e non si leggeva: l'ho fatto spostare a sinistra della foto.
- **Accessibilità:** con «riduci movimento» non ci sono animazioni e la foto si apre subito; le frecce e Esc funzionano da tastiera; il titolo della foto è annunciato ai lettori di schermo quando cambia.
- **Verifiche:** provato su computer e telefono: avvicinamento, trascinamento lungo il cerchio e zoom out, senza scorrimento orizzontale.
- **Problema risolto:** incollando il blocco dello zoom al posto di tutto `foto.css`, l'anello aveva perso lo stile; l'ho risolto reincollando il file completo.

## Sessione 7 — Texture sabbia sullo sfondo e sul titolo

- **Indicazioni date all'AI:** lo sfondo doveva avere una texture granulosa, come la sabbia, mantenendo la mia palette: grana fine e macchie morbide, solo più scure dello sfondo, e **ferma**. Ho chiesto di applicare la stessa texture anche dentro le lettere di «JAAC.PO».
- **Fatto dall'AI:** due strati di rumore generati dal browser con un filtro SVG (`feTurbulence`), senza immagini: una grana fine (opacità 0,6) e delle macchie grandi su tutto lo schermo (opacità 0,35), fissati con `body::before` e `body::after`. Sul titolo la texture è dipinta dentro le lettere con `background-clip: text`; se il browser non lo supporta, il nome resta di colore pieno.
- **Scartato:**
  - un'immagine presa da un film come sfondo: diritti d'autore e colori fuori dalla mia palette;
  - granuli chiari;
  - particelle in movimento (`sabbia.js`, poi cancellato): volevo una texture, non particelle;
  - una grana che si muoveva: l'ho voluta ferma.
- **Accessibilità:** la texture è decorativa e non toglie contrasto ai testi; con i colori forzati del sistema (alto contrasto) il titolo torna testo normale.
- **Problema risolto:** si vedevano le giunture fra un riquadro e l'altro della texture; risolto con `stitchTiles` e uno strato di macchie unico che non si ripete.
- **Verifiche:** controllata sulle tre pagine a 375, 768 e 1280 px.

## Sessione 8 — Colori più contrastati

- **Indicazioni date all'AI:** il titolo non aveva abbastanza contrasto per i requisiti (e il cliente è daltonico); ho chiesto di scurire il titolo e anche i testi, per mantenere una differenza fra i due.
- **Fatto dall'AI:** titolo da `#D87702` a `#8A4300` (contrasto sul sabbia da 1,45:1 a 3,3:1, sopra il minimo di 3:1 per i testi grandi); testi e menu da `#752802` a `#471700` (da 4,6:1 a 6,8:1). Cursore e particelle usano gli stessi colori e si sono aggiornati da soli.
- **Verifiche:** contrasti calcolati con la formula WCAG; anteprima controllata, anche con una simulazione del daltonismo.

## Sessione 9 — Navigazione da tastiera

- **Indicazioni date all'AI:** ho deciso di rendere il sito completamente navigabile da tastiera e ho dato indicazioni precise:
  - un link «Salta al contenuto» all'inizio di ogni pagina, nascosto fuori dallo schermo (`top: -10rem`) e visibile solo quando riceve il focus con il Tab;
  - un contorno di focus `3px solid var(--marrone)` (`#471700`) con `outline-offset: 0.25em` su tutti gli elementi interattivi, leggibile sulla texture;
  - nell'anello di «Vedo cose» un solo stop di Tab al posto di 36, con la tecnica del *roving tabindex*: `tabindex="0"` solo sulla scheda attiva e `-1` sulle altre, frecce per spostarsi, Home e Fine per la prima e l'ultima foto, Invio per aprire;
  - la scheda scelta da tastiera diventa marrone scuro con un contorno di 24px e ruota su un lato dell'anello (-65°), dove si vede di fronte; mentre si usa la tastiera l'anello non gira da solo;
  - un testo nascosto per i lettori di schermo (`aria-describedby`) che spiega frecce, Invio ed Esc.
- **Fatto dall'AI:** ha scritto il codice seguendo queste istruzioni in `style.css`, `foto.css`, `foto.js` e nelle tre pagine HTML.
- **Verifiche:** ho controllato le tre pagine usando solo Tab, frecce, Invio ed Esc, a 1440 e 375 px.

## Sessione 10 — Pagina «Faccio cose»: canzoni da iTunes e puntini a ritmo

- **Indicazioni date all'AI:** ho deciso io la struttura della pagina e ho dato indicazioni precise:
  - almeno 3 canzoni di Jaac.po, ognuna con titolo e mese/anno di uscita, presi dall'API iTunes (requisito dell'API esterna senza chiave);
  - per ogni canzone un pulsante tondo avvia/pausa (▶ / ❚❚) per l'anteprima di 30 secondi;
  - sotto ogni canzone la sua nuvola di puntini, con forme astratte diverse per ogni canzone, che si muove in modo evidente a ritmo della musica;
  - le particelle al centro, mai tagliate ai bordi; titolo e data a sinistra, un po' più in alto del centro; «Ascolta la canzone» a destra in basso, alla stessa distanza dal bordo del pulsante a sinistra;
  - il link «Ascolta la canzone» porta al Linktree, così chi visita il sito sceglie l'app;
  - i 4 stati fatti con i puntini e una scritta piccola in Boldonse: un cerchio che gira (caricamento), una X (nessun dato), un punto di domanda con «Riprova» (errore);
  - in fondo alla pagina i link a Instagram, Spotify e SoundCloud e la fonte dell'API.
- **Correzioni mie:**
  - all'inizio comparivano solo 2 canzoni: ho chiesto che fossero almeno 3;
  - il primo pulsante non si cliccava perché finiva sotto il menu: ho fatto lasciare spazio in alto;
  - le particelle sembravano chiuse in un rettangolo e venivano tagliate: le ho volute al centro con più spazio intorno;
  - il movimento a ritmo era poco visibile: l'ho fatto rendere più evidente;
  - ho regolato la posizione di «Ascolta la canzone», lo spazio tra titolo e data e il rientro dai bordi, uguale ai due lati;
  - sopra le nuove nuvole il cursore non diventava più arancione: l'ho fatto correggere.
- **Fatto dall'AI:**
  - `canzone.js` cerca le canzoni su iTunes per nome, poi chiede tutte quelle del suo profilo con il numero dell'artista; tiene le 3 più recenti senza doppioni;
  - l'anteprima suona con un normale lettore audio, così si sente sempre;
  - per il ritmo l'anteprima viene scaricata e analizzata a parte: bassi sotto i 150 Hz e volume;
  - `musica.js` può creare più nuvole: ognuna ha le sue forme e, a ogni colpo di cassa, si allarga del 35%, i puntini diventano più grandi e vengono spinti verso l'esterno; ogni 4 colpi cambia forma;
  - gli stili nuovi sono in `canzone.css`.
- **Problema risolto:** nella prima versione l'anteprima non si sentiva, perché l'audio passava dall'analizzatore del browser e questo, con i file di Apple, restituiva silenzio. Ora l'audio e il calcolo del ritmo sono separati: se il ritmo non si può calcolare, la canzone suona lo stesso.
- **Accessibilità:**
  - i pulsanti hanno un'etichetta per i lettori di schermo che cambia («Avvia» / «Metti in pausa l'anteprima di…»);
  - gli stati vengono annunciati ai lettori di schermo;
  - le nuvole sono nascoste ai lettori (`aria-hidden`);
  - con «riduci movimento» i puntini restano fermi;
  - le nuvole fuori dallo schermo si fermano, così il sito resta fluido.
- **Fonte e licenza:** iTunes Search API di Apple (https://performance-partners.apple.com/search-api); le anteprime sono fornite da Apple a scopo promozionale e i diritti della musica restano dell'artista. È scritto anche in fondo alla pagina.
- **Verifiche:** ho controllato sul sito pubblicato le canzoni, avvio, pausa, cambio canzone e il movimento a ritmo; i 4 stati sono stati provati anche con dati di prova; il primo pulsante si clicca; le distanze dal bordo sono uguali ai due lati (108 px su computer, 36 px su telefono).

## Sessione 11 — Ritocchi a «Vedo cose» e menu fisso in «Faccio cose»

- **Indicazioni date all'AI:**
  - «← torna indietro» finiva sopra le foto accanto: l'ho fatto spostare sopra la foto aperta, allineato al suo bordo sinistro, così si vedrà bene anche con le foto vere;
  - ho deciso di non mettere la descrizione delle foto: sotto ogni foto restano solo titolo, luogo e data, e le foto sono raggruppate per luogo (link «Guarda le altre foto di…»);
  - la foto aperta deve stare al centro della pagina in altezza, senza il vuoto che restava in basso;
  - in «Faccio cose» il menu deve restare in alto mentre si scorre (sticky); in «Jaac.po» e «Vedo cose» resta com'era.
- **Fatto dall'AI:**
  - in `foto.js` la posizione della foto aperta si calcola dall'altezza dello schermo: il blocco «torna indietro» + foto + testi è centrato, ma non sale mai sotto il menu;
  - «torna indietro» sta 44 px sopra la foto;
  - il testo di descrizione è stato tolto da `vedo-cose.html`, `foto.js` e `foto.css`;
  - in `canzone.css` il menu di «Faccio cose» è fisso in alto, con lo stesso sfondo sabbia e la stessa grana della pagina (`background-attachment: fixed`), così non si vede il bordo e le canzoni passano sotto senza sovrapporsi alle scritte.
- **Verifiche:** controllato a 1440 e 375 px: la foto aperta è centrata, «torna indietro» non copre le foto accanto, il menu di «Faccio cose» resta in alto scorrendo e si clicca.

## Sessione 12 — Testo di presentazione della home

- **Indicazioni date all'AI:** ho tolto il lorem ipsum e ho scritto io il testo, in prima persona come se parlasse Jaac.po, su tre righe:
  «Nulla di serio, ma tutto importante.
  Qui ci sono i posti che ho visto e un po' di musica che ho fatto.
  Niente di definitivo, solo quello che per adesso vale la pena tenere.»
  Ho chiesto che dopo ogni punto il testo vada a capo.
- **Correzioni mie:** l'AI aveva proposto un testo in terza persona («Jaac.po guarda le cose e le fotografa…»): l'ho scartato, perché nel sito parla lui in prima persona, e ho tenuto solo l'idea dei posti visti e della musica fatta.
- **Fatto dall'AI:** gli a capo sono scritti nell'HTML con `<br>`; `particelle.js` è stato modificato perché, quando divide il testo in parole per le particelle, tenga gli a capo al loro posto (prima li cancellava e le frasi finivano tutte di seguito).
- **Problema risolto:** sul sito il testo all'inizio non andava a capo perché era rimasta la versione vecchia di `particelle.js`; l'ho sostituita e ho ricaricato la pagina senza la memoria del browser (Cmd+Shift+R).
- **Verifiche:** controllato a schermo pieno e su telefono: le parole si formano dalle particelle scorrendo e ogni frase comincia su una riga nuova; su schermi stretti le frasi lunghe vanno a capo da sole.