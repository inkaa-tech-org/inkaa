import { expect, test } from '@playwright/test';

test('a missing URL lets visitors collect the stars in any order or go straight home', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const response = await page.goto('/an-unmapped/path');
  expect(response?.status()).toBe(404);
  const home = page.locator('main a[href="/"]');
  await expect(home).toBeInViewport();
  const status = page.locator('.star-progress');
  const middle = page.locator('[data-star="2"]');
  await middle.click();
  await middle.click();
  await expect(status).toContainText('1 of 3');
  await page.locator('[data-star="3"]').press('Enter');
  await expect(status).toContainText('2 of 3');
  await page.locator('[data-star="1"]').click();
  await expect(status).toContainText('All three stars found');
  await expect(page.locator('.lost')).toHaveAttribute('data-found', 'true');
  await page.locator('.companion').press('Enter');
  await expect(page.locator('[data-star][aria-pressed="false"]')).toHaveCount(3);
  await home.click();
  await expect(page).toHaveURL('/');
});

test('tara changes the light and the mountain crossing follows its chapter links', async ({
  page,
}) => {
  await page.goto('/applications/defence-and-security');
  const tara = page.locator('.companion');
  await expect(tara).toHaveAttribute('data-flight', 'alpine');
  await page.locator('.cue').click();
  await expect(page.locator('body')).toHaveAttribute('data-dawn', 'lit');
  await tara.press('Enter');
  await expect(page.locator('body')).toHaveAttribute('data-dawn', 'night');
  await page.locator('.chapter-base a').click();
  await expect(page.locator('#pass-0 h2')).toBeInViewport();
  for (const [from, to] of [
    [0, 1],
    [1, 2],
    [2, 0],
  ]) {
    await page.locator('#pass-' + from + ' a[href="#pass-' + to + '"]').click();
    await expect(page.locator('.crossing')).toHaveAttribute('data-frame', String(to));
    await expect(page.locator('#pass-' + to + ' h2')).toBeInViewport();
  }
});

test('missing pages keep both exits without scripts', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL });
  try {
    const response = await page.goto('/unknown/without-scripts');
    expect(response?.status()).toBe(404);
    await expect(page.locator('.star-progress')).toContainText('This page is missing');
    await expect(page.locator('[data-star]').first()).toBeHidden();
    await expect(page.locator('main a[href="/"]')).toBeVisible();
    await page.locator('main a[href="/domains"]').click();
    await expect(page).toHaveURL('/domains');
  } finally {
    await page.close();
  }
});

test('lowercase tara stays above the landscape and below the navigation panel', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1366, height: 720 });
  await page.goto('/applications/industrial-logistics');
  const bot = page.getByRole('button', { name: 'Play with tara, the INKAA mascot' });
  await expect(bot).toBeVisible();
  await expect(page.locator('.cue .guide')).toHaveText('tara');
  await expect(page.locator('.cue .guide')).toHaveCSS('text-transform', 'none');
  const atMascot = () =>
    bot.evaluate((el) => {
      const rect = el.getBoundingClientRect();
      const target = document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2);
      return target?.closest('.site-header__panel')
        ? 'panel'
        : el.contains(target)
          ? 'tara'
          : 'other';
    });
  await expect.poll(atMascot).toBe('tara');
  const toggle = page.locator('header [data-nav-toggle="domains"]');
  await toggle.click();
  await expect(page.locator('#desktop-panel-domains')).toBeVisible();
  await expect.poll(atMascot).toBe('panel');
  await page.keyboard.press('Escape');
  await expect.poll(atMascot).toBe('tara');
});

test('the field index follows a jump without clipping phone text', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 780 });
  await page.goto('/domains/land');
  const second = page.locator('.field-index a').nth(1);
  await second.click();
  await expect(second).toHaveAttribute('aria-current', 'location');
  await expect(page.locator('#topic-1 h2')).toBeInViewport();
  const fits = await page.locator('.field-topic').evaluateAll((nodes) =>
    nodes.every((node) => {
      const box = node.getBoundingClientRect();
      return box.left >= 0 && box.right <= innerWidth + 1;
    })
  );
  expect(fits).toBe(true);
});
