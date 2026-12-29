// Fixierte Navigationsleiste: oben auf dem Titelbild transparent, nach dem Scrollen
// mit dunklem Hintergrund und etwas kompakter.
(function () {
  const bar = document.querySelector('.topbar');
  if (!bar) return;
  const update = () => bar.classList.toggle('is-scrolled', window.scrollY > 8);
  update();
  window.addEventListener('scroll', update, { passive: true });
})();

// Jahreszahl im Footer aktuell halten (auf allen Seiten)
(function () {
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();

// Handy-Menü: Der Button klappt die Navigationspunkte auf. Geschlossen wird mit Auswahl,
// Esc, Tippen daneben oder wenn der Fokus das Menü verlässt.
(function () {
  const bar = document.querySelector('.topbar');
  const btn = document.querySelector('.nav__toggle');
  const menu = document.getElementById('menu');
  if (!bar || !btn || !menu) return;
  const isOpen = () => btn.getAttribute('aria-expanded') === 'true';
  const setOpen = (open) => {
    btn.setAttribute('aria-expanded', String(open));
    bar.classList.toggle('is-open', open);
  };
  const inside = (node) => btn.contains(node) || menu.contains(node);
  btn.addEventListener('click', () => setOpen(!isOpen()));
  menu.addEventListener('click', (ev) => { if (ev.target.closest('a')) setOpen(false); });
  document.addEventListener('click', (ev) => { if (isOpen() && !inside(ev.target)) setOpen(false); });
  document.addEventListener('keydown', (ev) => {
    if (ev.key !== 'Escape' || !isOpen()) return;
    setOpen(false);
    btn.focus();
  });
  bar.addEventListener('focusout', (ev) => {
    if (isOpen() && ev.relatedTarget && !inside(ev.relatedTarget)) setOpen(false);
  });
  window.matchMedia('(max-width: 700px)').addEventListener('change', () => setOpen(false));
})();
