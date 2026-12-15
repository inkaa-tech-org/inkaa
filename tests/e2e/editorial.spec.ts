import { test, expect } from '@playwright/test';

test('the landscape menu responds to keyboard focus and restores the toggle', async ({ page }) => {
  await page.goto('/research');
  await page.setViewportSize({ width: 1440, height: 900 });
  const button = page.locator('[data-nav-toggle=domains]');
  await button.click();
  const panel = page.locator('#desktop-panel-domains');
  const sky = panel.locator('a[href="/domains/sky"]');
  await sky.focus();
  await expect(panel.locator('.menu-caption em')).toHaveText('Sky');
  await expect(panel.locator('.menu-image').last()).toHaveAttribute('src', '/scenes/sky-sm.webp');
  await page.keyboard.press('ArrowDown');
  await panel.locator('a[href="/domains/space"]').focus();
  await expect(panel.locator('.menu-caption em')).toHaveText('Space');
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await expect(button).toBeFocused();
});

test('tara follows all five hero scenes without adding controls or saving progress', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
  const hero = page.locator('.hero');
  const controls = page.locator('button');
  const count = await controls.count();
  for (const slug of ['land', 'sky', 'water', 'space', 'underground']) {
    if (slug !== 'land') await page.locator('button[data-scene="' + slug + '"]').click();
    await expect(hero).toHaveAttribute('data-scene', slug);
    await expect(page.locator('.companion')).toHaveAttribute('data-light', slug);
  }
  await expect(controls).toHaveCount(count);
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  expect(await page.evaluate(() => sessionStorage.getItem('inkaa:horizons'))).toBeNull();
  expect(errors).toEqual([]);
});

test('all five chapters fit on small screens and keep the header controls unchanged', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/domains/land');
  const controls = page.locator('header button');
  const count = await controls.count();
  for (const slug of ['land', 'sky', 'water', 'space', 'underground']) {
    if (slug !== 'land')
      await page.locator('.field-next a').evaluate((a) => (a as HTMLAnchorElement).click());
    await expect(page).toHaveURL('/domains/' + slug);
    await expect(page.locator('.folio picture')).toBeAttached();
    await expect(page.locator('.folio')).toHaveCount(1);
    expect(
      await page.locator('.folio-title').evaluate((h) => h.scrollWidth - h.clientWidth)
    ).toBeLessThan(3);
    await expect(controls).toHaveCount(count);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  }
  expect(await page.evaluate(() => sessionStorage.getItem('inkaa:horizons'))).toBeNull();
});

test('headlines stay readable and tara looks at a selected element', async ({ page }) => {
  await page.goto('/domains/water');
  const folio = page.locator('.folio');
  await folio.scrollIntoViewIfNeeded();
  await expect(folio).toHaveClass(/seen/);
  await expect(folio.locator('.folio-title span')).toHaveCSS('opacity', '1');
  await expect(folio.locator('.folio-title em')).toHaveCSS('opacity', '1');
  await expect(folio.locator('[data-climate]')).toHaveAttribute('data-climate', 'water');
  await expect(page.locator('.companion')).toHaveAttribute('data-light', 'water');
  const action = page.locator('.field-next a');
  await action.focus();
  await expect
    .poll(() => page.locator('.companion .eye').evaluate((el) => el.getAttribute('style') ?? ''))
    .toContain('translate');
  await page.mouse.move(90, 52);
  await expect(page.locator('.flare-pointer')).toHaveClass(/tracking/);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect(page.locator('.folio')).not.toBeInViewport();
  await expect(page.locator('.flare-pointer')).toHaveClass(/tracking/);
  await page.keyboard.press('Tab');
  await expect(page.locator('.flare-pointer')).not.toHaveClass(/tracking/);
});
