import { test, expect } from '@playwright/test';

test('loads each page as its own document and restores history', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
  const visit = async (url: string) => {
    const request = page.waitForRequest(
      (r) =>
        r.isNavigationRequest() &&
        r.resourceType() === 'document' &&
        new URL(r.url()).pathname === url
    );
    await page
      .locator('a[href="' + url + '"]')
      .first()
      .evaluate((a) => (a as HTMLAnchorElement).click());
    await request;
    await page.waitForURL(url, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('header#site-header, footer#site-footer')).toHaveCount(2);
    await expect(page.locator('.passage, [data-shell]')).toHaveCount(0);
    await expect(page.locator('main picture[data-image="ready"]').first()).toBeAttached();
    await expect(page.locator('main h1')).toHaveCount(1);
    await expect(page.locator('.companion')).toHaveCount(1);
    expect(
      new URL((await page.locator('link[rel=canonical]').getAttribute('href'))!).pathname
    ).toBe(url);
  };
  await visit('/research');
  await expect(page.locator('header .site-nav a[aria-current=page]')).toHaveAttribute(
    'href',
    '/research'
  );
  await visit('/contact');
  await expect(page.locator('[data-copy-email]')).toBeVisible();
  await visit('/privacy');
  await visit('/');
  await page.mouse.move(300, 300);
  await page.mouse.wheel(0, 30);
  await expect(page.locator('.hero')).toHaveAttribute('data-scene', 'sky');
  await expect(page.locator('.film picture')).toHaveCount(1);
  await page.goBack();
  await expect(page.locator('main .policy')).toBeVisible();
  await page.goForward();
  await expect(page.locator('.hero')).toHaveAttribute('data-scene', 'sky');
  expect(errors).toEqual([]);
});

test('opening plays once per tab and the footer farewell reverses on scroll', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    const observer = new MutationObserver((entries) => {
      for (const e of entries)
        if (e.attributeName === 'data-intro' && e.oldValue === null)
          document.documentElement.dataset.played = 'yes';
    });
    observer.observe(document, {
      attributes: true,
      subtree: true,
      attributeFilter: ['data-intro'],
      attributeOldValue: true,
    });
  });
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-played', 'yes');
  await page.reload();
  await expect(page.locator('.home-intro')).toBeHidden();
  await expect(page.locator('html')).not.toHaveAttribute('data-played', 'yes');
  const tara = page.locator('.companion');
  await page.evaluate(() =>
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })
  );
  await expect(tara).toHaveAttribute('data-farewell', 'submerged');
  await expect(tara).toHaveCSS('pointer-events', 'none');
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect(tara).not.toHaveAttribute('data-farewell', 'submerged');
  await expect(tara).toHaveCSS('pointer-events', 'auto');
  await expect(tara).toHaveAttribute('data-flight', 'land');
});
test('low-power devices keep the character and photo interactions', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'hardwareConcurrency', { value: 2 })
  );
  await page.goto('/domains/water');
  await expect(page.locator('html')).toHaveAttribute('data-detail', 'light');
  const tara = page.locator('.companion');
  await expect(page.locator('.home-intro')).toBeHidden();
  await tara.hover();
  await page.mouse.down();
  await expect(tara).toHaveAttribute('data-trick', 'orbit');
  await page.mouse.up();
  const art = page.locator('.field-photo').first();
  await art.scrollIntoViewIfNeeded();
  await art.hover({ force: true });
  await expect
    .poll(() =>
      tara.evaluate((el) => {
        const r = el.getBoundingClientRect(),
          a = document.querySelector('.field-photo')!.getBoundingClientRect();
        return (
          r.x + r.width * 0.5 >= a.left &&
          r.x + r.width * 0.5 <= a.right &&
          r.y + r.height * 0.5 > a.top &&
          r.y + r.height * 0.5 < a.bottom
        );
      })
    )
    .toBe(true);
});
