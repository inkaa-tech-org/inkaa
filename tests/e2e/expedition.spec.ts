import { test, expect } from '@playwright/test';

test('one wheel burst advances one scene, with equipment and a native exit', async ({ page }) => {
  await page.setViewportSize({ width: 1360, height: 800 });
  await page.goto('/', { waitUntil: 'networkidle' });
  const hero = page.locator('.hero');
  const bot = page.locator('.companion');
  const step = await hero.evaluate((el) => (el.clientHeight - innerHeight) / 4);
  await expect(bot).toHaveAttribute('data-flight', 'land');
  await expect(bot.locator('svg')).toHaveCSS('animation-name', 'touchdown');
  const burst = async (dir: number) => {
    await page.evaluate((dir) => {
      for (const d of [2, 7, 215, 925, 521, 125, 70, 28, 14, 2]) {
        const unhandled = window.dispatchEvent(
          new WheelEvent('wheel', { deltaY: d * dir, cancelable: true })
        );
        if (unhandled) throw new Error('lost the gesture');
      }
    }, dir);
  };
  const scenes = ['land', 'sky', 'water', 'space', 'underground'];
  let previous = 0;
  for (const i of [1, 2, 1, 2, 3, 4]) {
    await burst(i - previous);
    previous = i;
    await expect(hero).toHaveAttribute('data-scene', scenes[i]);
    await expect(hero.locator('.film picture')).toHaveCount(1);
    await expect(bot).toHaveAttribute('data-flight', scenes[i]);
    await expect(bot.locator('.' + scenes[i] + '-kit').first()).toHaveCSS('opacity', '1');
    expect(await page.evaluate(() => scrollY)).toBeCloseTo(step * i, 0);
  }
  await page.mouse.move(440, 450);
  await page.mouse.wheel(0, 360);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(step * 4 + 20);
  await expect(bot).not.toHaveAttribute('data-flight');
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), step * 4);
  await page.keyboard.press('ArrowUp');
  await expect(hero).toHaveAttribute('data-scene', 'space');
  await expect(bot.locator('.space-kit').first()).toBeVisible();
});

test('swiping across the mascot commits once per finger contact', async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
  try {
    await page.goto('/', { waitUntil: 'networkidle' });
    const bot = page.locator('.companion');
    for (const [dx, dy, expected] of [
      [0, -1, 'sky'],
      [-1, 0, 'water'],
      [0, 1, 'sky'],
      [1, 0, 'land'],
    ] as const) {
      await bot.evaluate(
        (el, [dx, dy]) => {
          function send(name: string, n: number) {
            const event = new Event(name, { bubbles: true, cancelable: true });
            Object.defineProperty(event, 'touches', {
              value: n === -1 ? [] : [{ clientX: 195 + dx * n, clientY: 420 + dy * n }],
            });
            el.dispatchEvent(event);
          }
          send('touchstart', 0);
          for (const n of [4, 36, 70, 130, 175]) send('touchmove', n);
          send('touchend', -1);
        },
        [dx, dy]
      );
      await expect(bot).toHaveAttribute('data-flight', expected);
      await expect(page.locator('.film picture')).toHaveCount(1);
    }
    await bot.tap();
    await expect(bot).toHaveAttribute('data-expression', 'love');
  } finally {
    await page.close();
  }
});

test('distinct rapid flicks can overtake an unfinished animation without reversing', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1360, height: 800 });
  await page.goto('/', { waitUntil: 'networkidle' });
  const hero = page.locator('.hero');
  const stops = await hero.evaluate((el) => {
    const history: string[] = [];
    new MutationObserver(() => history.push(el.dataset.scene!)).observe(el, {
      attributes: true,
      attributeFilter: ['data-scene'],
    });
    const step = (el.clientHeight - innerHeight) / 4;
    const offsets: number[] = [];
    for (let i = 0; i < 4; i++) {
      // No pause between a decayed pulse and the next flick.
      for (const deltaY of [3, 11, 29, 68, 35, 20, 8, 3, 1])
        window.dispatchEvent(new WheelEvent('wheel', { deltaY, cancelable: true }));
      offsets.push(Math.round(scrollY / step));
    }
    return new Promise<{ offsets: number[]; history: string[] }>((resolve) => {
      function check() {
        if (el.dataset.scene === 'underground' && el.querySelectorAll('.film picture').length === 1)
          resolve({ offsets, history });
        else requestAnimationFrame(check);
      }
      requestAnimationFrame(check);
      setTimeout(() => resolve({ offsets, history }), 3500);
    });
  });
  expect(stops.offsets).toEqual([1, 2, 3, 4]);
  expect(stops.history.at(-1)).toEqual('underground');
  const scenes = ['land', 'sky', 'water', 'space', 'underground'];
  const indices = stops.history.map((scene) => scenes.indexOf(scene));
  expect(indices).toEqual([...indices].sort((a, b) => a - b));
  await page.mouse.move(420, 340);
  await page.mouse.wheel(0, -120);
  await page.waitForTimeout(42);
  await page.mouse.wheel(0, -120);
  await expect(hero).toHaveAttribute('data-scene', 'water');
  await expect(hero.locator('.film picture')).toHaveCount(1);
  await expect(page.locator('.companion')).toHaveAttribute('data-flight', 'water');
});
test('Defence and Security leads the application list and menus', async ({ page }) => {
  const priority = '/applications/defence-and-security';
  await page.goto('/');
  await expect(
    page.locator('[data-nav-panel="applications"] a[href^="/applications/"]').first()
  ).toHaveAttribute('href', priority);
  await expect(
    page.locator('#mobile-nav-drawer a[href^="/applications/"]').first()
  ).toHaveAttribute('href', priority);
  await expect(page.locator('.use-cases a').first()).toHaveAttribute('href', priority);
  await expect(page.locator('.use-cases a').nth(1)).toContainText('Moving material');
  await page.goto('/applications');
  await expect(page.locator('.use-cases a').first()).toHaveAttribute('href', priority);
});

test('one long gesture stays on one slide through repeated deltas, pauses and acceleration', async ({
  page,
}) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  const hero = page.locator('.hero');
  const stops = await hero.evaluate((el) => {
    const step = (el.clientHeight - innerHeight) / 4;
    const results = new Set<number>();
    // A backlog of continuous input sampled before the current frame.
    let time = performance.now() - 6000;
    for (let n = 0; n < 8; n++) {
      // Repeat a pulse for several seconds, including large equal wheel values,
      // a diagonal turn, a momentary reversal, and movement over the header.
      for (const delta of [11, 120, 120, 250, 430, 12, 1, 82, -3, 24, 140]) {
        const event = new WheelEvent('wheel', {
          bubbles: true,
          cancelable: true,
          deltaY: delta,
          deltaX: delta === 82 ? 95 : 0,
        });
        time += delta === 120 ? 158 : delta === 1 ? 92 : 18;
        Object.defineProperty(event, 'timeStamp', { value: time });
        (n % 2 ? document.querySelector('header')! : el).dispatchEvent(event);
        if (!event.defaultPrevented) throw new Error('Wheel tail escaped into native scrolling');
        results.add(Math.round(scrollY / step));
      }
    }
    return [...results];
  });
  expect(stops).toEqual([1]);
  await expect(hero).toHaveAttribute('data-scene', 'sky');
  await expect(hero.locator('.film picture')).toHaveCount(1);
  await expect(page.locator('.companion')).toHaveAttribute('data-flight', 'sky');
});

test('a small first scroll moves the artwork synchronously and a reversal responds immediately', async ({
  page,
}) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  const hero = page.locator('.hero');
  const result = await hero.evaluate((el) => {
    const title = el.querySelector('h1')!;
    const stop = (el.clientHeight - innerHeight) / 4;
    const send = (deltaY: number) =>
      window.dispatchEvent(new WheelEvent('wheel', { deltaY, cancelable: true }));
    const initial = title.style.transform;
    send(1);
    const started = title.style.transform;
    const first = Math.round(scrollY / stop);
    send(27);
    send(140);
    const held = Math.round(scrollY / stop);
    send(-16);
    return {
      first,
      held,
      final: Math.round(scrollY / stop),
      moved: initial !== started,
      redirected: started !== title.style.transform,
    };
  });
  expect(result).toEqual({ first: 1, held: 1, final: 0, moved: true, redirected: true });
  await expect(hero.locator('.film picture')).toHaveCount(1);
});
