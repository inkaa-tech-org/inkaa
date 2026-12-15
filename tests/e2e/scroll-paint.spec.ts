import { expect, test } from '@playwright/test';
import sharp from 'sharp';

for (const width of [1280, 390]) {
  test(`Home keeps the same shade as the incoming photo settles at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.addInitScript(() => sessionStorage.setItem('inkaa:opening', '1'));
    const start = new Date('2026-01-01T00:00:00Z');
    await page.clock.install({ time: start });
    await page.clock.pauseAt(new Date(start.getTime() + 60000));
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    await page.clock.runFor(96);
    const film = page.locator('.film');
    await expect(film.locator('[data-image="ready"]')).toHaveCount(1);
    await page
      .locator('button[data-scene="sky"]')
      .evaluate((button: HTMLButtonElement) => button.click());
    await expect(film.locator('[data-image="ready"]')).toHaveCount(2);

    // The photo itself was opaque in both frames. Check the composited
    // brightness above the headline as the front photo becomes the base.
    const clip = { x: 10, y: 118, width: Math.floor(width * 0.24), height: 120 };
    async function brightness() {
      const png = await page.screenshot({ clip });
      const pixels = await sharp(png).greyscale().raw().toBuffer();
      return pixels.reduce((sum, value) => sum + value, 0) / pixels.length;
    }
    await page.clock.runFor(384);
    const sky = film
      .locator('picture')
      .filter({ has: page.locator('img[src="/scenes/sky.webp"]') });
    const opacity = await sky.evaluate((el) => Number(getComputedStyle(el).opacity));
    expect(opacity).toBeGreaterThan(0.97);
    expect(opacity).toBeLessThan(1);
    const incoming = await brightness();
    await page.clock.runFor(256);
    await expect(film.locator('picture')).toHaveCount(1);
    await expect(sky).toHaveCSS('opacity', '1');
    expect(Math.abs(incoming - (await brightness()))).toBeLessThan(6);
  });
}

for (const [path, step, stack] of [
  ['/', '[data-domain-step]', '.plate-stack'],
  ['/applications/defence-and-security', '.pass-step', '.pass-frames'],
]) {
  test(`${path} reverse dissolve does not flash the previous photo back on top`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.addInitScript(() => sessionStorage.setItem('inkaa:opening', '1'));
    await page.goto(path);
    const steps = page.locator(step);
    const photos = page.locator(stack + ' > div');
    const go = (i: number) =>
      steps.nth(i).evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await go(2);
    await expect(photos.nth(2)).toHaveAttribute('data-layer', 'base');
    await expect(photos.nth(1).locator('picture')).toHaveAttribute('data-image', 'ready');

    // Both sequences move from dark scenery to bright sky on this step.
    // Read the actual artwork below tara, away from the changing text.
    // An opacity check alone misses an old photo painted above the new one.
    const box = (await page.locator(stack).boundingBox())!;
    const clip = {
      x: Math.round(box.x + box.width * (path === '/' ? 0.23 : 0.62)),
      y: Math.round(box.y + box.height * 0.5),
      width: Math.round(box.width * (path === '/' ? 0.47 : 0.23)),
      height: Math.round(box.height * 0.16),
    };
    const sample = async () => {
      const png = await page.screenshot({ clip });
      const pixels = await sharp(png).greyscale().raw().toBuffer();
      return pixels.reduce((sum, value) => sum + value, 0) / pixels.length;
    };
    const dark = await sample();
    await go(1);
    const readings: number[] = [];
    const start = Date.now();
    // Include the frames after the final handoff, when the flash occurred.
    do {
      readings.push(await sample());
    } while (Date.now() - start < 1550);
    await expect(photos.nth(1)).toHaveAttribute('data-layer', 'base');
    await expect(photos.nth(2)).toHaveCSS('opacity', '0');
    expect(readings.at(-1)! - dark).toBeGreaterThan(25);
    let peak = 0;
    for (const value of readings) {
      peak = Math.max(value, peak);
      expect(peak - value, readings.map(Math.round).join(' ')).toBeLessThan(20);
    }
  });
}

test('image cards and the active topic marker keep their layout when highlighted', async ({
  page,
}) => {
  for (const [path, width, selector] of [
    ['/technology', 1360, '.architecture a'],
    ['/applications', 390, '.use-cases a'],
    ['/domains/sky', 1360, '.field-index a'],
  ] as const) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    const links = page.locator(selector);
    await expect(links.first()).toBeAttached();
    const moved = await links.evaluateAll((links) =>
      links
        .filter((node) => {
          const link = node as HTMLAnchorElement;
          const index = link.closest('.field-index');
          const measure = () => {
            // Resolve the state change and sample the final layout without a timer.
            for (const a of link.getAnimations()) if (a instanceof CSSTransition) a.finish();
            return [
              link.offsetHeight,
              link.querySelector('picture')?.offsetHeight,
              link.parentElement!.offsetHeight,
            ].join('/');
          };
          const before = measure();
          if (index) link.setAttribute('aria-current', 'location');
          else link.focus({ preventScroll: true });
          const after = measure();
          if (index) link.removeAttribute('aria-current');
          else link.blur();
          return before !== after;
        })
        .map((link) => link.getAttribute('href'))
    );
    expect(moved, path).toEqual([]);
  }
});

for (const width of [390, 1440]) {
  test(`/domains keeps the five photo frames stable during reversals at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/domains');
    const cards = page.locator('.atlas a');
    await expect(cards).toHaveCount(5);
    await expect(page.locator('.atlas picture[data-image="ready"]')).toHaveCount(5);
    const failures = await cards.evaluateAll(async (links) => {
      const failures = new Set<string>();
      const pictures = links.map((link) => link.querySelector('picture')!);
      const photos = pictures.map((picture) => picture.querySelector('img')!);
      const layers = photos.map((img) => getComputedStyle(img).willChange);
      const positions = new Set<string>();
      for (const i of [0, 2, 4, 1, 3, 2, 0]) {
        links[i].scrollIntoView({ block: 'center', behavior: 'instant' });
        for (let frame = 0; frame < 5; frame++) {
          await new Promise(requestAnimationFrame);
          positions.add(getComputedStyle(photos[0]).transform);
          links.forEach((link, j) => {
            const box = link.getBoundingClientRect();
            if (box.bottom <= 0 || box.top >= innerHeight) return;
            const picture = pictures[j];
            const clip = picture.getBoundingClientRect();
            const img = photos[j];
            const r = img.getBoundingClientRect();
            const css = getComputedStyle(img);
            if (Math.abs(clip.top - box.top) > 0.1 || Math.abs(clip.height - box.height) > 0.1)
              failures.add('moving clip');
            if (
              r.top > box.top ||
              r.bottom < box.bottom ||
              r.left > box.left ||
              r.right < box.right
            )
              failures.add('uncovered image edge');
            if (!img.naturalWidth || css.opacity !== '1' || css.visibility !== 'visible')
              failures.add('missing photo');
            if (css.willChange !== layers[j]) failures.add('swapped layer');
          });
        }
      }
      if (CSS.supports('animation-timeline: view()') && positions.size < 2)
        failures.add('no parallax');
      return [...failures];
    });
    expect(failures).toEqual([]);
  });

  test(`/domains returns to the same hero, Land and Sky photos at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/domains');
    await expect(page.locator('.compass [data-image="ready"]')).toHaveCount(5);
    await expect(page.locator('.atlas [data-image="ready"]')).toHaveCount(5);
    // Exclude the independently moving character when comparing the actual
    // photo pixels. The chapter particles remain visible.
    await page.evaluate(async () => {
      await document.fonts.ready;
      document.querySelector<HTMLElement>('.companion')!.style.visibility = 'hidden';
      await Promise.all(
        document
          .querySelector('h1')!
          .getAnimations()
          .map((a) => a.finished)
      );
    });
    const stops = await page
      .locator('.atlas a')
      .evaluateAll((cards) => [
        0,
        ...cards.slice(0, 3).map((card) => Math.round(card.getBoundingClientRect().top + scrollY)),
      ]);
    const go = (y: number) =>
      page.evaluate(async (top) => {
        window.scrollTo({ top, behavior: 'instant' });
        await new Promise(requestAnimationFrame);
        await new Promise(requestAnimationFrame);
      }, y);
    const sample = async () => {
      const image = await page.screenshot({ clip: { x: 0, y: 116, width, height: 272 } });
      return sharp(image).greyscale().raw().toBuffer();
    };
    const original: Buffer[] = [];
    for (const stop of stops.slice(0, 3)) {
      await go(stop);
      original.push(await sample());
    }
    await go(stops[3]);
    for (const index of [2, 1, 0]) {
      await go(stops[index]);
      const current = await sample();
      const before = original[index];
      let changed = 0;
      for (let i = 0; i < before.length; i++) {
        if (Math.abs(current[i] - before[i]) > 12) changed++;
      }
      expect(changed / before.length, ['hero', 'Land', 'Sky'][index]).toBeLessThan(0.01);
    }
  });
}
