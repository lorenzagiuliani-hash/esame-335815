// JAAC.PO — il testo di presentazione che si forma da particelle sparse
// Parola per parola, come quando si legge, dei puntini sparsi si riordinano
// fino a formare la parola; poi al posto dei puntini compare il testo vero.
// L'effetto segue lo scorrimento: più si scorre, più le parole si formano;
// tornando su, le parole si disfano di nuovo in puntini.
// Il testo vero resta sempre nella pagina: i puntini sono solo un disegno sopra (canvas).

(function () {
  const testo = document.getElementById('presentazione');
  if (!testo) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // Impostazioni: modificale per cambiare l'effetto
  const impostazioni = {
    finestra: 0.22,     // quanta parte dello scorrimento serve a ogni parola (0-1): più alto = più lento
    dispersione: 1.6,   // quanto lontano partono i puntini (in proporzione all'altezza del testo)
    grandezza: 1.6      // grandezza di ogni puntino, in pixel
  };

  const MARGINE = 80; // spazio intorno al testo in cui i puntini possono partire

  // 1. Divide il testo in parole, ognuna dentro uno <span>.
  //    Gli a capo (<br>) scritti nell'HTML restano dove sono.
  const pezzi = [];
  testo.childNodes.forEach((nodo) => {
    if (nodo.nodeName === 'BR') pezzi.push('\n');
    else pezzi.push(...nodo.textContent.trim().split(/\s+/).filter(Boolean));
  });
  testo.textContent = '';
  pezzi.forEach((pezzo, i) => {
    if (pezzo === '\n') {
      testo.append(document.createElement('br'));
      return;
    }
    const span = document.createElement('span');
    span.className = 'parola';
    span.textContent = pezzo;
    testo.append(span);
    if (i < pezzi.length - 1 && pezzi[i + 1] !== '\n') testo.append(' ');
  });
  document.documentElement.classList.add('particelle');
  const spans = testo.querySelectorAll('.parola');

  // 2. La "tela" su cui si disegnano i puntini, sopra al testo
  const tela = document.createElement('canvas');
  tela.className = 'tela-particelle';
  tela.setAttribute('aria-hidden', 'true');
  testo.append(tela);
  const ctx = tela.getContext('2d');

  let puntini = [];
  let pronto = false;   // i puntini sono già stati calcolati?
  let ultimo = 0;       // ultimo avanzamento ricevuto

  // Rallenta alla fine del movimento
  function morbido(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  // Momento (da 0 a 1) in cui inizia a formarsi ogni parola
  function inizioParola(indice) {
    return (indice / spans.length) * (1 - impostazioni.finestra);
  }

  // Trova i punti "pieni" di una parola disegnandola su una tela nascosta
  function campiona(span, indice, origine) {
    const stile = getComputedStyle(span);
    const font = stile.fontStyle + ' ' + stile.fontWeight + ' ' + stile.fontSize + ' ' + stile.fontFamily;
    const grandezzaTesto = parseFloat(stile.fontSize);
    const box = span.getBoundingClientRect();

    const prova = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    prova.font = font;
    const misure = prova.measureText(span.textContent);
    const larghezza = Math.ceil(box.width) + 4;
    const altezza = Math.ceil(box.height) + 4;
    prova.canvas.width = larghezza;
    prova.canvas.height = altezza;
    prova.font = font;
    prova.fillStyle = '#000';
    prova.fillText(span.textContent, 0, misure.fontBoundingBoxAscent);

    const dati = prova.getImageData(0, 0, larghezza, altezza).data;
    const passo = Math.max(1.5, grandezzaTesto / 14);
    const dx = box.left - origine.left + MARGINE;
    const dy = box.top - origine.top + MARGINE;
    const raggio = grandezzaTesto * impostazioni.dispersione;

    for (let y = 0; y < altezza; y += passo) {
      for (let x = 0; x < larghezza; x += passo) {
        const a = dati[(Math.floor(y) * larghezza + Math.floor(x)) * 4 + 3];
        if (a > 128) {
          const angolo = Math.random() * Math.PI * 2;
          const distanza = raggio * Math.sqrt(Math.random());
          puntini.push({
            arrivoX: dx + x,
            arrivoY: dy + y,
            partenzaX: dx + x + Math.cos(angolo) * distanza * 1.8,
            partenzaY: dy + y + Math.sin(angolo) * distanza,
            inizio: inizioParola(indice) + Math.random() * impostazioni.finestra * 0.25
          });
        }
      }
    }
  }

  function prepara() {
    // Per misurare le parole il testo deve essere al suo posto, senza spostamenti
    const origine = testo.getBoundingClientRect();
    const scala = window.devicePixelRatio || 1;
    tela.style.width = (origine.width + MARGINE * 2) + 'px';
    tela.style.height = (origine.height + MARGINE * 2) + 'px';
    tela.width = Math.round((origine.width + MARGINE * 2) * scala);
    tela.height = Math.round((origine.height + MARGINE * 2) * scala);
    ctx.setTransform(scala, 0, 0, scala, 0, 0);

    puntini = [];
    spans.forEach((span, i) => campiona(span, i, origine));
    pronto = true;
  }

  // Disegna i puntini per un certo avanzamento q (0 = tutto sparso, 1 = testo formato)
  function disegna(q) {
    ctx.clearRect(0, 0, tela.width, tela.height);
    if (q <= 0) {
      spans.forEach((span) => span.classList.remove('visibile'));
      return;
    }

    const durata = impostazioni.finestra * 0.75;
    const dimensione = impostazioni.grandezza;
    ctx.fillStyle = getComputedStyle(testo).color;

    for (const p of puntini) {
      const t = (q - p.inizio) / durata;
      if (t <= 0) continue;
      let trasparenza = 1;
      if (t < 0.15) trasparenza = t / 0.15;                 // i puntini compaiono
      if (t > 1) trasparenza = Math.max(0, 1 - (t - 1) * 3); // e svaniscono quando c'è la parola
      if (trasparenza <= 0) continue;
      const e = morbido(Math.min(t, 1));
      ctx.globalAlpha = trasparenza;
      ctx.fillRect(
        p.partenzaX + (p.arrivoX - p.partenzaX) * e,
        p.partenzaY + (p.arrivoY - p.partenzaY) * e,
        dimensione, dimensione
      );
    }
    ctx.globalAlpha = 1;

    // Quando i puntini di una parola sono quasi arrivati, compare la parola vera
    spans.forEach((span, i) => {
      const formata = q > inizioParola(i) + impostazioni.finestra * 0.85;
      span.classList.toggle('visibile', formata);
    });
  }

  // Funzione usata da titolo.js: riceve l'avanzamento dello scorrimento (0-1)
  window.JaacParticelle = {
    imposta(q) {
      ultimo = q;
      if (q > 0 && !pronto) prepara();
      if (pronto) disegna(q);
    }
  };

  // Se cambia la grandezza della finestra le parole si spostano: si ricalcolano i puntini
  window.addEventListener('resize', () => {
    pronto = false;
    if (ultimo > 0) {
      prepara();
      disegna(ultimo);
    }
  });
})();