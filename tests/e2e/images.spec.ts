import { expect, test } from '@playwright/test';

test('a delayed hero photo keeps a decoded frame during fast reversals', async ({ page }) => {
  let release!: () => void;
  const wait = new Promise<void>((resolve) => (release = resolve));
  await page.route(/\/scenes\/sky(-sm)?\.webp$/, async (route) => {
    await wait;
    await route.continue();
  });
  try {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    const film = page.locator('.film');
    await expect(film.locator('[data-image="ready"]')).toHaveCount(1);
    await page.locator('button[data-scene="sky"]').click();
    await expect(page.locator('.hero')).toHaveAttribute('data-scene', 'sky');
    await expect(film.locator('picture:only-child img')).toHaveAttribute(
      'src',
      '/scenes/land.webp'
    );
    await expect(film.locator('picture')).toHaveCSS('opacity', '1');
    await page.locator('button[data-scene="water"]').click();
    await expect(page.locator('.hero')).toHaveAttribute('data-scene', 'water');
    await expect(film.locator('picture:only-child img')).toHaveAttribute(
      'src',
      '/scenes/water.webp'
    );
    release();
    await expect(page.locator('.hero')).toHaveAttribute('data-scene', 'water');
    await page.locator('button[data-scene="sky"]').click();
    await expect(film.locator('picture:only-child img')).toHaveAttribute('src', '/scenes/sky.webp');
    await expect(film.locator('picture')).toHaveAttribute('data-image', 'ready');
  } finally {
    release();
  }
});

test('mobile artwork reserves space, retries the other size and stops shimmering', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  let release!: () => void;
  const wait = new Promise<void>((resolve) => (release = resolve));
  await page.route('**/robotics-sm.webp', async (route) => {
    await wait;
    await route.abort();
  });
  try {
    await page.goto('/technology', { waitUntil: 'domcontentloaded' });
    const frame = page.locator('.architecture a[href="/technology/robotics"] picture');
    await frame.evaluate((el) => el.scrollIntoView({ behavior: 'instant', block: 'center' }));
    await expect(frame).toHaveAttribute('data-image', 'pending');
    await expect
      .poll(() => frame.evaluate((el) => getComputedStyle(el, '::before').animationName))
      .toBe('passing-light');
    const height = await frame.evaluate((el) => el.clientHeight);
    expect(height).toBeGreaterThan(60);
    release();
    await expect(frame).toHaveAttribute('data-image', 'ready');
    await expect(frame.locator('img')).toHaveAttribute('src', '/scenes/robotics.webp');
    expect(await frame.evaluate((el) => el.clientHeight)).toBe(height);
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    await frame.scrollIntoViewIfNeeded();
    await expect(frame).toHaveAttribute('data-image', 'ready');
  } finally {
    release();
  }
});

test('a missing artwork stops animating and leaves a stable fallback', async ({ page }) => {
  await page.route(/\/scenes\/robotics(-sm)?\.webp$/, (route) => route.abort());
  await page.goto('/technology/robotics', { waitUntil: 'domcontentloaded' });
  const photo = page.locator('.folio picture');
  await photo.scrollIntoViewIfNeeded();
  await expect(photo).toHaveAttribute('data-image', 'fallback');
  await expect(photo).toBeVisible();
  expect(await photo.evaluate((el) => getComputedStyle(el, '::before').animationName)).toBe('none');
  await expect(page.locator('.folio-title')).toBeVisible();
});

test('rapid scrolling never leaves both sides of a dissolve transparent', async ({ page }) => {
  await page.setViewportSize({ width: 1360, height: 800 });
  for (const [path, step, layer] of [
    ['/', '[data-domain-step]', '[data-plate]'],
    ['/applications/defence-and-security', '.pass-step', '[data-shot]'],
  ]) {
    await page.goto(path);
    await page
      .locator(step)
      .first()
      .evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await expect(page.locator(layer + ' picture[data-image="ready"]')).toHaveCount(
      await page.locator(step).count()
    );
    const result = await page.evaluate(
      async ({ step, layer }) => {
        const steps = document.querySelectorAll(step);
        const frames = Array.from(document.querySelectorAll(layer));
        for (const i of [0, 1, 2, steps.length - 1, 0, 2, 1]) {
          steps[i].scrollIntoView({ block: 'center', behavior: 'instant' });
          for (let k = 0; k < 4; k++) {
            await new Promise(requestAnimationFrame);
            if (
              !frames.some(
                (frame) =>
                  getComputedStyle(frame).opacity === '1' &&
                  frame.querySelector('img')!.naturalWidth > 0 &&
                  frame.getBoundingClientRect().width > 0
              )
            )
              return false;
          }
        }
        return true;
      },
      { step, layer }
    );
    expect(result, path).toBe(true);
  }
});

test('each navigation destination has its own WebP preview and technology and applications have individual share cards', async ({
  page,
  request,
}) => {
  await page.goto('/');
  const images = await page
    .locator('.drawer-thumb')
    .evaluateAll((imgs) => imgs.map((i) => i.getAttribute('src')!));
  expect(new Set(images).size).toBe(images.length);
  for (const src of images) {
    const response = await request.get(src);
    expect(response.headers()['content-type']).toContain('image/webp');
  }
  const links = await page
    .locator('.architecture a,.use-cases a')
    .evaluateAll((els) => els.map((a) => a.getAttribute('href')!));
  expect(links).toHaveLength(8);
  for (const path of [...links, '/technology', '/applications']) {
    const html = await (await request.get(path)).text();
    const slug = path.split('/').at(-1);
    expect(html.match(/property="og:image" content="([^"]+)"/)?.[1]).toContain(
      '/og/' + slug + '.webp'
    );
  }
});
