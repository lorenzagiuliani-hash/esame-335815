// JAAC.PO — pagina "Vedo cose"
// 1. Anello 3D di foto: gira da solo e si può far girare trascinando (mouse o dito).
// 2. Cliccando una foto si apre: si scorre a destra e a sinistra con Swiper.
// 3. Sotto, il link porta alle altre foto dello stesso luogo.
// Per ora le foto sono rettangoli blu: più avanti arriveranno da Supabase con le immagini vere.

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
    luogo: luoghi[i % luoghi.length],
    testo: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt.'
    // immagine: 'assets/foto/...jpg'  ← da aggiungere quando ci saranno le foto
  }));

  const movimentoRidotto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function crea(tag, classe, testo) {
    const el = document.createElement(tag);
    if (classe) el.className = classe;
    if (testo) el.textContent = testo;
    return el;
  }

  // ---------- 1. L'anello ----------
  const vistaAnello = document.getElementById('vista-anello');
  const scena = document.getElementById('scena');
  const anello = document.getElementById('anello');
  const carte = [];

  foto.forEach((f, indice) => {
    const carta = crea('button', 'carta');
    carta.type = 'button';
    carta.setAttribute('aria-label', 'Apri ' + f.titolo + ', ' + f.luogo.nome);
    carta.addEventListener('click', () => {
      if (trascinato) return;
      apri(indice, carta);
    });
    anello.append(carta);
    carte.push(carta);
  });

  let rotazione = 0;      // gradi
  let velocita = 0;       // spinta data dal trascinamento, che si esaurisce piano piano
  const GIRO_DA_SOLO = movimentoRidotto ? 0 : 0.06; // gradi per fotogramma

  // Dispone le carte in cerchio, girate "di taglio" come in uno schedario
  function disponi() {
    const telefono = window.innerWidth < 700;
    const raggio = Math.min(window.innerWidth * (telefono ? 0.42 : 0.3), window.innerHeight * 0.45, 640);
    const passo = 360 / carte.length;
    carte.forEach((carta, i) => {
      carta.style.transform = 'rotateY(' + (i * passo) + 'deg) translateZ(' + raggio + 'px) rotateY(90deg)';
    });
  }

  function aggiornaAnello() {
    anello.style.transform = 'rotateX(-20deg) rotateY(' + rotazione + 'deg)';
  }

  // Trascinamento
  let premuto = false;
  let trascinato = false;
  let xPrecedente = 0;

  scena.addEventListener('pointerdown', (evento) => {
    premuto = true;
    trascinato = false;
    xPrecedente = evento.clientX;
    velocita = 0;
  });

  window.addEventListener('pointermove', (evento) => {
    if (!premuto) return;
    const dx = evento.clientX - xPrecedente;
    if (Math.abs(dx) > 3) trascinato = true;
    rotazione += dx * 0.25;
    velocita = dx * 0.25;
    xPrecedente = evento.clientX;
    aggiornaAnello();
  });

  window.addEventListener('pointerup', () => {
    premuto = false;
    // Il clic arriva subito dopo: azzero "trascinato" un attimo dopo
    setTimeout(() => { trascinato = false; }, 0);
  });

  // Gira sempre da solo; dopo un trascinamento continua per inerzia e poi rallenta
  function gira() {
    if (!premuto && dettaglio.hidden) {
      rotazione += GIRO_DA_SOLO + velocita;
      velocita *= 0.95;
      aggiornaAnello();
    }
    requestAnimationFrame(gira);
  }

  // Da tastiera: frecce sinistra e destra quando una foto ha il focus
  anello.addEventListener('keydown', (evento) => {
    if (evento.key === 'ArrowLeft') { rotazione += 10; aggiornaAnello(); }
    if (evento.key === 'ArrowRight') { rotazione -= 10; aggiornaAnello(); }
  });

  window.addEventListener('resize', disponi);
  disponi();
  aggiornaAnello();

  // ---------- 2. La foto aperta ----------
  const dettaglio = document.getElementById('dettaglio');
  const schede = document.getElementById('schede');
  const torna = document.getElementById('torna');
  const titoloAltre = document.getElementById('titolo-altre');
  const grigliaAltre = document.getElementById('griglia-altre');
  const sezioneAltre = document.getElementById('altre-foto');
  let swiper = null;
  let cartaDiPartenza = null;

  foto.forEach((f) => {
    const slide = crea('div', 'swiper-slide');
    const scheda = crea('article', 'scheda');

    const immagine = crea('div', 'foto-grande');
    immagine.setAttribute('role', 'img');
    immagine.setAttribute('aria-label', f.titolo + ' (immagine segnaposto)');

    const testi = crea('div', 'scheda-testi');
    testi.append(
      crea('h2', 'scheda-titolo', f.titolo),
      crea('p', 'scheda-luogo', f.luogo.nome + ', ' + f.luogo.data),
      crea('p', 'scheda-testo', f.testo)
    );

    const link = crea('a', 'link-altre', 'Guarda le altre foto ' + f.luogo.di);
    link.href = '#altre-foto';
    link.dataset.testo = link.textContent;
    link.addEventListener('click', (evento) => {
      evento.preventDefault();
      sezioneAltre.scrollIntoView({ behavior: movimentoRidotto ? 'auto' : 'smooth', block: 'start' });
    });
    testi.append(link);

    scheda.append(immagine, testi);
    slide.append(scheda);
    schede.append(slide);
  });

  // Sotto: le altre foto dello stesso luogo della foto aperta
  function aggiornaAltre() {
    if (!swiper) return; // Swiper non è ancora pronto
    const attuale = foto[swiper.activeIndex];
    titoloAltre.textContent = 'Altre foto ' + attuale.luogo.di;
    grigliaAltre.textContent = '';
    foto
      .filter((f) => f.luogo === attuale.luogo && f !== attuale)
      .forEach((f) => {
        const miniatura = crea('button', 'miniatura');
        miniatura.type = 'button';
        miniatura.setAttribute('aria-label', 'Apri ' + f.titolo);
        miniatura.addEventListener('click', () => {
          swiper.slideTo(foto.indexOf(f));
          window.scrollTo({ top: 0, behavior: movimentoRidotto ? 'auto' : 'smooth' });
        });
        grigliaAltre.append(miniatura);
      });
  }

  function apri(indice, carta) {
    cartaDiPartenza = carta;
    vistaAnello.hidden = true;
    dettaglio.hidden = false;
    window.scrollTo(0, 0);

    // Swiper si avvia quando è visibile, altrimenti non conosce le misure
    if (!swiper) {
      swiper = new Swiper('.swiper-foto', {
        centeredSlides: true,
        slidesPerView: 'auto',
        spaceBetween: '5%',
        breakpoints: { 0: { spaceBetween: '4%' }, 801: { spaceBetween: '5%' } },
        initialSlide: indice,
        grabCursor: true,
        speed: 500,
        keyboard: { enabled: true },
        a11y: {
          prevSlideMessage: 'Foto precedente',
          nextSlideMessage: 'Foto successiva',
          slideLabelMessage: 'Foto {{index}} di {{slidesLength}}'
        },
        on: { slideChange: aggiornaAltre }
      });
    } else {
      swiper.update();
      swiper.slideTo(indice, 0);
    }
    aggiornaAltre();
    torna.focus({ focusVisible: false });
  }

  function chiudi() {
    dettaglio.hidden = true;
    vistaAnello.hidden = false;
    window.scrollTo(0, 0);
    if (cartaDiPartenza) cartaDiPartenza.focus({ preventScroll: true });
  }

  torna.addEventListener('click', chiudi);
  document.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape' && !dettaglio.hidden) chiudi();
  });

  requestAnimationFrame(gira);
})();