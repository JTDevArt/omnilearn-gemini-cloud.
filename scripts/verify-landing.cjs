// Run against a local Express instance, using the same external Playwright as the app checks.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const base = process.env.DASHBOARD_TEST_URL || 'http://127.0.0.1:3000';
assert(['127.0.0.1', 'localhost', '[::1]'].includes(new URL(base).hostname));

async function verifyPlayer(page) {
  const film = page.locator('video');
  const play = page.getByRole('button', { name: 'Putar', exact: true });
  const pause = page.getByRole('button', { name: 'Jeda', exact: true });
  const enter = () => film.evaluate(v => v.scrollIntoView({ block: 'center', behavior: 'instant' }));
  const exit = () => page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await enter();
  await page.waitForFunction(() => document.querySelector('video').currentTime > 0.2);
  assert(await film.evaluate(v => v.muted && v.loop && v.playsInline && v.duration === 25));
  await page.getByRole('button', { name: 'Takarir' }).click();
  await page.waitForFunction(() => document.querySelector('video').textTracks[0].activeCues?.length);
  await exit();
  await play.waitFor();
  await enter();
  await pause.waitFor();

  // Headless tab focus alone does not change visibility. Exercise the visibility handler.
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await play.waitFor();
  await page.evaluate(() => {
    delete document.hidden;
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await pause.waitFor();
  await film.evaluate(v => { v.currentTime = v.duration - 0.4; });
  await page.waitForFunction(() => document.querySelector('video').currentTime < 1);
  await pause.click();
  await exit();
  await page.waitForFunction(() => !document.body.classList.contains('scrolled'));
  await enter();
  await film.evaluate(v => new Promise(resolve => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { observer.disconnect(); requestAnimationFrame(resolve); }
    }, { threshold: 0.5 });
    observer.observe(v);
  }));
  assert(await film.evaluate(v => v.paused), 'Manual pause lost on return');
  console.log('PASS muted autoplay, captions, offscreen, simulated visibility, loop, manual pause');
}

async function verifyNavigation(page) {
  await page.setViewportSize({ width: 390, height: 844 });
  const menu = page.locator('#menu');
  await menu.press('Enter');
  await page.keyboard.press('Escape');
  assert(await menu.evaluate(el => el === document.activeElement && el.getAttribute('aria-expanded') === 'false'));
  for (const href of ['#cara-kerja', '#fitur', '#faq']) {
    await menu.click();
    await page.locator('nav a[href="'+href+'"]').click();
    await page.waitForURL(base + '/' + href);
    await page.waitForFunction(id => {
      const top = document.querySelector(id).getBoundingClientRect().top;
      return top >= document.querySelector('header').offsetHeight && top < innerHeight;
    }, href);
    assert.equal(await menu.getAttribute('aria-expanded'), 'false');
  }
  await page.getByRole('button', {name:'Ganti tema'}).click();
  await page.reload();
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
  await page.getByRole('link',{name:'Buka aplikasi',exact:true}).click();
  await page.waitForURL(base + '/dashboard?view=home');
  await page.locator('.home-composer').waitFor();
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
  assert.equal(await page.locator('link[href="/landing.css"], script[src="/landing.js"]').count(), 0);
  console.log('PASS Escape, section links, theme persistence, Home entry, landing isolation');
}

(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium',args:['--no-sandbox']});
  try {
    const page = await browser.newPage({viewport:{width:1440,height:900},colorScheme:'light'});
    page.setDefaultTimeout(8000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(base + '/');
    await verifyPlayer(page);
    await verifyNavigation(page);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})();
