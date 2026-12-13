import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import http from 'node:http';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { clearTimeout as clearTimer, setTimeout as setTimer } from 'node:timers';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import lighthouse, { desktopConfig } from 'lighthouse';
import { startPreviewServer } from './preview-server.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const REPORTS_DIR = path.join(ROOT_DIR, 'reports');
const LIGHTHOUSE_DIR = path.join(REPORTS_DIR, 'lighthouse');

const TARGET_ROUTES = ['/', '/domains/land', '/technology', '/company', '/contact'];

const SYSTEM_CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

/**
 * Find an available TCP port on 127.0.0.1.
 * @returns {Promise<number>}
 */
async function getFreePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.unref();
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      const port = typeof addr === 'object' && addr ? addr.port : 0;
      server.close((err) => (err ? reject(err) : resolve(port)));
    });
  });
}

/**
 * Resolve installed Chrome or Playwright Chromium executable.
 * @returns {Promise<string>}
 */
async function resolveChromeExecutable() {
  try {
    await fs.access(SYSTEM_CHROME_PATH);
    return SYSTEM_CHROME_PATH;
  } catch {
    return chromium.executablePath();
  }
}

/**
 * Poll Chrome DevTools endpoint until ready.
 * @param {number} port
 * @returns {Promise<void>}
 */
async function waitForDevTools(port) {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const ok = await new Promise((resolve) => {
      const req = http.get(`http://127.0.0.1:${port}/json/version`, (res) => {
        res.resume();
        resolve(res.statusCode === 200);
      });
      req.on('error', () => resolve(false));
      req.setTimeout(500, () => {
        req.destroy();
        resolve(false);
      });
    });
    if (ok) {
      return;
    }
    await delay(200);
  }
  throw new Error(`Timed out waiting for Chrome DevTools on port ${port}`);
}

/**
 * Convert a route path to a filesystem-safe slug.
 * @param {string} route
 * @returns {string}
 */
function routeToSlug(route) {
  return route === '/' ? 'home' : route.replace(/^\/+/, '').replace(/\//g, '--');
}

/**
 * Format category score (0..1) as integer 0..100.
 * @param {number | null | undefined} score
 * @returns {number}
 */
function toPercent(score) {
  return typeof score === 'number' ? Math.round(score * 100) : 0;
}

async function run() {
  try {
    await fs.access(DIST_DIR);
  } catch {
    console.error(`dist/ directory not found at ${DIST_DIR}. Run "pnpm build" first.`);
    process.exit(1);
  }

  await fs.mkdir(LIGHTHOUSE_DIR, { recursive: true });

  const externalBaseUrl = process.env.LIGHTHOUSE_BASE_URL?.trim();
  const preview = externalBaseUrl ? null : await startPreviewServer({ port: 0 });
  const baseUrl = externalBaseUrl || preview.baseUrl;

  const chromePath = await resolveChromeExecutable();
  const debugPort = await getFreePort();
  const userDataDir = await fs.mkdtemp(path.join(os.tmpdir(), 'inkaa-lh-'));

  const chromeProc = spawn(
    chromePath,
    [
      `--remote-debugging-port=${debugPort}`,
      `--user-data-dir=${userDataDir}`,
      '--headless=new',
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-background-networking',
      '--disable-extensions',
      '--disable-sync',
    ],
    { stdio: 'ignore' }
  );

  const summaries = [];
  let hasThresholdFailure = false;

  try {
    await waitForDevTools(debugPort);

    const presets = [
      { name: 'desktop', config: desktopConfig },
      { name: 'mobile', config: undefined },
    ];

    for (const route of TARGET_ROUTES) {
      const targetUrl = `${baseUrl}${route}`;
      const slug = routeToSlug(route);

      for (const preset of presets) {
        const result = await lighthouse(
          targetUrl,
          {
            port: debugPort,
            output: 'json',
            logLevel: 'error',
            onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
          },
          preset.config
        );

        if (!result || !result.lhr) {
          throw new Error(`Lighthouse returned empty result for ${route} (${preset.name})`);
        }

        const jsonOut = path.join(LIGHTHOUSE_DIR, `${slug}.${preset.name}.json`);
        await fs.writeFile(jsonOut, JSON.stringify(result.lhr, null, 2), 'utf8');

        const cats = result.lhr.categories;
        const audits = result.lhr.audits;
        const perf = toPercent(cats.performance?.score);
        const a11y = toPercent(cats.accessibility?.score);
        const bp = toPercent(cats['best-practices']?.score);
        const seo = toPercent(cats.seo?.score);
        const fcp = audits['first-contentful-paint']?.displayValue ?? 'n/a';
        const lcp = audits['largest-contentful-paint']?.displayValue ?? 'n/a';
        const tbt = audits['total-blocking-time']?.displayValue ?? 'n/a';
        const cls = audits['cumulative-layout-shift']?.displayValue ?? 'n/a';

        const passed = perf >= 95 && a11y === 100 && bp === 100 && seo === 100;
        if (!passed) {
          hasThresholdFailure = true;
        }

        summaries.push({
          route,
          preset: preset.name,
          perf,
          a11y,
          bp,
          seo,
          fcp,
          lcp,
          tbt,
          cls,
          passed,
        });

        console.log(
          `[Lighthouse ${preset.name.padEnd(7)}] ${route.padEnd(16)} Perf:${perf} A11y:${a11y} BP:${bp} SEO:${seo} (LCP ${lcp}, TBT ${tbt}, CLS ${cls})`
        );
      }
    }
  } finally {
    if (chromeProc.exitCode === null) {
      await new Promise((resolve) => {
        const timer = setTimer(() => {
          chromeProc.kill('SIGKILL');
          resolve();
        }, 3000);
        chromeProc.once('exit', () => {
          clearTimer(timer);
          resolve();
        });
        chromeProc.kill('SIGTERM');
      });
    }
    await fs.rm(userDataDir, {
      recursive: true,
      force: true,
      maxRetries: 5,
      retryDelay: 200,
    });
    if (preview) {
      await preview.close();
    }
  }

  const reportLines = [
    '# Lighthouse Audit Report',
    '',
    `- **Status:** ${hasThresholdFailure ? 'FAIL' : 'PASS'}`,
    '- **Targets:** Performance >= 95, Accessibility = 100, Best Practices = 100, SEO = 100',
    `- **Routes Audited:** ${TARGET_ROUTES.join(', ')}`,
    '',
    '| Route | Form Factor | Perf | A11y | Best Practices | SEO | FCP | LCP | TBT | CLS | Result |',
    '|---|---|---:|---:|---:|---:|---|---|---|---|---|',
    ...summaries.map(
      (s) =>
        `| \`${s.route}\` | ${s.preset} | ${s.perf} | ${s.a11y} | ${s.bp} | ${s.seo} | ${s.fcp} | ${s.lcp} | ${s.tbt} | ${s.cls} | ${s.passed ? 'PASS' : 'FAIL'} |`
    ),
    '',
  ];

  const reportPath = path.join(REPORTS_DIR, 'lighthouse-report.md');
  await fs.writeFile(reportPath, reportLines.join('\n'), 'utf8');
  console.log(`Lighthouse report written to ${path.relative(ROOT_DIR, reportPath)}`);

  if (hasThresholdFailure) {
    process.exit(1);
  }
}

await run();
