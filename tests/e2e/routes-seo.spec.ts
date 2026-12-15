import { expect, test } from '@playwright/test';

const PUBLISHED_HTTP_200_ROUTES = [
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
];

const UNPUBLISHED_OR_MISSING_ROUTES = [
  '/404',
  '/nonexistent-route',
  '/careers',
  '/careers/template-role',
  '/newsroom',
  '/press',
  '/partners',
  '/rss.xml',
  '/insights/placeholder-draft',
  '/insights/why-our-work-begins-on-land',
  '/insights/bounded-autonomy-human-stewardship',
  '/insights/simulation-as-a-falsification-tool',
];

test.describe('Routes, Machine Endpoints, SEO & Security Headers', () => {
  test('all 27 published routes return HTTP 200 with unique metadata, valid JSON-LD, OG/X tags, and zero console/CSP errors', async ({
    page,
    baseURL,
  }) => {
    test.setTimeout(90_000);

    const seenTitles = new Map<string, string>();
    const seenDescriptions = new Map<string, string>();
    const seenCanonicals = new Map<string, string>();

    await page.addInitScript(() => {
      (window as unknown as { __cspViolations?: string[] }).__cspViolations = [];
      window.addEventListener('securitypolicyviolation', (event) => {
        const store = (window as unknown as { __cspViolations?: string[] }).__cspViolations ?? [];
        store.push(`${event.violatedDirective}: ${event.blockedURI}`);
        (window as unknown as { __cspViolations?: string[] }).__cspViolations = store;
      });
    });

    for (const route of PUBLISHED_HTTP_200_ROUTES) {
      const consoleErrors: string[] = [];
      const pageErrors: string[] = [];
      const cspViolations: string[] = [];
      const failedRequests: string[] = [];

      const onConsole = (msg: import('@playwright/test').ConsoleMessage) => {
        if (msg.type() === 'error') {
          consoleErrors.push(msg.text());
        }
      };
      const onPageError = (err: Error) => {
        pageErrors.push(err.message);
      };
      const onResponse = (res: import('@playwright/test').Response) => {
        if (baseURL && res.url().startsWith(baseURL) && res.status() >= 400) {
          failedRequests.push(`${res.status()} ${res.url()}`);
        }
      };

      page.on('console', onConsole);
      page.on('pageerror', onPageError);
      page.on('response', onResponse);

      const response = await page.goto(route, { waitUntil: 'networkidle' });
      expect(response, `Expected response for ${route}`).not.toBeNull();
      expect(response?.status(), `Expected HTTP 200 for ${route}`).toBe(200);

      // Security HTTP headers check
      const headers = response?.headers() ?? {};
      expect(headers['x-frame-options']).toBe('DENY');
      expect(headers['x-content-type-options']).toBe('nosniff');
      expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
      expect(headers['permissions-policy']).toBeTruthy();
      expect(headers['cross-origin-opener-policy']).toBe('same-origin');
      expect(headers['cross-origin-resource-policy']).toBe('same-origin');
      expect(headers['content-security-policy']).toContain("script-src 'self'");
      expect(headers['content-security-policy']).toContain("style-src 'self'");
      expect(headers['content-security-policy']).not.toContain("'unsafe-inline'");

      // Zero inline executable <script> elements in rendered DOM
      const inlineExecutableScripts = await page.evaluate(() =>
        Array.from(document.querySelectorAll('script'))
          .filter((script) => {
            const hasSrc = Boolean(script.getAttribute('src')?.trim());
            const isLdJson = script.getAttribute('type') === 'application/ld+json';
            return !hasSrc && !isLdJson;
          })
          .map((script) => ({
            type: script.getAttribute('type') ?? '',
            snippet: (script.textContent ?? '').slice(0, 80),
          }))
      );
      expect(
        inlineExecutableScripts,
        `Inline executable <script> elements found on ${route}`
      ).toEqual([]);

      const title = (await page.title()).trim();
      expect(title.length, `Missing title on ${route}`).toBeGreaterThan(0);
      expect(title, `Title should mention INKAA on ${route}`).toContain('INKAA');
      expect(
        seenTitles.has(title),
        `Duplicate title "${title}" on ${route} and ${seenTitles.get(title)}`
      ).toBe(false);
      seenTitles.set(title, route);

      const description = await page.locator('meta[name="description"]').getAttribute('content');
      const trimmedDescriptionLength = description?.trim().length ?? 0;
      expect(
        trimmedDescriptionLength,
        `Meta description length (${trimmedDescriptionLength}) must be >= 135 on ${route}`
      ).toBeGreaterThanOrEqual(135);
      expect(
        trimmedDescriptionLength,
        `Meta description length (${trimmedDescriptionLength}) must be <= 160 on ${route}`
      ).toBeLessThanOrEqual(160);
      if (description) {
        expect(
          seenDescriptions.has(description),
          `Duplicate description on ${route} and ${seenDescriptions.get(description)}`
        ).toBe(false);
        seenDescriptions.set(description, route);
      }

      const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
      expect(canonical, `Missing canonical on ${route}`).toBeTruthy();
      if (canonical) {
        const canonicalPath = new URL(canonical).pathname;
        expect(canonicalPath, `Canonical mismatch on ${route}`).toBe(route);
        expect(
          seenCanonicals.has(canonical),
          `Duplicate canonical on ${route} and ${seenCanonicals.get(canonical)}`
        ).toBe(false);
        seenCanonicals.set(canonical, route);
      }

      // Open Graph & X card tags
      const ogTitle = await page.locator('meta[property="og:title"]').getAttribute('content');
      const ogDesc = await page.locator('meta[property="og:description"]').getAttribute('content');
      const ogType = await page.locator('meta[property="og:type"]').getAttribute('content');
      const ogUrl = await page.locator('meta[property="og:url"]').getAttribute('content');
      const ogImage = await page.locator('meta[property="og:image"]').getAttribute('content');
      const twitterCard = await page.locator('meta[name="twitter:card"]').getAttribute('content');

      expect(ogTitle, `Missing og:title on ${route}`).toBeTruthy();
      expect(ogDesc, `Missing og:description on ${route}`).toBeTruthy();
      expect(ogType, `Missing og:type on ${route}`).toBeTruthy();
      expect(ogUrl, `Missing og:url on ${route}`).toBeTruthy();
      expect(ogImage, `Missing og:image on ${route}`).toBeTruthy();
      expect(twitterCard, `Missing twitter:card on ${route}`).toBe('summary_large_image');

      if (ogImage) {
        expect(ogImage).toMatch(/\.webp$/);
        const ogImgPath = new URL(ogImage).pathname;
        const imgRes = await page.request.get(ogImgPath);
        expect(imgRes.status(), `Broken og:image ${ogImgPath} on ${route}`).toBe(200);
      }

      // JSON-LD validation
      const ldScripts = await page.locator('script[type="application/ld+json"]').allTextContents();
      expect(ldScripts.length, `Expected JSON-LD on ${route}`).toBeGreaterThan(0);

      const collectedTypes = new Set<string>();
      for (const rawJson of ldScripts) {
        const parsed = JSON.parse(rawJson) as Record<string, unknown>;
        const items = Array.isArray(parsed['@graph'])
          ? (parsed['@graph'] as Record<string, unknown>[])
          : [parsed];
        for (const item of items) {
          const itemType = item['@type'];
          if (typeof itemType === 'string') {
            collectedTypes.add(itemType);
          } else if (Array.isArray(itemType)) {
            for (const t of itemType) {
              if (typeof t === 'string') {
                collectedTypes.add(t);
              }
            }
          }
          if (itemType === 'Organization') {
            expect(item['name']).toBe('INKAA');
            expect(item['legalName']).toBe('INKAA TECHNOLOGIES PVT LTD');
            expect(item['email']).toBe('hi@inkaa.tech');
          } else {
            expect(item['email'], `Unexpected email in JSON-LD on ${route}`).toBeUndefined();
          }
          expect(item['telephone'], `Unverified telephone in JSON-LD on ${route}`).toBeUndefined();
          expect(
            item['foundingDate'],
            `Unverified foundingDate in JSON-LD on ${route}`
          ).toBeUndefined();
        }
      }

      if (route === '/') {
        expect(collectedTypes.has('Organization')).toBe(true);
        expect(collectedTypes.has('WebSite')).toBe(true);
        expect(collectedTypes.has('WebPage')).toBe(true);
      } else {
        expect(collectedTypes.has('BreadcrumbList'), `Missing BreadcrumbList on ${route}`).toBe(
          true
        );
      }
      if (route === '/company' || route === '/company/our-story') {
        expect(collectedTypes.has('AboutPage')).toBe(true);
      }
      if (route === '/contact') {
        expect(collectedTypes.has('ContactPage')).toBe(true);
      }

      const recordedCsp = await page.evaluate(
        () => (window as unknown as { __cspViolations?: string[] }).__cspViolations ?? []
      );
      cspViolations.push(...recordedCsp);

      page.off('console', onConsole);
      page.off('pageerror', onPageError);
      page.off('response', onResponse);

      expect(consoleErrors, `Console errors on ${route}`).toEqual([]);
      expect(pageErrors, `Page errors on ${route}`).toEqual([]);
      expect(cspViolations, `CSP violations on ${route}`).toEqual([]);
      expect(failedRequests, `Failed requests on ${route}`).toEqual([]);
    }
  });

  test('404, unpublished templates, draft insights, and /rss.xml return HTTP 404', async ({
    request,
    page,
  }) => {
    for (const route of UNPUBLISHED_OR_MISSING_ROUTES) {
      const res = await request.get(route);
      expect(res.status(), `Expected HTTP 404 for ${route}`).toBe(404);
    }

    const navRes = await page.goto('/404', { waitUntil: 'networkidle' });
    expect(navRes?.status()).toBe(404);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      'content',
      'noindex, nofollow'
    );
    await expect(page.locator('main h1')).toBeVisible();
    await expect(page.locator('main a[href="/"]')).toBeVisible();
  });

  test('robots.txt, sitemap-index.xml, and site.webmanifest are valid and exclude unpublished routes', async ({
    request,
  }) => {
    const robotsRes = await request.get('/robots.txt');
    expect(robotsRes.status()).toBe(200);
    const robotsText = await robotsRes.text();
    expect(robotsText).toContain('User-agent: *');
    expect(robotsText).toContain('Sitemap:');
    expect(robotsText).toContain('/sitemap-index.xml');

    const manifestRes = await request.get('/site.webmanifest');
    expect(manifestRes.status()).toBe(200);
    const manifest = (await manifestRes.json()) as {
      name: string;
      short_name: string;
      background_color: string;
      theme_color: string;
      icons: Array<{ src: string }>;
    };
    expect(manifest.name).toBe('INKAA');
    expect(manifest.short_name).toBe('INKAA');
    expect(manifest.background_color.toUpperCase()).toBe('#101D2C');
    expect(manifest.theme_color.toUpperCase()).toBe('#101D2C');
    expect(manifest.icons.some((i) => i.src === '/icon-dark-192.webp')).toBe(true);
    expect(manifest.icons.some((i) => i.src === '/icon-dark-512.webp')).toBe(true);

    const sitemapIndexRes = await request.get('/sitemap-index.xml');
    expect(sitemapIndexRes.status()).toBe(200);
    const sitemapIndexXml = await sitemapIndexRes.text();
    const locMatches = [...sitemapIndexXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1] ?? '');
    expect(locMatches.length).toBeGreaterThan(0);

    const allSitemapUrls = new Set<string>();
    for (const locUrl of locMatches) {
      const childPath = new URL(locUrl).pathname;
      const childRes = await request.get(childPath);
      expect(childRes.status()).toBe(200);
      const childXml = await childRes.text();
      for (const match of childXml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
        const pageUrl = match[1];
        if (pageUrl) {
          allSitemapUrls.add(new URL(pageUrl).pathname);
        }
      }
    }

    for (const route of PUBLISHED_HTTP_200_ROUTES) {
      expect(allSitemapUrls.has(route), `Missing ${route} from sitemap`).toBe(true);
    }

    for (const excluded of ['/404', '/careers', '/newsroom', '/press', '/partners']) {
      expect(allSitemapUrls.has(excluded), `Forbidden route ${excluded} found in sitemap`).toBe(
        false
      );
    }
    for (const urlPath of allSitemapUrls) {
      expect(urlPath.startsWith('/insights/'), `Draft insight ${urlPath} leaked into sitemap`).toBe(
        false
      );
    }
  });
});

test('Telugu is exclusive to Our Story, including without scripts', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  for (const route of [...PUBLISHED_HTTP_200_ROUTES, '/404']) {
    await page.goto(route);
    expect((await page.content()).includes('ఇంకా'), route).toBe(route === '/company/our-story');
    await expect(page.locator('footer,header')).not.toHaveCount(0);
    expect(await page.locator('header [lang=te],footer [lang=te]').count()).toBe(0);
    if (route === '/company/our-story')
      await expect(page.locator('main [lang=te]').first()).toHaveText('ఇంకా');
  }
  await page.close();
});
