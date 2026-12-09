// JAAC.PO — pagina "Faccio cose"
// Una nuvola di puntini che si comporta come un gas: i puntini vagano, scorrono
// in una leggera corrente e, piano piano, si raccolgono in forme astratte
// (nebbia, galassia, archi, sole, anello, onda, due nuclei) passando dall'una all'altra.
// Il cursore (o il dito) crea un piccolo vortice che li smuove.
// Più avanti la musica vera potrà regolare l'agitazione dei puntini
// con la funzione window.JaacNuvola.ritmo(valore da 0 a 1).

(function () {
  const tela = document.getElementById('nuvola');
  if (!tela) return;
  const ctx = tela.getContext('2d');
  const movimentoRidotto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Impostazioni: modificale per cambiare l'effetto
  const impostazioni = {
    quanti: window.innerWidth < 700 ? 6000 : 12000, // numero di puntini (meno sul telefono)
    durataForma: 5,      // secondi in cui resta ogni forma
    durataCambio: 2.5,   // secondi per passare da una forma all'altra
    richiamo: 0.012,     // quanto i puntini sono attirati dalla forma
    corrente: 0.04,      // corrente che li fa scorrere
    agitazione: 0.18,    // movimento casuale, come un gas
    attrito: 0.88,       // più basso = movimenti più lenti e morbidi
    rotazione: 0.1,     // quanto velocemente le forme girano su se stesse
    raggioMouse: 60,     // distanza entro cui il cursore crea il vortice, in pixel
    vortice: 1         // forza del vortice del cursore
  };

  const stile = getComputedStyle(document.documentElement);
  const marrone = stile.getPropertyValue('--marrone').trim() || '#752802';

  // ---------- Le forme ----------
  // Ogni forma restituisce, per un puntino, una posizione con coordinate circa fra -1 e 1.

  // Numero casuale con distribuzione "a campana": tanti vicino a 0, pochi lontano
  function campana() {
    let u = 0;
    while (u === 0) u = Math.random();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random());
  }

  // Numero "casuale" ma sempre uguale per lo stesso k (serve per i raggi del sole)
  function fisso(k) {
    const v = Math.sin(k * 78.233) * 43758.5453;
    return v - Math.floor(v);
  }

  const forme = [
    // Nebbia: una nuvola di gas più densa al centro
    () => [campana() * 0.5, campana() * 0.34],

    // Galassia: due bracci a spirale larghi, con un nucleo denso
    () => {
      if (Math.random() < 0.18) return [campana() * 0.13, campana() * 0.11];
      const t = Math.pow(Math.random(), 0.7);
      const braccio = Math.random() < 0.5 ? 0 : Math.PI;
      const a = t * Math.PI * 2.6 + braccio;
      const r = 0.1 + t * 0.95;
      const sparso = 0.035 + t * 0.08;
      return [Math.cos(a) * r + campana() * sparso, (Math.sin(a) * r + campana() * sparso) * 0.8];
    },

    // Archi: curve una dentro l'altra, con un piccolo nucleo in alto
    () => {
      if (Math.random() < 0.22) return [-0.45 + campana() * 0.14, -0.55 + campana() * 0.12];
      const j = Math.floor(Math.random() * 4);
      const a = -0.15 * Math.PI + Math.random() * 1.2 * Math.PI;
      const r = 0.32 + j * 0.17;
      const spessore = 0.025 + j * 0.012;
      return [Math.cos(a) * r + 0.1 + campana() * spessore, Math.sin(a) * r * 0.75 + campana() * spessore];
    },

    // Sole: un doppio anello con raggi larghi e irregolari
    () => {
      if (Math.random() < 0.6) {
        const a = Math.random() * Math.PI * 2;
        const r = (Math.random() < 0.5 ? 0.4 : 0.5) + campana() * 0.03;
        return [Math.cos(a) * r, Math.sin(a) * r];
      }
      const k = Math.floor(Math.random() * 12);
      const angolo = k * (Math.PI / 6) + (fisso(k) - 0.5) * 0.3;
      const lunghezza = 0.2 + fisso(k + 20) * 0.5;
      const lungo = 0.55 + Math.random() * lunghezza;
      const largo = (Math.random() - 0.5) * 0.13;
      return [
        Math.cos(angolo) * lungo - Math.sin(angolo) * largo,
        Math.sin(angolo) * lungo + Math.cos(angolo) * largo
      ];
    },

    // Anello di fumo visto in prospettiva
    () => {
      const a = Math.random() * Math.PI * 2;
      const r = 0.62 + campana() * 0.1;
      const spessore = 0.08 + 0.06 * Math.sin(a * 2);
      return [Math.cos(a) * r, Math.sin(a) * r * 0.45 + campana() * spessore];
    },

    // Onda: un nastro che si piega e sfuma ai lati
    () => {
      let x = campana() * 0.5;
      while (Math.abs(x) > 1.1) x = campana() * 0.5; // niente puntini troppo lontani
      const spessore = 0.05 + 0.1 * (1 - Math.abs(x));
      return [x, Math.sin(x * 3.4) * 0.28 + campana() * spessore];
    },

    // Due nuclei uniti da un filo di gas
    () => {
      const scelta = Math.random();
      if (scelta < 0.4) return [-0.45 + campana() * 0.18, campana() * 0.18];
      if (scelta < 0.8) return [0.45 + campana() * 0.18, campana() * 0.18];
      const x = Math.random() * 0.9 - 0.45;
      return [x, Math.sin(x * 4) * 0.06 + campana() * 0.05];
    }
  ];

  // ---------- I puntini ----------
  let larghezza = 0;
  let altezza = 0;
  let unita = 0;          // grandezza delle forme in pixel
  let intensita = 0.5;    // 0-1: più alta = puntini più agitati (per la musica)
  const N = impostazioni.quanti;
  const quanteForme = forme.length;

  // Per ogni puntino e ogni forma, la sua posizione nella forma (calcolata una volta)
  const bersagli = new Float32Array(N * quanteForme * 2);
  const px = new Float32Array(N);
  const py = new Float32Array(N);
  const vx = new Float32Array(N);
  const vy = new Float32Array(N);
  const ritardo = new Float32Array(N);   // piccolo ritardo personale nei cambi di forma
  const gruppo = new Uint8Array(N);      // tre trasparenze, per dare profondità
  const mouse = { x: -9999, y: -9999, attivo: false };

  for (let i = 0; i < N; i++) {
    for (let f = 0; f < quanteForme; f++) {
      const [x, y] = forme[f]();
      bersagli[(i * quanteForme + f) * 2] = x;
      bersagli[(i * quanteForme + f) * 2 + 1] = y;
    }
    ritardo[i] = Math.random() * 1.2;
    gruppo[i] = i % 3;
  }

  function ridimensiona() {
    const scala = window.devicePixelRatio || 1;
    const box = tela.getBoundingClientRect();
    larghezza = box.width;
    altezza = box.height;
    tela.width = Math.round(larghezza * scala);
    tela.height = Math.round(altezza * scala);
    ctx.setTransform(scala, 0, 0, scala, 0, 0);
    // Le forme stanno comode dentro la tela, senza toccarne i bordi
    unita = Math.min(larghezza / 2 / 1.25, altezza / 2 / 1.15);
  }

  // Dove deve andare un puntino in questo momento (fra una forma e la successiva)
  function bersaglio(i, t) {
    const ciclo = impostazioni.durataForma + impostazioni.durataCambio;
    const tempo = Math.max(0, t - ritardo[i]);
    const indice = Math.floor(tempo / ciclo);
    const dentro = tempo - indice * ciclo;
    const da = indice % quanteForme;
    const a = (indice + 1) % quanteForme;
    let m = Math.max(0, (dentro - impostazioni.durataForma) / impostazioni.durataCambio);
    m = m * m * (3 - 2 * m); // passaggio morbido
    const iDa = (i * quanteForme + da) * 2;
    const iA = (i * quanteForme + a) * 2;
    return [
      bersagli[iDa] + (bersagli[iA] - bersagli[iDa]) * m,
      bersagli[iDa + 1] + (bersagli[iA + 1] - bersagli[iDa + 1]) * m
    ];
  }

  // Direzione della corrente in un punto: onde che si sommano e cambiano nel tempo
  function corrente(x, y, t) {
    return (
      Math.sin(x * 0.009 + t * 0.4) * 1.6 +
      Math.cos(y * 0.011 - t * 0.3) * 1.6 +
      Math.sin((x - y) * 0.004 + t * 0.2)
    );
  }

  function muovi(t) {
    const cx = larghezza / 2;
    const cy = altezza / 2;
    const r = impostazioni.raggioMouse;
    const agita = impostazioni.agitazione * (0.6 + intensita);
    const rotazione = t * impostazioni.rotazione;
    const coseno = Math.cos(rotazione);
    const seno = Math.sin(rotazione);

    for (let i = 0; i < N; i++) {
      const [fx, fy] = bersaglio(i, t);
      // La forma gira lentamente su se stessa
      const bx = fx * coseno - fy * seno;
      const by = fx * seno + fy * coseno;

      // 1. Attirato verso la forma
      vx[i] += (cx + bx * unita - px[i]) * impostazioni.richiamo;
      vy[i] += (cy + by * unita - py[i]) * impostazioni.richiamo;

      // 2. Trascinato dalla corrente
      const a = corrente(px[i], py[i], t);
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

  function disegna() {
    ctx.clearRect(0, 0, larghezza, altezza);
    ctx.fillStyle = marrone;
    const trasparenze = [1, 0.75, 0.45];
    for (let g = 0; g < 3; g++) {
      ctx.globalAlpha = trasparenze[g];
      for (let i = g; i < N; i += 3) ctx.fillRect(px[i], py[i], 1.5, 1.5);
    }
    ctx.globalAlpha = 1;
  }

  // Mette subito ogni puntino nella prima forma
  function posiziona() {
    for (let i = 0; i < N; i++) {
      const [bx, by] = bersaglio(i, 0);
      px[i] = larghezza / 2 + bx * unita;
      py[i] = altezza / 2 + by * unita;
      vx[i] = 0;
      vy[i] = 0;
    }
  }

  let inizio = null;
  function ciclo(ora) {
    if (inizio === null) inizio = ora;
    muovi((ora - inizio) / 1000);
    disegna();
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

  // Per il futuro: la musica vera regolerà quanto sono agitati i puntini
  window.JaacNuvola = {
    ritmo(valore) { intensita = Math.min(Math.max(valore, 0), 1); }
  };

  ridimensiona();
  posiziona();
  if (movimentoRidotto) {
    disegna(); // con "riduci movimento" la nuvola resta ferma, a forma di nebbia
  } else {
    requestAnimationFrame(ciclo);
  }
})();