// JAAC.PO — cursore personalizzato: un pallino che segue il mouse
// Marrone di base, arancione sopra link, pulsanti, foto e altre parti interattive.
// Funziona solo con il mouse: su telefono e tablet resta tutto com'è.

(function () {
  // Solo dispositivi con mouse (o trackpad)
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  // Tutto ciò che si può cliccare o con cui si può interagire
  const INTERATTIVI = 'a, button, [role="button"], .carta, .foto-grande, .nuvola, .miniatura';

  const pallino = document.createElement('div');
  pallino.className = 'cursore';
  pallino.setAttribute('aria-hidden', 'true');
  document.body.append(pallino);
  document.documentElement.classList.add('cursore-attivo');

  window.addEventListener('pointermove', (evento) => {
    if (evento.pointerType !== 'mouse') return;
    pallino.style.transform = 'translate(' + evento.clientX + 'px, ' + evento.clientY + 'px)';
    pallino.classList.add('visibile');
    const sopra = evento.target.closest ? evento.target.closest(INTERATTIVI) : null;
    pallino.classList.toggle('interattivo', Boolean(sopra));
  });

  // Quando il mouse esce dalla finestra il pallino sparisce
  document.addEventListener('pointerleave', () => pallino.classList.remove('visibile'));
  document.documentElement.addEventListener('mouseleave', () => pallino.classList.remove('visibile'));
})();