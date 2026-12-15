import { test, expect } from '@playwright/test';

test('tara carries her tap sequence through a link and browser history', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  const tara = page.getByRole('button', { name: /Play with tara/ });
  await tara.press('Enter');
  await expect(tara).toHaveAttribute('data-expression', 'love');
  await page.locator('.site-nav a[href="/research"]').click();
  await expect(page).toHaveURL(/\/research$/);
  await expect(tara).toHaveCount(1);
  await expect(tara).toHaveClass(/travelling/);
  await tara.press('Enter');
  await expect(tara).toHaveAttribute('data-expression', 'dizzy');
  await page.goBack();
  await expect(tara).toHaveCount(1);
  await tara.press('Enter');
  await expect(tara).toHaveAttribute('data-expression', 'wink');
});

test('three quick taps reveal a constellation and inactivity leads to a nap', async ({ page }) => {
  await page.clock.install();
  await page.goto('/contact', { waitUntil: 'networkidle' });
  const tara = page.locator('.companion');
  await tara.evaluate((el) => {
    for (let i = 0; i < 3; i++) (el as HTMLButtonElement).click();
  });
  await expect(tara).toHaveAttribute('data-trick', 'constellation');
  await page.clock.fastForward(2400);
  await page.clock.fastForward(10000);
  await page.clock.fastForward(12000);
  await expect(tara).toHaveAttribute('data-trick', 'nap');
  await page.mouse.move(37, 120);
  await expect(tara).toHaveAttribute('data-expression', 'love');
});

test('terrain responds to drag, tilt, keyboard, reset and a full revolution', async ({ page }) => {
  await page.goto('/research');
  const viewer = page.locator('[data-terrain]');
  await viewer.scrollIntoViewIfNeeded();
  const model = viewer.locator('canvas');
  const readout = viewer.locator('output');
  await expect(readout).toHaveText('045° / 29°');
  const start = await model.boundingBox();
  if (!start) throw new Error('missing terrain');
  await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2);
  await page.mouse.down();
  await page.mouse.move(start.x + start.width * 0.76, start.y + start.height * 0.41, { steps: 8 });
  await page.mouse.up();
  await expect(readout).toHaveText(/11[6789]° \/ 3[78]°/);
  await model.press('Home');
  await expect(readout).toHaveText('045° / 29°');
  await model.press('ArrowLeft');
  await expect(readout).toHaveText('015° / 29°');
  await viewer.getByRole('button', { name: 'High view' }).click();
  await expect(readout).toHaveText('015° / 68°');
  await viewer.getByRole('button', { name: 'Reset' }).click();
  await expect(readout).toHaveText('045° / 29°');
  await viewer.locator('[data-view=right]').evaluate((el) => {
    for (let i = 0; i < 12; i++) (el as HTMLButtonElement).click();
  });
  await expect(page.locator('.companion')).toHaveAttribute('data-trick', 'somersault');
});
test('static relief remains available without scripts', async ({ browser }) => {
  const p = await browser.newPage({ javaScriptEnabled: false });
  try {
    await p.goto('/research');
    await expect(p.locator('.relief')).toBeVisible();
    await expect(p.locator('.terrain-controls')).toBeHidden();
  } finally {
    await p.close();
  }
});
