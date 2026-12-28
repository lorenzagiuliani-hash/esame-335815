// JAAC.PO — pagina "Vedo cose"
// Un anello 3D di foto che gira da solo e si può far girare trascinando.
// Cliccando una foto la "fotocamera" si avvicina all'anello finché quella foto
// riempie la vista; poi trascinando (o con le frecce) ci si sposta lungo il cerchio.
// "← torna indietro" fa lo zoom indietro fino alla vista dell'anello intero.
// Le animazioni sono fatte con GSAP; per ora le foto sono rettangoli blu.

(function () {
  // ---------- Dati di prova ----------
  const luoghi = [
    { nome: 'Thailandia', di: 'della Thailandia', data: 'marzo 2025' },
    { nome: 'Giappone', di: 'del Giappone', data: 'ottobre 2024' },
    { nome: 'Islanda', di: "dell'Islanda", data: 'luglio 2024' }
  ];

  const foto = Array.from({ length: 36 }, (_, i) => ({
    id: i + 1,
    titolo: 'Titolo foto ' + String(i + 1).padStart(2, '0'),
    luogo: luoghi[i % luoghi.length]
    // immagine: 'assets/foto/...jpg'  ← da aggiungere quando ci saranno le foto
  }));

  const movimentoRidotto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const N = foto.length;
  const PASSO = 360 / N;               // gradi fra una foto e la successiva
  const GIRO_DA_SOLO = movimentoRidotto ? 0 : 0.06;

  // ---------- Elementi della pagina ----------
  const vistaAnello = document.getElementById('vista-anello');
  const scena = document.getElementById('scena');
  const anello = document.getElementById('anello');
  const torna = document.getElementById('torna');
  const didascalia = document.getElementById('didascalia');
  const titolo = document.getElementById('scheda-titolo');
  const luogo = document.getElementById('scheda-luogo');
  const linkAltre = document.getElementById('link-altre');
  const sezioneAltre = document.getElementById('altre-foto');
  const titoloAltre = document.getElementById('titolo-altre');
  const grigliaAltre = document.getElementById('griglia-altre');

  function crea(tag, classe, contenuto) {
    const el = document.createElement(tag);
    if (classe) el.className = classe;
    if (contenuto) el.textContent = contenuto;
    return el;
  }

  // Le schede dell'anello
  const carte = foto.map((f, indice) => {
    const carta = crea('button', 'carta');
    carta.type = 'button';
    carta.setAttribute('aria-label', 'Apri ' + f.titolo + ', ' + f.luogo.nome);
    carta.setAttribute('aria-describedby', 'istruzioni-anello');
    // Con il tasto Tab si entra nell'anello su una sola foto; poi ci si sposta con le frecce
    carta.tabIndex = indice === 0 ? 0 : -1;
    carta.addEventListener('click', () => {
      if (trascinato) return;
      if (modo === 'anello') apri(indice);
      else if (modo === 'foto' && indice !== attuale) vai(indice);
    });
    anello.append(carta);
    return carta;
  });

  // ---------- Lo stato della "fotocamera" ----------
  // vicino: 0 = anello intero visto da lontano, 1 = fotocamera davanti a una foto
  // rotazione: quanto è girato l'anello, in gradi
  const stato = { vicino: 0, rotazione: 0 };
  let modo = 'anello';     // 'anello', 'foto' oppure 'movimento' (durante lo zoom)
  let attuale = 0;         // foto davanti alla fotocamera
  let velocita = 0;        // inerzia dopo il trascinamento dell'anello
  let m = {};              // misure, ricalcolate quando cambia la finestra

  function limita(v, min, max) {
    return Math.min(Math.max(v, min), max);
  }

  function mescola(a, b, t) {
    return a + (b - a) * t;
  }

  // Angolo fra -180 e 180 gradi
  function normalizza(gradi) {
    return ((gradi % 360) + 540) % 360 - 180;
  }

  function misura() {
    const lw = window.innerWidth;
    const lh = window.innerHeight;
    const telefono = lw <= 800;

    // Grandezza della foto quando la fotocamera è vicina (come nel layout)
    const larghezza = telefono ? lw * 0.8 : Math.min(lw * 0.48, 920);
    const altezza = larghezza * (telefono ? 0.75 : 0.5);

    // Vista da lontano: schede piccole su un anello come prima
    const schedaLontana = limita(lw * 0.08, 60, 170);
    const scalaLontana = schedaLontana / larghezza;
    const raggioLontano = Math.min(lw * (telefono ? 0.42 : 0.3), lh * 0.45, 640) / scalaLontana;

    // Vista da vicino: l'anello si allarga, così le foto vicine si vedono appena ai lati
    const spazio = lw * 0.05;
    const raggioVicino = (larghezza + spazio) / Math.sin(PASSO * Math.PI / 180);

    // Dove sta la foto da vicino: al centro della pagina in altezza, contando anche
    // "torna indietro" sopra e i testi sotto; mai però sotto il menu
    const spazioTesti = telefono ? 110 : 130;   // titolo, luogo e data, link sotto la foto
    const minimo = telefono ? 104 : 110;        // spazio per il menu e per "torna indietro"
    const sopraFoto = Math.max(minimo, (lh - altezza - spazioTesti) / 2);
    const box = scena.getBoundingClientRect();
    const spazioSopra = parseFloat(getComputedStyle(scena).paddingTop) || 0;
    const centroAnello = spazioSopra + (box.height - spazioSopra) / 2;
    const spostaGiu = sopraFoto + altezza / 2 - centroAnello;

    m = { larghezza, altezza, scalaLontana, raggioLontano, raggioVicino, sopraFoto, spostaGiu, telefono };

    anello.style.setProperty('--larghezza-carta', larghezza + 'px');
    anello.style.setProperty('--altezza-carta', altezza + 'px');
    vistaAnello.style.setProperty('--larghezza-carta', larghezza + 'px');

    // Testi sotto la foto vicina; "torna indietro" sopra la foto, allineato al suo bordo sinistro,
    // così non finisce sopra le foto accanto
    didascalia.style.top = (sopraFoto + altezza) + 'px';
    didascalia.style.width = larghezza + 'px';
    torna.style.top = (sopraFoto - 44) + 'px';

    disegna();
  }

  // Disegna l'anello per lo stato attuale
  function disegna() {
    const k = stato.vicino;
    const scala = mescola(m.scalaLontana, 1, k);
    const raggio = mescola(m.raggioLontano, m.raggioVicino, k);
    // Distanza della foto davanti: diminuisce in modo regolare, così la fotocamera avanza senza scatti
    const davanti = mescola(m.scalaLontana * m.raggioLontano, 0, k);
    const profondita = davanti - scala * raggio;
    const inclinazione = mescola(-20, 0, k);
    const giroCarta = mescola(90, 0, k);   // da lontano le schede sono "di taglio", da vicino di fronte
    const bordo = (1 - k) * 2 / scala;

    anello.style.transform =
      'translateY(' + (m.spostaGiu * k) + 'px) translateZ(' + profondita + 'px) ' +
      'rotateX(' + inclinazione + 'deg) rotateY(' + stato.rotazione + 'deg) scale3d(' + scala + ',' + scala + ',' + scala + ')';
    anello.style.setProperty('--bordo', bordo + 'px');

    carte.forEach((carta, i) => {
      carta.style.transform = 'rotateY(' + (i * PASSO) + 'deg) translateZ(' + raggio + 'px) rotateY(' + giroCarta + 'deg)';
      // Da vicino si vedono solo la foto davanti e quelle accanto
      const angolo = Math.abs(normalizza(i * PASSO + stato.rotazione));
      const lontana = limita((angolo - PASSO * 1.3) / PASSO, 0, 1);
      const trasparenza = 1 - k * lontana;
      carta.style.opacity = trasparenza;
      carta.style.visibility = trasparenza < 0.02 ? 'hidden' : 'visible';
    });
  }

  // Animazione con GSAP (se la libreria non si carica, il cambio avviene subito)
  function anima(valori, durata, curva, fine) {
    if (window.gsap && !movimentoRidotto) {
      gsap.killTweensOf(stato);
      gsap.to(stato, Object.assign({}, valori, { duration: durata, ease: curva, onUpdate: disegna, onComplete: fine }));
    } else {
      Object.assign(stato, valori);
      disegna();
      if (fine) fine();
    }
  }

  // Rotazione che porta la foto i davanti alla fotocamera, scegliendo la strada più corta
  function rotazionePer(i) {
    const obiettivo = -i * PASSO;
    return stato.rotazione + normalizza(obiettivo - stato.rotazione);
  }

  // Da lontano le schede davanti sono "di taglio": con la tastiera porto la foto scelta
  // su un lato dell'anello, dove si vede bene di fronte
  const LATO = -65;
  function rotazioneDiLato(i) {
    const obiettivo = -i * PASSO + LATO;
    return stato.rotazione + normalizza(obiettivo - stato.rotazione);
  }

  // ---------- Testi della foto davanti ----------
  function aggiornaTesti() {
    const f = foto[attuale];
    titolo.textContent = f.titolo;
    luogo.textContent = f.luogo.nome + ', ' + f.luogo.data;
    linkAltre.textContent = 'Guarda le altre foto ' + f.luogo.di;
    linkAltre.dataset.testo = linkAltre.textContent;

    titoloAltre.textContent = 'Altre foto ' + f.luogo.di;
    grigliaAltre.textContent = '';
    foto.forEach((altra, i) => {
      if (altra.luogo !== f.luogo || i === attuale) return;
      const miniatura = crea('button', 'miniatura');
      miniatura.type = 'button';
      miniatura.setAttribute('aria-label', 'Apri ' + altra.titolo);
      miniatura.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: movimentoRidotto ? 'auto' : 'smooth' });
        vai(i);
      });
      grigliaAltre.append(miniatura);
    });
  }

  // Cambia i testi con una breve dissolvenza
  function cambiaTesti() {
    didascalia.classList.add('cambia');
    setTimeout(() => {
      aggiornaTesti();
      didascalia.classList.remove('cambia');
    }, movimentoRidotto ? 0 : 180);
  }

  function mostraDettagli(visibili) {
    document.body.classList.toggle('foto-vicina', visibili);
    sezioneAltre.hidden = !visibili;
  }

  // ---------- Aprire, scorrere, tornare indietro ----------
  function apri(i) {
    attuale = i;
    modo = 'movimento';
    velocita = 0;
    aggiornaTesti();
    window.scrollTo(0, 0);
    anima({ vicino: 1, rotazione: rotazionePer(i) }, 1.4, 'power3.inOut', () => {
      modo = 'foto';
      mostraDettagli(true);
      carte.forEach((c) => { c.tabIndex = -1; }); // da vicino le schede non si raggiungono col Tab
      torna.focus();
    });
  }

  function vai(i) {
    const n = ((i % N) + N) % N;
    if (n !== attuale) {
      attuale = n;
      cambiaTesti();
    }
    anima({ rotazione: rotazionePer(n) }, 0.8, 'power3.out');
  }

  function chiudi() {
    if (modo !== 'foto') return;
    modo = 'movimento';
    mostraDettagli(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
    anima({ vicino: 0 }, 1.3, 'power3.inOut', () => {
      modo = 'anello';
      scegliCarta(attuale, false);
      carte[attuale].focus({ preventScroll: true });
    });
  }

  torna.addEventListener('click', chiudi);

  linkAltre.addEventListener('click', (evento) => {
    evento.preventDefault();
    sezioneAltre.scrollIntoView({ behavior: movimentoRidotto ? 'auto' : 'smooth', block: 'start' });
  });

  // ---------- Trascinare (mouse o dito) ----------
  let premuto = false;
  let trascinato = false;
  let xInizio = 0;
  let xPrecedente = 0;
  let rotazioneInizio = 0;

  scena.addEventListener('pointerdown', (evento) => {
    if (modo === 'movimento') return;
    premuto = true;
    trascinato = false;
    xInizio = xPrecedente = evento.clientX;
    rotazioneInizio = stato.rotazione;
    velocita = 0;
    if (window.gsap) gsap.killTweensOf(stato);
  });

  window.addEventListener('pointermove', (evento) => {
    if (!premuto) return;
    const dx = evento.clientX - xPrecedente;
    if (Math.abs(evento.clientX - xInizio) > 4) trascinato = true;

    if (modo === 'anello') {
      stato.rotazione += dx * 0.25;
      velocita = dx * 0.25;
    } else if (modo === 'foto') {
      // Da vicino: trascinare quanto una foto porta alla foto successiva
      stato.rotazione = rotazioneInizio + (evento.clientX - xInizio) * (PASSO / m.larghezza);
    }
    xPrecedente = evento.clientX;
    disegna();
  });

  window.addEventListener('pointerup', (evento) => {
    if (!premuto) return;
    premuto = false;

    if (modo === 'foto' && trascinato) {
      // Si ferma sulla foto più vicina; basta uno spostamento breve per passare alla successiva
      const spostamento = evento.clientX - xInizio;
      let passi = Math.round(spostamento / m.larghezza);
      if (passi === 0 && Math.abs(spostamento) > m.larghezza * 0.12) passi = spostamento > 0 ? 1 : -1;
      vai(attuale - passi);
    }

    // Il clic arriva subito dopo: azzero "trascinato" un attimo dopo
    setTimeout(() => { trascinato = false; }, 0);
  });

  // ---------- Tastiera ----------
  // Nell'anello: il Tab entra su una sola foto, le frecce passano alla precedente o alla successiva
  // (l'anello gira per portarla di lato, dove si vede bene), Invio la apre.
  // Da vicino: le frecce scorrono le foto, Esc torna all'anello.
  let cartaScelta = 0;

  function scegliCarta(i, focus) {
    const n = ((i % N) + N) % N;
    carte[cartaScelta].tabIndex = -1;
    carte[n].tabIndex = 0;
    cartaScelta = n;
    attuale = n;
    if (focus) {
      carte[n].focus({ preventScroll: true });
      velocita = 0;
      anima({ rotazione: rotazioneDiLato(n) }, 0.6, 'power2.out');
    }
  }

  document.addEventListener('keydown', (evento) => {
    if (modo === 'foto') {
      if (evento.key === 'ArrowRight') vai(attuale + 1);
      if (evento.key === 'ArrowLeft') vai(attuale - 1);
      if (evento.key === 'Escape') chiudi();
    } else if (modo === 'anello' && anello.contains(document.activeElement)) {
      const i = carte.indexOf(document.activeElement);
      if (evento.key === 'ArrowRight' || evento.key === 'ArrowDown') { evento.preventDefault(); scegliCarta(i + 1, true); }
      if (evento.key === 'ArrowLeft' || evento.key === 'ArrowUp') { evento.preventDefault(); scegliCarta(i - 1, true); }
      if (evento.key === 'Home') { evento.preventDefault(); scegliCarta(0, true); }
      if (evento.key === 'End') { evento.preventDefault(); scegliCarta(N - 1, true); }
    }
  });

  // Quando si arriva sull'anello col Tab, la foto scelta viene portata di lato
  anello.addEventListener('focusin', (evento) => {
    const i = carte.indexOf(evento.target);
    if (modo === 'anello' && i >= 0 && evento.target.matches(':focus-visible')) {
      velocita = 0;
      anima({ rotazione: rotazioneDiLato(i) }, 0.6, 'power2.out');
    }
  });

  // ---------- L'anello gira da solo quando è visto da lontano ----------
  function gira() {
    // Si ferma mentre si usa la tastiera sull'anello, così la foto scelta resta ferma
    const tastiera = anello.contains(document.activeElement) && document.activeElement.matches(':focus-visible');
    if (modo === 'anello' && !premuto && !tastiera) {
      stato.rotazione += GIRO_DA_SOLO + velocita;
      velocita *= 0.95;
      disegna();
    }
    requestAnimationFrame(gira);
  }

  window.addEventListener('resize', misura);
  misura();
  requestAnimationFrame(gira);
})();