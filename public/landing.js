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

  // Keep the direct MP4 link usable without dialog support or JavaScript.
  const dialog = document.querySelector('#filmDialog');
  if (!dialog.showModal) return;
  const play = document.querySelector('.film-play');
  const video = dialog.querySelector('video');
  const error = dialog.querySelector('[role="status"]');
  play.setAttribute('aria-haspopup', 'dialog');

  play.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    error.hidden = true;
    dialog.showModal();
    if (!video.src || video.error) {
      video.poster = '/assets/omnilearn-film.webp';
      video.src = play.href;
    }
    video.focus();
    video.play().catch(reason => {
      if (reason.name !== 'AbortError' && dialog.open) error.hidden = false;
    });
  });
  video.addEventListener('error', () => { error.hidden = false; });
  video.addEventListener('playing', () => { error.hidden = true; });
  dialog.addEventListener('close', () => {
    video.pause();
    if (video.readyState) video.currentTime = 0;
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) video.pause();
  });
  window.addEventListener('pagehide', () => dialog.close());
})();
