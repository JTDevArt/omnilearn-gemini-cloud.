(() => {
  const videos = [
    ['#productTeaser', '#teaserFallback'],
    ['#productDemo', '#demoFallback'],
  ];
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

  function pauseVideos() {
    for (const [selector] of videos) document.querySelector(selector).pause();
  }

  for (const [selector, fallbackSelector] of videos) {
    const video = document.querySelector(selector);
    const fallback = document.querySelector(fallbackSelector);
    video.addEventListener('error', () => { fallback.hidden = false; }, true);
    video.addEventListener('playing', () => {
      fallback.hidden = true;
      for (const [otherSelector] of videos) {
        if (otherSelector !== selector) document.querySelector(otherSelector).pause();
      }
    });
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pauseVideos();
  });
  window.addEventListener('pagehide', pauseVideos);
})();
