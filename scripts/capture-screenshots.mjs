import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { startPreviewServer } from './preview-server.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const SCREENSHOTS_DIR = path.join(ROOT_DIR, 'reports', 'screenshots');

const ALL_PUBLISHED_ROUTES = [
  '/',
  '/domains',
  '/domains/land',
  '/domains/sky',
  '/domains/water',
  '/domains/space',
  '/domains/underground',
  '/technology',
  '/technology/autonomy',
  '/technology/robotics',
  '/technology/intelligence',
  '/technology/simulation',
  '/research',
  '/applications',
  '/applications/industrial-logistics',
  '/applications/infrastructure',
  '/applications/emergency-response',
  '/applications/defence-and-security',
  '/company',
  '/company/our-story',
  '/company/principles',
  '/insights',
  '/contact',
  '/privacy',
  '/terms',
  '/accessibility',
  '/security',
  '/404',
];

function routeToSlug(route) {
  return route === '/' ? 'home' : route.replace(/^\/+/, '').replace(/\//g, '--');
}

async function captureAll() {
  try {
    await fs.access(DIST_DIR);
  } catch {
    console.error(`dist/ directory not found at ${DIST_DIR}. Run "pnpm build" first.`);
    process.exit(1);
  }

  const desktopDir = path.join(SCREENSHOTS_DIR, 'desktop');
  const mobileDir = path.join(SCREENSHOTS_DIR, 'mobile');
  await fs.mkdir(desktopDir, { recursive: true });
  await fs.mkdir(mobileDir, { recursive: true });

  const preview = await startPreviewServer({ port: 0 });
  const browser = await chromium.launch();

  try {
    const viewports = [
      { label: 'desktop', width: 1440, height: 900, outDir: desktopDir },
      { label: 'mobile', width: 390, height: 844, outDir: mobileDir },
    ];

    for (const vp of viewports) {
      const context = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
        deviceScaleFactor: 1,
      });
      const page = await context.newPage();

      for (const route of ALL_PUBLISHED_ROUTES) {
        const slug = routeToSlug(route);
        await page.goto(`${preview.baseUrl}${route}`, { waitUntil: 'networkidle' });
        await page.evaluate('document.fonts.ready');
        await page.waitForTimeout(250);
        await page.screenshot({
          path: path.join(vp.outDir, `${slug}.png`),
          fullPage: true,
        });
      }

      await context.close();
      console.log(
        `Captured ${ALL_PUBLISHED_ROUTES.length} ${vp.label} screenshots (${vp.width}x${vp.height}).`
      );
    }
  } finally {
    await browser.close();
    await preview.close();
  }
}

await captureAll();
