// JAAC.PO — pagina "Faccio cose"
// Nuvole di puntini che si comportano come un gas: i puntini vagano, scorrono
// in una leggera corrente e si raccolgono in forme astratte
// (nebbia, galassia, archi, sole, anello, onda, due nuclei) passando dall'una all'altra.
// Il cursore (o il dito) crea un piccolo vortice che li smuove.
//
// Le nuvole sono più di una:
//   - quella degli stati (#nuvola): caricamento → un cerchio che gira,
//     nessun dato → una X, errore → un punto di domanda;
//   - una sotto ogni canzone (le crea canzone.js con window.CreaNuvola):
//     mentre suona l'anteprima di quella canzone, i suoi puntini seguono il ritmo.

(function () {
  const movimentoRidotto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const telefono = window.innerWidth < 700;

  // Impostazioni: modificale per cambiare l'effetto
  const impostazioni = {
    durataForma: 5,      // secondi in cui resta ogni forma (senza musica)
    durataCambio: 3.5,   // secondi per passare da una forma all'altra
    cambioARitmo: 1.2,   // con la musica: secondi per passare da una forma all'altra
    battitiPerForma: 4,  // con la musica: dopo quanti colpi cambia forma
    richiamo: 0.012,     // quanto i puntini sono attirati dalla forma
    corrente: 0.04,      // corrente che li fa scorrere
    agitazione: 0.18,    // movimento casuale, come un gas
    attrito: 0.88,       // più basso = movimenti più lenti e morbidi
    giro: 0.05,          // velocità con cui la forma gira su se stessa
    spinta: 4.5,         // quanto un colpo della musica spinge i puntini verso l'esterno
    pulsazione: 0.35,    // su ogni colpo la forma si allarga di questa parte (0.35 = +35%)
    raggioMouse: 60,     // distanza entro cui il cursore crea il vortice, in pixel
    vortice: 0.7         // forza del vortice del cursore
  };

  const stile = getComputedStyle(document.documentElement);
  const marrone = stile.getPropertyValue('--marrone').trim() || '#471700';
  const fontTitolo = stile.getPropertyValue('--font-titolo').trim() || 'Boldonse, sans-serif';

  // ---------- Le forme ----------
  // Ogni forma restituisce, per un puntino, una posizione con coordinate circa fra -1 e 1.

  // Numero casuale con distribuzione "a campana": tanti vicino a 0, pochi lontano
  function campana() {
    let u = 0;
    while (u === 0) u = Math.random();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random());
  }

  const forme = [
    // 0. Nebbia: una nuvola di gas più densa al centro
    () => [campana() * 0.5, campana() * 0.32],

    // 1. Galassia: due bracci a spirale con un nucleo
    () => {
      if (Math.random() < 0.2) return [campana() * 0.12, campana() * 0.09];
      const t = Math.pow(Math.random(), 0.8);
      const braccio = Math.random() < 0.5 ? 0 : Math.PI;
      const a = t * Math.PI * 3.2 + braccio;
      const r = 0.12 + t * 0.85;
      const sparso = 0.05 + t * 0.07;
      return [Math.cos(a) * r + campana() * sparso, (Math.sin(a) * r + campana() * sparso) * 0.6];
    },

    // 2. Archi: tre archi uno dentro l'altro, come onde sonore
    () => {
      const arco = Math.floor(Math.random() * 3);
      const r = 0.35 + arco * 0.25;
      const a = Math.PI * (1.15 + Math.random() * 0.7);
      return [Math.cos(a) * r + campana() * 0.025, Math.sin(a) * r * 0.8 + 0.3 + campana() * 0.025];
    },

    // 3. Sole: un anello con dei raggi irregolari
    () => {
      const a = Math.random() * Math.PI * 2;
      if (Math.random() < 0.7) {
        const r = 0.5 + campana() * 0.035;
        return [Math.cos(a) * r, Math.sin(a) * r];
      }
      const raggio = Math.round((a / (Math.PI * 2)) * 22) * (Math.PI * 2 / 22);
      const lunghezza = 0.55 + Math.pow(Math.random(), 1.6) * (0.3 + 0.35 * Math.abs(Math.sin(raggio * 5)));
      const largo = 0.008 + (lunghezza - 0.55) * 0.04;
      return [Math.cos(raggio) * lunghezza + campana() * largo, Math.sin(raggio) * lunghezza + campana() * largo];
    },

    // 4. Anello visto in prospettiva, come una ciambella di fumo
    () => {
      const a = Math.random() * Math.PI * 2;
      const r = 0.62 + campana() * 0.1;
      const spessore = 0.08 + 0.06 * Math.sin(a * 2);
      return [Math.cos(a) * r, Math.sin(a) * r * 0.42 + campana() * spessore];
    },

    // 5. Onda: un nastro che si piega
    () => {
      const x = (Math.random() * 2 - 1) * 1.05;
      const spessore = 0.05 + 0.1 * (1 - Math.abs(x));
      return [x, Math.sin(x * 3.4) * 0.28 + campana() * spessore];
    },

    // 6. Due nuclei uniti da un filo di gas
    () => {
      const scelta = Math.random();
      if (scelta < 0.4) return [-0.45 + campana() * 0.17, campana() * 0.17];
      if (scelta < 0.8) return [0.45 + campana() * 0.17, campana() * 0.17];
      const x = Math.random() * 0.9 - 0.45;
      return [x, Math.sin(x * 4) * 0.06 + campana() * 0.05];
    },

    // ----- Forme degli stati -----

    // 7. Caricamento: un cerchio, più denso da un lato, così si vede che gira
    () => {
      const a = Math.PI * 2 * Math.pow(Math.random(), 0.55);
      const r = 0.42 + campana() * 0.02;
      return [Math.cos(a) * r, Math.sin(a) * r];
    },

    // 8. Nessun dato: una X
    () => {
      const t = Math.random() * 2 - 1;
      const verso = Math.random() < 0.5 ? 1 : -1;
      return [t * 0.4 + campana() * 0.025, t * 0.4 * verso + campana() * 0.025];
    },

    // 9. Errore: un punto di domanda
    () => {
      const s = Math.random();
      if (s < 0.68) {
        // la curva in alto: parte da sinistra, passa sopra e scende al centro
        const a = Math.PI + Math.random() * Math.PI * 1.5;
        return [Math.cos(a) * 0.24 + campana() * 0.022, -0.3 + Math.sin(a) * 0.24 + campana() * 0.022];
      }
      if (s < 0.85) return [campana() * 0.022, -0.06 + Math.random() * 0.16];  // la gamba
      return [campana() * 0.035, 0.32 + campana() * 0.035];                      // il punto
    }
  ];

  const FORMA_STATO = { caricamento: 7, vuoto: 8, errore: 9 };
  const TESTO_STATO = { caricamento: 'caricamento', vuoto: 'nessuna canzone', errore: 'errore' };
  const quanteForme = forme.length;

  // Crea una nuvola su una tela.
  // opzioni.quanti: numero di puntini; opzioni.stato: stato iniziale;
  // opzioni.forme: le forme astratte di questa nuvola, in ordine (es. [1, 3, 5]); senza = tutte e 7
  // opzioni.spazio: quanto spazio lasciare intorno alla forma (più alto = forma più piccola nella tela)
  function creaNuvola(tela, opzioni) {
    opzioni = opzioni || {};
    const ctx = tela.getContext('2d');
    const N = opzioni.quanti || (telefono ? 6000 : 12000);

    let larghezza = 0;
    let altezza = 0;
    let unita = 0;          // grandezza delle forme in pixel
    let intensita = 0;      // 0-1: energia della musica (più alta = puntini più agitati)
    let battito = 0;        // 0-1: sale di colpo su ogni colpo della musica e poi scende
    let visibile = true;    // la nuvola si muove solo quando è sullo schermo

    // Per ogni puntino e ogni forma, la sua posizione nella forma (calcolata una volta)
    const bersagli = new Float32Array(N * quanteForme * 2);
    const px = new Float32Array(N);
    const py = new Float32Array(N);
    const vx = new Float32Array(N);
    const vy = new Float32Array(N);
    const ritardo = new Float32Array(N);   // piccolo ritardo personale nei cambi di forma
    const mouse = { x: -9999, y: -9999, attivo: false };

    for (let i = 0; i < N; i++) {
      for (let f = 0; f < quanteForme; f++) {
        const [x, y] = forme[f]();
        bersagli[(i * quanteForme + f) * 2] = x;
        bersagli[(i * quanteForme + f) * 2 + 1] = y;
      }
      ritardo[i] = Math.random() * 0.8;
    }

    // ---------- Quale forma si vede ----------
    let stato = opzioni.stato || 'caricamento';
    const mieForme = opzioni.forme || [0, 1, 2, 3, 4, 5, 6];   // le forme astratte che usa questa nuvola
    let prossimaLibera = 0;                                     // posizione in mieForme
    let formaA = stato === 'dati' ? mieForme[0] : FORMA_STATO[stato];
    let formaDa = formaA;
    if (stato === 'dati') prossimaLibera = 1 % mieForme.length;
    let inizioCambio = -100;          // quando è iniziato l'ultimo cambio di forma
    let durataCambio = impostazioni.durataCambio;
    let suona = false;                // l'anteprima sta suonando?
    let colpi = 0;                    // colpi della musica dall'ultimo cambio di forma
    let tempo = 0;                    // secondi dall'inizio
    let angolo = Math.random() * Math.PI * 2;   // rotazione della forma

    function vaiA(forma, durata) {
      formaDa = formaA;
      formaA = forma;
      inizioCambio = tempo;
      durataCambio = durata;
      colpi = 0;
      if (movimentoRidotto) {
        inizioCambio = -1000; // niente passaggio: la forma nuova compare subito
        posiziona();
        disegna();
      }
    }

    function prossimaForma(durata) {
      vaiA(mieForme[prossimaLibera], durata);
      prossimaLibera = (prossimaLibera + 1) % mieForme.length;
    }

    function bersaglio(i) {
      let m = (tempo - inizioCambio - ritardo[i] * (durataCambio / 3.5)) / durataCambio;
      m = Math.min(Math.max(m, 0), 1);
      m = m * m * (3 - 2 * m); // passaggio morbido
      const iDa = (i * quanteForme + formaDa) * 2;
      const iA = (i * quanteForme + formaA) * 2;
      const x = bersagli[iDa] + (bersagli[iA] - bersagli[iDa]) * m;
      const y = bersagli[iDa + 1] + (bersagli[iA + 1] - bersagli[iDa + 1]) * m;
      // X e punto di domanda restano dritti; le altre forme girano
      if (formaA === FORMA_STATO.vuoto || formaA === FORMA_STATO.errore) return [x, y];
      const c = Math.cos(angolo);
      const s = Math.sin(angolo);
      return [x * c - y * s, x * s + y * c];
    }

    function ridimensiona() {
      const scala = window.devicePixelRatio || 1;
      const box = tela.getBoundingClientRect();
      larghezza = box.width;
      altezza = box.height;
      tela.width = Math.round(larghezza * scala);
      tela.height = Math.round(altezza * scala);
      ctx.setTransform(scala, 0, 0, scala, 0, 0);
      // Le forme stanno comode dentro la tela, senza toccarne i bordi:
      // c'è spazio anche per quando si allargano a ritmo, così non vengono mai tagliate
      const spazio = opzioni.spazio || 1.25;
      unita = Math.min(larghezza / 2 / (spazio + 0.05), altezza / 2 / spazio);
    }

    // Direzione della corrente in un punto: onde che si sommano e cambiano nel tempo
    function corrente(x, y, t) {
      return (
        Math.sin(x * 0.009 + t * 0.4) * 1.6 +
        Math.cos(y * 0.011 - t * 0.3) * 1.6 +
        Math.sin((x - y) * 0.004 + t * 0.2)
      );
    }

    function muovi(dt) {
      tempo += dt;

      // Rotazione: il cerchio del caricamento gira veloce, le altre forme piano
      const velocitaGiro = stato === 'caricamento' ? 2.2 : impostazioni.giro * (1 + intensita * 3);
      angolo += velocitaGiro * dt;

      // Il battito si spegne in circa mezzo secondo
      battito *= Math.exp(-dt * 6);
      // Con la musica la forma si allarga a ogni colpo e "respira" con il volume
      const scala = 1 + battito * impostazioni.pulsazione + intensita * 0.12;
      const richiamo = impostazioni.richiamo * (1 + intensita * 1.5);

      // Senza musica le forme astratte cambiano a tempo
      if (stato === 'dati' && !suona &&
          tempo - inizioCambio > durataCambio + impostazioni.durataForma) {
        prossimaForma(impostazioni.durataCambio);
      }

      const cx = larghezza / 2;
      const cy = altezza / 2;
      const r = impostazioni.raggioMouse;
      const agita = impostazioni.agitazione * (0.6 + intensita * 1.4);

      for (let i = 0; i < N; i++) {
        const [bx, by] = bersaglio(i);

        // 1. Attirato verso la forma
        vx[i] += (cx + bx * unita * scala - px[i]) * richiamo;
        vy[i] += (cy + by * unita * scala - py[i]) * richiamo;

        // 2. Trascinato dalla corrente
        const a = corrente(px[i], py[i], tempo);
        vx[i] += Math.cos(a) * impostazioni.corrente;
        vy[i] += Math.sin(a) * impostazioni.corrente;

        // 3. Movimento casuale, come le molecole di un gas
        vx[i] += (Math.random() - 0.5) * agita;
        vy[i] += (Math.random() - 0.5) * agita;

        // 4. Piccolo vortice intorno al cursore
        if (mouse.attivo) {
          const dx = px[i] - mouse.x;
          const dy = py[i] - mouse.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < r * r && d2 > 1) {
            const d = Math.sqrt(d2);
            const f = (1 - d / r) * impostazioni.vortice;
            vx[i] += (-dy / d) * f + (dx / d) * f * 0.3;
            vy[i] += (dx / d) * f + (dy / d) * f * 0.3;
          }
        }

        vx[i] *= impostazioni.attrito;
        vy[i] *= impostazioni.attrito;
        px[i] += vx[i];
        py[i] += vy[i];
      }
    }

    // Un colpo della musica: i puntini vengono spinti verso l'esterno, ognuno un po' diverso
    function colpo(forza) {
      const cx = larghezza / 2;
      const cy = altezza / 2;
      const spinta = impostazioni.spinta * forza;
      battito = Math.max(battito, forza);
      for (let i = 0; i < N; i++) {
        const dx = px[i] - cx;
        const dy = py[i] - cy;
        const d = Math.sqrt(dx * dx + dy * dy) || 1;
        const k = spinta * (0.4 + Math.random() * 0.9) * Math.min(d / unita, 1);
        vx[i] += (dx / d) * k;
        vy[i] += (dy / d) * k;
      }
      // Ogni tot colpi la nuvola passa alla forma successiva, a tempo con la musica
      colpi++;
      if (colpi >= impostazioni.battitiPerForma && tempo - inizioCambio > impostazioni.cambioARitmo + 1) {
        prossimaForma(impostazioni.cambioARitmo);
      }
    }

    function disegna() {
      ctx.clearRect(0, 0, larghezza, altezza);
      ctx.fillStyle = marrone;
      const trasparenze = [1, 0.75, 0.45];
      const lato = 1.5 + battito * 1.5;   // sui colpi della musica i puntini diventano più grandi
      for (let g = 0; g < 3; g++) {
        ctx.globalAlpha = trasparenze[g];
        for (let i = g; i < N; i += 3) ctx.fillRect(px[i], py[i], lato, lato);
      }
      ctx.globalAlpha = 1;

      // Negli stati, una scritta piccola in Boldonse sotto la forma
      const testo = TESTO_STATO[stato];
      if (testo) {
        const grandezza = Math.max(11, Math.min(16, unita * 0.07));
        ctx.font = grandezza + 'px ' + fontTitolo;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(testo, larghezza / 2, altezza / 2 + unita * 0.62);
      }
    }

    // Mette subito ogni puntino nella forma attuale
    function posiziona() {
      for (let i = 0; i < N; i++) {
        const [bx, by] = bersaglio(i);
        px[i] = larghezza / 2 + bx * unita;
        py[i] = altezza / 2 + by * unita;
        vx[i] = 0;
        vy[i] = 0;
      }
    }

    let ultimo = null;
    function ciclo(ora) {
      if (visibile) {
        const dt = ultimo === null ? 0 : Math.min((ora - ultimo) / 1000, 0.05);
        muovi(dt);
        disegna();
      }
      ultimo = ora;
      requestAnimationFrame(ciclo);
    }

    // Posizione del cursore o del dito, rispetto alla tela
    function segui(evento) {
      const box = tela.getBoundingClientRect();
      mouse.x = evento.clientX - box.left;
      mouse.y = evento.clientY - box.top;
      mouse.attivo = true;
    }
    tela.addEventListener('pointermove', segui);
    tela.addEventListener('pointerdown', segui);
    tela.addEventListener('pointerleave', () => { mouse.attivo = false; });
    tela.addEventListener('pointerup', (evento) => {
      if (evento.pointerType !== 'mouse') mouse.attivo = false;
    });

    window.addEventListener('resize', () => {
      ridimensiona();
      if (movimentoRidotto) {
        posiziona();
        disegna();
      }
    });

    // Fuori dallo schermo la nuvola si ferma, così il sito resta fluido
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((voci) => {
        visibile = voci[0].isIntersecting;
        if (visibile && larghezza === 0) {
          ridimensiona();
          posiziona();
          if (movimentoRidotto) disegna();
        }
      }).observe(tela);
    }

    ridimensiona();
    posiziona();
    if (movimentoRidotto) {
      disegna(); // con "riduci movimento" la nuvola resta ferma
    } else {
      requestAnimationFrame(ciclo);
    }

    // Quando Boldonse è caricato, la scritta dello stato usa il carattere giusto
    if (document.fonts) document.fonts.load('16px Boldonse').then(() => { if (movimentoRidotto) disegna(); });

    // ---------- Comandi usati da canzone.js ----------
    return {
      // 'caricamento', 'dati', 'vuoto' oppure 'errore'
      stato(nuovo) {
        if (nuovo === stato) return;
        stato = nuovo;
        if (nuovo === 'dati') prossimaForma(impostazioni.durataCambio);
        else vaiA(FORMA_STATO[nuovo], 1.6);
        if (movimentoRidotto) disegna();
      },
      // true mentre suona l'anteprima
      suona(si) {
        suona = si;
        if (!si) { intensita = 0; battito = 0; }
      },
      // energia della musica, da 0 a 1 (chiamata di continuo mentre suona)
      ritmo(valore) {
        if (movimentoRidotto) return;
        intensita = Math.min(Math.max(valore, 0), 1);
      },
      // un colpo (cassa, battito) con forza da 0 a 1
      colpo(forza) {
        if (movimentoRidotto) return;
        colpo(Math.min(Math.max(forza, 0), 1));
      }
    };
  }

  // Per canzone.js: crea una nuvola sotto ogni canzone
  window.CreaNuvola = creaNuvola;

  // La nuvola degli stati
  const telaStati = document.getElementById('nuvola');
  if (telaStati) window.JaacNuvola = creaNuvola(telaStati);
})();