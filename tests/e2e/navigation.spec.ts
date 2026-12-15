import { expect, test } from '@playwright/test';

test('a fast scroll on a new page loads its images without a page wipe or HTML fetch', async ({
  page,
}) => {
  const requests: string[] = [];
  page.on('request', (r) => {
    if (new URL(r.url()).pathname === '/research') requests.push(r.resourceType());
  });
  await page.goto('/technology/robotics');
  await page.locator('.site-nav a[href="/research"]').first().click();
  await page.waitForURL('**/research', { waitUntil: 'domcontentloaded' });
  await page.mouse.move(54, 216);
  await page.mouse.wheel(0, 630);
  await page.mouse.move(500, 216, { steps: 3 });
  await page.mouse.wheel(0, 720);
  expect(requests).toEqual(['document']);
  await expect(page.locator('main .exposure picture').first()).toHaveAttribute(
    'data-image',
    'ready'
  );
  await expect(page.locator('.companion')).toHaveCount(1);
  await expect(page.locator('.passage,.home-intro,[data-arrival]')).toHaveCount(0);
  await page.locator('.folio').scrollIntoViewIfNeeded();
  await expect(page.locator('.folio picture')).toHaveAttribute('data-image', 'ready');
});

test.describe('small touch screens', () => {
  test.use({ viewport: { width: 320, height: 568 }, hasTouch: true, isMobile: true });
  test('mobile drawer expands a group and opens the chosen chapter', async ({ page }) => {
    await page.goto('/');
    await page.locator('#mobile-menu-toggle').tap();
    const drawer = page.locator('#mobile-nav-drawer');
    await expect(drawer).toBeVisible();
    const toggle = drawer.locator('[aria-controls="links-domains"]');
    await toggle.tap();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    const link = drawer.locator('a[href="/domains/water"]');
    await expect(link).toBeVisible();
    await link.tap();
    await expect(page).toHaveURL(/\/domains\/water$/);
    await expect(drawer).toBeHidden();
    await expect(page.locator('.companion')).toHaveAttribute('data-flight', 'water');
    await expect(page.locator('.exposure picture img').first()).toHaveJSProperty(
      'currentSrc',
      new URL('/scenes/water-sm.webp', page.url()).href
    );
    await expect(page.locator('.passage,.home-intro')).toHaveCount(0);
  });

  test('fast reversals keep visible chapter text painted', async ({ page }) => {
    for (const url of ['/domains/land', '/applications/defence-and-security', '/privacy']) {
      await page.goto(url);
      await expect(page.locator('.passage,.home-intro')).toHaveCount(0);
      const result = await page.evaluate(async () => {
        const notes = new Set<string>();
        const lines = Array.from(
          document.querySelectorAll<HTMLElement>('main h1, main h2, main h3, main p')
        );
        const limit = document.documentElement.scrollHeight - innerHeight;
        let count = 0;
        for (const part of [0, 0.22, 0.32, 0.74, 0.94, 0.52, 0.21, 0.65, 0.33, 0]) {
          window.scrollTo({ top: part * limit, behavior: 'instant' });
          for (let i = 0; i < 2; i++) await new Promise(requestAnimationFrame);
          for (const line of lines) {
            const r = line.getBoundingClientRect();
            if (r.top >= innerHeight || r.bottom < 70 || !r.height) continue;
            count++;
            for (let el: HTMLElement | null = line; el; el = el.parentElement) {
              const style = getComputedStyle(el);
              if (style.visibility === 'hidden' || Number(style.opacity) < 0.95)
                notes.add(el.tagName + ':' + el.className);
            }
          }
        }
        return {
          count,
          issues: [...notes],
          overflow: document.documentElement.scrollWidth - innerWidth,
        };
      });
      expect(result.count, url).toBeGreaterThan(4);
      expect(result.issues, url).toEqual([]);
      expect(result.overflow, url).toBe(0);
    }
  });

  test('public policies link from the footer and describe email-only contact', async ({ page }) => {
    for (const name of ['privacy', 'terms', 'accessibility', 'security']) {
      await page.goto('/' + name);
      await expect(page.locator('footer a[href="/' + name + '"]')).toHaveCount(1);
      const policy = page.locator('.policy');
      await expect(policy).toContainText('INKAA TECHNOLOGIES PVT LTD');
      await expect(policy.locator('a[href^="mailto:hi@inkaa.tech"]').first()).toBeVisible();
      await expect(page.locator('form, a[href^="tel:"]')).toHaveCount(0);
      if (name === 'privacy') {
        await expect(policy).toContainText('Netlify');
        await expect(policy).toContainText('Gmail');
        await policy.locator('a[href="#grievances"]').tap();
        await expect(page.locator('#grievances h2')).toBeInViewport();
      }
    }
  });
});
