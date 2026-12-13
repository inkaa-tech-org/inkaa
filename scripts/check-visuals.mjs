import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { startPreviewServer } from './preview-server.mjs';
const server = await startPreviewServer({ port: 0 });
const browser = await chromium.launch();
const dir = 'reports/cinematic/visual';
await mkdir(dir, { recursive: true });
try {
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
    [320, 568],
    [1024, 768],
    [768, 1024],
  ]) {
    const page = await browser.newPage({ viewport: { width, height } });
    page.on('pageerror', (err) => console.log(err.message));
    page.on('console', (m) => {
      if (m.type() === 'error') console.log(m.text().slice(0, 400));
    });
    for (const path of [
      '/',
      '/domains',
      '/technology',
      '/company/our-story',
      '/applications',
      '/contact',
      '/domains/underground',
    ]) {
      await page.goto(server.baseUrl + path);
      await page.evaluate(() => globalThis.document.fonts.ready);
      if (path === '/') {
        await page.waitForTimeout(2200);
        console.log(
          width,
          'WebGL',
          await page.locator('canvas[data-horizon-canvas]').getAttribute('data-horizon-ready')
        );
        await page.screenshot({ path: dir + '/' + width + '-hero.png' });
      }
      if (width === 1440 || width === 390) {
        // Capture final typography and all lazy images even when the page is taller than the viewport.
        await page.evaluate(async () => {
          const doc = globalThis.document;
          const pictures = Array.from(doc.querySelectorAll('main img'));
          for (const img of pictures) img.loading = 'eager';
          const titles = Array.from(doc.querySelectorAll('h1, h1 span'));
          await Promise.all([
            ...pictures.map((img) => img.decode()),
            ...titles.flatMap((el) => el.getAnimations().map((animation) => animation.finished)),
          ]);
        });
      }
      const overflow = await page.evaluate(() =>
        [
          ...globalThis.document.querySelectorAll(
            'main h1,main h2,main h3,footer a,header nav,header .site-header__actions'
          ),
        ]
          .filter(
            (e) =>
              !e.classList.contains('sr-only') &&
              (e.getBoundingClientRect().right > globalThis.innerWidth + 1 ||
                (e.scrollWidth > e.clientWidth + 4 && e.clientWidth > 0))
          )
          .map((e) => e.textContent.slice(0, 25))
      );
      if (overflow.length) console.log(width, path, overflow);
      if (width === 1440 || width === 390)
        await page.screenshot({
          path:
            dir +
            '/' +
            width +
            '-' +
            (path === '/' ? 'home' : path.slice(1).replaceAll('/', '-')) +
            '.png',
          fullPage: true,
        });
    }
    await page.close();
  }
} finally {
  await browser.close();
  await server.close();
}
