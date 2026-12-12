(() => {
  const header = document.querySelector('.landing-header');
  const menu = document.querySelector('.landing-menu');
  const nav = document.querySelector('#landingLinks');

  function setMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Tutup navigasi' : 'Buka navigasi');
  }

  menu.hidden = false;
  menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', event => {
    if (event.target.closest('a')) setMenu(false);
  });
  header.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      menu.focus();
    }
  });

  document.addEventListener('click', event => {
    if (!menu.contains(event.target) && !nav.contains(event.target)) setMenu(false);
  });
  header.addEventListener('focusout', event => {
    if (!header.contains(event.relatedTarget)) setMenu(false);
  });
  window.matchMedia('(max-width: 54rem)').addEventListener('change', () => setMenu(false));

  const poster = document.querySelector('#productDemo source');
  const enlarge = document.querySelector('.enlarge');
  const light = enlarge.href;
  function updatePoster() {
    const dark = document.documentElement.dataset.theme === 'dark';
    poster.media = dark ? 'all' : 'not all';
    enlarge.href = dark ? poster.srcset : light;
  }
  window.addEventListener('omnilearn:themechange', updatePoster);
  updatePoster();
})();
