// JAAC.PO — il nome che si deforma scorrendo la pagina
// Fase 1: il nome resta appoggiato in basso e si allunga verso l'alto.
// Fase 2: torna alla sua altezza normale, ma in alto, sotto il menu.
// Fase 3: sotto compare il testo di presentazione, che si forma da particelle (particelle.js).
// Senza JavaScript, o con "riduci movimento" attivo, la pagina resta ferma e il testo si vede comunque.

(function () {
  const sezione = document.getElementById('apertura');
  const palco = document.getElementById('palco');
  const titolo = document.getElementById('titolo');
  const testo = document.getElementById('presentazione');
  const intestazione = document.getElementById('intestazione');
  if (!sezione || !titolo || !testo) return;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // Da qui in poi l'animazione è attiva: il CSS cambia la disposizione
  document.documentElement.classList.add('animato');

  let altezza = 0;    // altezza normale del nome
  let sopra0 = 0;     // bordo alto del nome all'inizio
  let sotto0 = 0;     // bordo basso del nome all'inizio
  let sopraMax = 0;   // bordo alto quando il nome è allungato al massimo
  let sopraFine = 0;  // bordo alto del nome alla fine, sotto il menu
  let distanza = 0;   // spazio fra il nome e il testo

  function limita(valore, minimo, massimo) {
    return Math.min(Math.max(valore, minimo), massimo);
  }

  // Avanzamento di una fase da 0 a 1, con partenza e arrivo morbidi
  function fase(p, inizio, fine) {
    const t = limita((p - inizio) / (fine - inizio), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function mescola(a, b, t) {
    return a + (b - a) * t;
  }

  // Le lettere di Boldonse escono un po' dal riquadro del testo (sopra e sotto).
  // Nel CSS il nome ha già uno spazio in più (padding) che copre questa parte,
  // quindi qui non serve aggiungere altro.
  const SPORGE_SOPRA = 0; // in proporzione alla grandezza del carattere
  const SPORGE_SOTTO = 0;
  let sporgeSopra = 0;

  function misura() {
    titolo.style.transform = '';
    const altezzaPalco = palco.clientHeight;
    const margine = parseFloat(getComputedStyle(titolo).left) || 0;
    const grandezza = parseFloat(getComputedStyle(titolo).fontSize);

    sporgeSopra = grandezza * SPORGE_SOPRA;
    altezza = titolo.offsetHeight + grandezza * (SPORGE_SOPRA + SPORGE_SOTTO);
    sotto0 = altezzaPalco - margine * 1.4;
    sopra0 = sotto0 - altezza;

    // Il nome finisce un po' sotto il menu
    const fineMenu = intestazione.offsetTop + intestazione.offsetHeight;
    sopraFine = fineMenu + altezzaPalco * 0.06;

    // Allungandosi, il nome sale fino sotto il menu (anche sul telefono)
    sopraMax = sopraFine;

    titolo.style.top = (sopra0 + sporgeSopra) + 'px';
    titolo.style.transformOrigin = '0 ' + (-sporgeSopra) + 'px';

    distanza = Math.max(altezzaPalco * 0.07, 24);
    aggiorna();
  }

  function aggiorna() {
    // Quanto si è scorsa la sezione, da 0 (inizio) a 1 (fine)
    const scorribile = sezione.offsetHeight - palco.clientHeight;
    const p = limita(-sezione.getBoundingClientRect().top / scorribile, 0, 1);

    const allunga = fase(p, 0.0, 0.3);   // fase 1
    const ritorna = fase(p, 0.3, 0.5);   // fase 2
    const compare = fase(p, 0.5, 0.65);  // fase 3 (testo senza particelle)
    const forma = limita((p - 0.5) / 0.45, 0, 1); // fase 3 con le particelle: segue lo scorrimento

    // Bordi del nome in questo momento
    const sopra = mescola(mescola(sopra0, sopraMax, allunga), sopraFine, ritorna);
    const sotto = mescola(sotto0, sopraFine + altezza, ritorna);

    titolo.style.transform =
      'translateY(' + (sopra - sopra0) + 'px) scaleY(' + ((sotto - sopra) / altezza) + ')';

    testo.style.top = (sopraFine + altezza + distanza) + 'px';

    if (window.JaacParticelle) {
      // Il testo si forma con i puntini (particelle.js), seguendo lo scorrimento
      testo.style.opacity = forma > 0 ? 1 : 0;
      window.JaacParticelle.imposta(forma);
    } else {
      // Senza particelle: il testo compare sfumando
      testo.style.opacity = compare;
      testo.style.transform = 'translateY(' + ((1 - compare) * 24) + 'px)';
    }
  }

  window.addEventListener('scroll', () => requestAnimationFrame(aggiorna), { passive: true });
  window.addEventListener('resize', misura);

  // Misura di nuovo quando i caratteri sono caricati: cambiano le dimensioni del nome
  misura();
  if (document.fonts) document.fonts.ready.then(misura);
})();