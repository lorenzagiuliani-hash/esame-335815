// JAAC.PO — pagina "Faccio cose": le canzoni prese da iTunes
// Chiede all'API pubblica di iTunes (Apple, senza chiave) le canzoni di Jaac.po
// e mostra le più recenti: titolo, mese e anno di uscita, un pulsante avvia/pausa
// per l'anteprima audio di 30 secondi, una nuvola di puntini e il link al Linktree.
// Gestisce i 4 stati: caricamento, dati, nessun dato, errore.
// Mentre un'anteprima suona, i puntini della sua nuvola (musica.js) seguono il ritmo.
// Fonte: iTunes Search API — https://performance-partners.apple.com/search-api

(function () {
  // ---------- Impostazioni ----------
  const RICERCA = 'jaac.po';         // cosa si cerca su iTunes
  const NOME_ARTISTA = 'jaacpo';     // nome dell'artista senza punti, spazi e maiuscole
  const QUANTE = 3;                  // quante canzoni mostrare (le più recenti)
  const LINKTREE = 'https://linktr.ee/jaac.po';
  const PUNTINI = window.innerWidth < 700 ? 3000 : 6000;   // puntini di ogni nuvola

  // Le forme astratte di ogni canzone (numeri delle forme in musica.js):
  // 0 nebbia, 1 galassia, 2 archi, 3 sole, 4 anello, 5 onda, 6 due nuclei
  const FORME_CANZONI = [
    [1, 4, 0],   // prima canzone: galassia, anello, nebbia
    [5, 2, 6],   // seconda: onda, archi, due nuclei
    [3, 6, 1],   // terza: sole, due nuclei, galassia
    [2, 0, 4],   // quarta e oltre: si ricomincia con altre combinazioni
    [6, 3, 5]
  ];
  const ATTESA_MASSIMA = 8000;       // dopo 8 secondi senza risposta è un errore

  // ---------- Elementi della pagina ----------
  const pagina = document.getElementById('contenuto');
  const brano = document.getElementById('stati');
  const titoloMessaggio = document.getElementById('messaggio-titolo');
  const testoMessaggio = document.getElementById('messaggio-testo');
  const riprova = document.getElementById('riprova');
  const lista = document.getElementById('lista-canzoni');
  const annuncio = document.getElementById('stato-canzone');
  const finta = { stato() {}, suona() {}, ritmo() {}, colpo() {} };
  const nuvolaStati = () => window.JaacNuvola || finta;

  // ---------- I 4 stati ----------
  function mostra(stato, titolo, testo, perLettori) {
    brano.dataset.stato = stato;
    brano.setAttribute('aria-busy', stato === 'caricamento' ? 'true' : 'false');
    brano.hidden = stato === 'dati';
    lista.hidden = stato !== 'dati';
    pagina.classList.toggle('con-canzoni', stato === 'dati');
    titoloMessaggio.textContent = titolo;
    testoMessaggio.textContent = testo;
    riprova.hidden = stato !== 'errore';
    annuncio.textContent = perLettori;
    if (stato !== 'dati') nuvolaStati().stato(stato);
  }

  function caricamento() {
    mostra('caricamento', 'Jaac.po', 'Sto cercando le canzoni…', 'Caricamento delle canzoni in corso.');
  }

  function vuoto() {
    mostra('vuoto', 'Nessuna canzone trovata', 'Per ora la sua musica è sui profili qui sotto.', 'Nessuna canzone trovata.');
  }

  function errore() {
    mostra('errore', 'Canzoni non disponibili', 'Non è stato possibile caricare i dati da iTunes.', 'Errore: non è stato possibile caricare le canzoni.');
  }

  function dati(canzoni) {
    lista.textContent = '';
    const quante = canzoni.length === 1 ? '1 canzone caricata' : canzoni.length + ' canzoni caricate';
    mostra('dati', '', '', quante + '.');
    canzoni.forEach((canzone, i) => lista.append(creaCanzone(canzone, i)));
  }

  // Una canzone: pulsante avvia/pausa, titolo, data, nuvola di puntini, link al Linktree
  function creaCanzone(canzone, indice) {
    const data = new Date(canzone.releaseDate);
    const quando = isNaN(data) ? '' : data.toLocaleDateString('it-IT', { month: 'long', year: 'numeric' });

    const riga = document.createElement('li');
    riga.className = 'canzone';

    const pulsante = document.createElement('button');
    pulsante.type = 'button';
    pulsante.className = 'avvia';
    pulsante.setAttribute('aria-pressed', 'false');
    pulsante.innerHTML =
      '<svg class="icona-avvia" viewBox="0 0 20 20" aria-hidden="true"><path d="M6 4l10 6-10 6z"/></svg>' +
      '<svg class="icona-pausa" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 4h3.5v12H5zM11.5 4H15v12h-3.5z"/></svg>';

    const testi = document.createElement('div');
    testi.className = 'canzone-testi';
    const titolo = document.createElement('h2');
    titolo.className = 'brano-titolo';
    titolo.textContent = canzone.trackName;
    const info = document.createElement('p');
    info.className = 'brano-info';
    info.textContent = 'Jaac.po' + (quando ? ' · ' + quando : '');
    testi.append(titolo, info);

    const testa = document.createElement('div');
    testa.className = 'canzone-testa';
    testa.append(pulsante, testi);

    const tela = document.createElement('canvas');
    tela.className = 'nuvola canzone-nuvola';   // "nuvola": il cursore diventa arancione sopra
    tela.setAttribute('aria-hidden', 'true');

    const link = document.createElement('a');
    link.className = 'link-canzone';
    link.href = LINKTREE;
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = 'Ascolta la canzone';
    link.dataset.testo = link.textContent;
    link.setAttribute('aria-label', 'Ascolta ' + canzone.trackName + ' su Linktree (si apre in una nuova scheda)');

    riga.append(testa, tela, link);

    // Ogni canzone ha la sua nuvola, con forme diverse dalle altre
    const nuvola = window.CreaNuvola
      ? window.CreaNuvola(tela, { quanti: PUNTINI, stato: 'dati', spazio: 1.9, forme: FORME_CANZONI[indice % FORME_CANZONI.length] })
      : finta;

    if (canzone.previewUrl) {
      pulsante.setAttribute('aria-label', "Avvia l'anteprima di " + canzone.trackName);
      pulsante.addEventListener('click', () => avviaOPausa(canzone, pulsante, nuvola));
    } else {
      pulsante.disabled = true;
      pulsante.setAttribute('aria-label', 'Anteprima non disponibile per ' + canzone.trackName);
    }
    return riga;
  }

  // ---------- Richiesta a iTunes ----------
  function semplifica(testo) {
    return (testo || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  }

  // Una richiesta a iTunes: "search" (cerca per nome) oppure "lookup" (per numero dell'artista)
  async function chiedi(parametri, controllo, tipo) {
    const indirizzo = 'https://itunes.apple.com/' + (tipo || 'search') + '?' + new URLSearchParams(parametri);
    const risposta = await fetch(indirizzo, { signal: controllo.signal });
    if (!risposta.ok) throw new Error('HTTP ' + risposta.status);
    const json = await risposta.json();
    return json.results || [];
  }

  async function carica() {
    caricamento();
    const controllo = new AbortController();
    const timer = setTimeout(() => controllo.abort(), ATTESA_MASSIMA);

    try {
      // 1. Cerco "jaac.po" e tengo solo i risultati di Jaac.po
      //    (la ricerca può trovare anche altri artisti)
      const ricerca = await chiedi({ term: RICERCA, media: 'music', entity: 'song', country: 'IT', limit: 50 }, controllo);
      let trovate = ricerca.filter((c) => semplifica(c.artistName).includes(NOME_ARTISTA));

      // 2. Con il numero dell'artista chiedo a iTunes TUTTE le sue canzoni:
      //    la ricerca per nome a volte ne restituisce solo alcune
      const idArtista = trovate.length ? trovate[0].artistId : null;
      if (idArtista) {
        try {
          const sue = await chiedi({ id: idArtista, entity: 'song', country: 'IT', limit: 50 }, controllo, 'lookup');
          trovate = trovate.concat(sue.filter((c) => c.wrapperType === 'track'));
        } catch (e) {
          console.warn('iTunes lookup:', e);   // se non va, mostro comunque quelle trovate con la ricerca
        }
      }

      // 3. Le più recenti per prime, senza doppioni (la stessa canzone può essere sia singolo sia nell'album)
      const viste = new Set();
      const canzoni = trovate
        .sort((a, b) => new Date(b.releaseDate) - new Date(a.releaseDate))
        .filter((c) => {
          const chiave = semplifica(c.trackName);
          if (viste.has(chiave)) return false;
          viste.add(chiave);
          return true;
        })
        .slice(0, QUANTE);

      if (canzoni.length === 0) vuoto();
      else dati(canzoni);
    } catch (e) {
      console.error('iTunes:', e);
      errore();
    } finally {
      clearTimeout(timer);
    }
  }

  riprova.addEventListener('click', carica);

  // ---------- Anteprima: avvia e pausa ----------
  // L'audio suona con un normale lettore, così si sente sempre.
  // Il ritmo invece si calcola a parte (vedi "analizza"): se non si riesce, la canzone suona lo stesso.
  const audio = new Audio();
  audio.preload = 'none';
  let attuale = null;        // { canzone, pulsante, nuvola }
  let ritmo = null;          // ritmo della canzone attuale, se già calcolato
  let ultimoPasso = -1;

  function aggiornaPulsante(pulsante, suona, titolo) {
    pulsante.setAttribute('aria-pressed', suona ? 'true' : 'false');
    pulsante.setAttribute('aria-label', (suona ? "Metti in pausa l'anteprima di " : "Avvia l'anteprima di ") + titolo);
    pulsante.closest('.canzone').classList.toggle('in-ascolto', suona);
  }

  function avviaOPausa(canzone, pulsante, nuvola) {
    // Stessa canzone: pausa o ripresa
    if (attuale && attuale.canzone === canzone) {
      if (audio.paused) riprendi();
      else pausa();
      return;
    }
    // Un'altra canzone: fermo quella di prima e parto da capo
    if (attuale) {
      aggiornaPulsante(attuale.pulsante, false, attuale.canzone.trackName);
      attuale.nuvola.suona(false);
    }
    attuale = { canzone, pulsante, nuvola };
    ritmo = null;
    ultimoPasso = -1;
    audio.src = canzone.previewUrl;
    analizza(canzone.previewUrl).then((r) => { if (attuale && attuale.canzone === canzone) ritmo = r; });
    riprendi();
  }

  function riprendi() {
    audio.play().then(() => {
      aggiornaPulsante(attuale.pulsante, true, attuale.canzone.trackName);
      attuale.nuvola.suona(true);
      requestAnimationFrame(seguiRitmo);
    }).catch((e) => console.error('Anteprima:', e));
  }

  function pausa() {
    audio.pause();
  }

  audio.addEventListener('pause', () => {
    if (!attuale) return;
    aggiornaPulsante(attuale.pulsante, false, attuale.canzone.trackName);
    attuale.nuvola.suona(false);
  });

  audio.addEventListener('ended', () => {
    audio.currentTime = 0;
    ultimoPasso = -1;
    if (!attuale) return;
    aggiornaPulsante(attuale.pulsante, false, attuale.canzone.trackName);
    attuale.nuvola.suona(false);
  });

  // ---------- Ritmo ----------
  const PASSO = 1024;          // campioni audio per ogni misura (circa 1/43 di secondo)
  const archivio = new Map();  // ritmi già calcolati, per non rifarli

  // Scarica l'anteprima e calcola, per ogni istante, l'energia della canzone e i colpi di cassa
  function analizza(url) {
    if (archivio.has(url)) return archivio.get(url);
    const lavoro = (async () => {
      try {
        const Offline = window.OfflineAudioContext || window.webkitOfflineAudioContext;
        if (!Offline) return null;
        const risposta = await fetch(url);
        if (!risposta.ok) return null;
        const byte = await risposta.arrayBuffer();
        const decodificatore = new Offline(1, 1, 44100);
        const suono = await new Promise((ok, ko) => decodificatore.decodeAudioData(byte, ok, ko));

        const campioni = suono.getChannelData(0);
        const frequenza = suono.sampleRate;
        const passi = Math.floor(campioni.length / PASSO);
        const bassi = new Float32Array(passi);
        const energia = new Float32Array(passi);
        const filtro = 1 - Math.exp(-2 * Math.PI * 150 / frequenza);   // tiene solo i bassi, sotto i 150 Hz
        let basso = 0;
        let maxBassi = 0;
        let maxEnergia = 0;

        for (let p = 0; p < passi; p++) {
          let sommaBassi = 0;
          let sommaTutto = 0;
          for (let i = p * PASSO; i < (p + 1) * PASSO; i++) {
            basso += (campioni[i] - basso) * filtro;
            sommaBassi += basso * basso;
            sommaTutto += campioni[i] * campioni[i];
          }
          bassi[p] = Math.sqrt(sommaBassi / PASSO);
          energia[p] = Math.sqrt(sommaTutto / PASSO);
          maxBassi = Math.max(maxBassi, bassi[p]);
          maxEnergia = Math.max(maxEnergia, energia[p]);
        }

        // Un colpo: i bassi salgono molto sopra la loro media recente
        const colpi = new Float32Array(passi);
        let media = 0;
        let ultimo = -100;
        const distanzaMinima = Math.round(0.28 * frequenza / PASSO);   // al massimo un colpo ogni 0,28 s
        for (let p = 0; p < passi; p++) {
          const b = bassi[p] / (maxBassi || 1);
          energia[p] /= maxEnergia || 1;
          if (b > media * 1.2 && b > 0.2 && p - ultimo >= distanzaMinima) {
            colpi[p] = Math.min(0.5 + (b - media) * 3, 1);
            ultimo = p;
          }
          media += (b - media) * 0.08;
        }
        return { frequenza, energia, colpi };
      } catch (e) {
        console.warn('Ritmo non disponibile:', e);
        return null;
      }
    })();
    archivio.set(url, lavoro);
    return lavoro;
  }

  // Mentre suona, passa alla nuvola l'energia e i colpi del punto in cui si trova la canzone
  function seguiRitmo() {
    if (audio.paused) return;
    if (ritmo && attuale) {
      const passo = Math.floor(audio.currentTime * ritmo.frequenza / PASSO);
      if (passo < ritmo.energia.length) {
        attuale.nuvola.ritmo(ritmo.energia[passo]);
        for (let p = Math.max(ultimoPasso + 1, passo - 3); p <= passo; p++) {
          if (ritmo.colpi[p] > 0) attuale.nuvola.colpo(ritmo.colpi[p]);
        }
        ultimoPasso = passo;
      }
    }
    requestAnimationFrame(seguiRitmo);
  }

  carica();
})();