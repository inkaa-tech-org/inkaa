import { expect, test } from '@playwright/test';

test.describe('Homepage 7 Scenes, WebGL, Reduced Motion, No-JS & Scroll Restoration', () => {
  test('renders all 7 scenes, 5 domains, Horizon flare reveal, and homepage-only WebGL canvas + SVG fallback', async ({
    page,
  }) => {
    const errors: string[] = [];
    const consoleErrors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });

    await page.goto('/', { waitUntil: 'networkidle' });

    // Homepage-only shared WebGL canvas & static SVG fallback
    await expect(page.locator('canvas[data-horizon-canvas][aria-hidden="true"]')).toHaveCount(1);
    await expect(page.locator('main svg[aria-hidden="true"]').first()).toBeVisible();

    // Below-the-fold [data-reveal="up"] elements must keep opacity >= 0.99 on initial load (before scrolling)
    const belowFoldRevealOpacities = await page.evaluate(() =>
      Array.from(document.querySelectorAll<HTMLElement>('[data-reveal="up"]'))
        .filter((el) => el.getBoundingClientRect().top >= window.innerHeight * 0.95)
        .map((el) => ({
          tag: el.tagName,
          text: (el.textContent ?? '').trim().slice(0, 40),
          opacity: Number.parseFloat(getComputedStyle(el).opacity),
        }))
    );
    expect(belowFoldRevealOpacities.length).toBeGreaterThan(0);
    for (const item of belowFoldRevealOpacities) {
      expect(
        item.opacity,
        `Below-the-fold [data-reveal="up"] (${item.tag}: "${item.text}") opacity degraded to ${item.opacity}`
      ).toBeGreaterThanOrEqual(0.99);
    }

    const mainText = (await page.locator('main').textContent())?.replace(/\s+/g, ' ') ?? '';
    expect(mainText).toContain('Beyond the horizon.');
    expect(mainText).not.toContain('ఇంకా');
    expect(mainText).toContain('Our work begins on land.');
    expect(mainText).toContain('Five domains. One intelligence.');
    expect(mainText).toContain('Beyond human limits.');

    for (const domainLabel of ['LAND', 'SKY', 'WATER', 'SPACE', 'UNDERGROUND']) {
      expect(mainText.toUpperCase()).toContain(domainLabel);
    }

    // Exactly 7 distinct sections inside <main>
    const sectionCount = await page.locator('main > section').count();
    expect(sectionCount).toBe(7);

    // WebGL starts after paint without waiting for interaction.
    const supportsWebGL = await page.evaluate(() => {
      const testCanvas = document.createElement('canvas');
      return Boolean(testCanvas.getContext('webgl2'));
    });

    if (supportsWebGL) await expect(page.locator('canvas[data-horizon-ready=true]')).toHaveCount(1);
    await page.evaluate(() => {
      window.scrollTo(0, 240);
      window.dispatchEvent(new Event('scroll'));
    });
    await page.keyboard.press('ArrowDown');

    if (supportsWebGL) {
      await expect(
        page.locator('canvas[data-horizon-canvas][data-horizon-ready="true"]')
      ).toHaveCount(1, { timeout: 5000 });
    } else {
      await expect(page.locator('main svg[aria-hidden="true"]').first()).toBeVisible();
    }

    // Interior route must NOT mount the homepage WebGL canvas
    await page.goto('/domains/land', { waitUntil: 'networkidle' });
    await expect(page.locator('canvas[data-horizon-canvas]')).toHaveCount(0);

    expect(errors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test('prefers-reduced-motion: reduce keeps all homepage scenes immediately legible with zero errors', async ({
    page,
  }) => {
    const errors: string[] = [];
    const consoleErrors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/', { waitUntil: 'networkidle' });

    const sections = page.locator('main > section');
    const count = await sections.count();
    expect(count).toBe(7);

    for (let i = 0; i < count; i += 1) {
      const section = sections.nth(i);
      await section.scrollIntoViewIfNeeded();
      await expect(section).toBeVisible();
      const opacity = await section.evaluate((el) =>
        Number.parseFloat(getComputedStyle(el).opacity)
      );
      expect(opacity).toBeGreaterThan(0.9);
    }

    expect(errors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test('falls back cleanly to static SVG backdrop when WebGL getContext returns null', async ({
    page,
  }) => {
    const errors: string[] = [];
    const consoleErrors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });

    await page.addInitScript(() => {
      Object.defineProperty(HTMLCanvasElement.prototype, 'transferControlToOffscreen', {
        value: undefined,
      });
      HTMLCanvasElement.prototype.getContext = () => null;
    });

    await page.goto('/', { waitUntil: 'networkidle' });
    await page.evaluate(() => {
      window.scrollTo(0, 240);
      window.dispatchEvent(new Event('scroll'));
    });
    await page.keyboard.press('ArrowDown');
    await page.waitForTimeout(300);

    await expect(page.locator('main svg[aria-hidden="true"]').first()).toBeVisible();
    await expect(
      page.locator('canvas[data-horizon-canvas][data-horizon-ready="true"]')
    ).toHaveCount(0);

    expect(errors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test('javaScriptEnabled: false preserves full content readability and navigation', async ({
    browser,
  }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();

    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const mainText = (await page.locator('main').textContent())?.replace(/\s+/g, ' ') ?? '';
    expect(mainText).toContain('Beyond the horizon.');
    expect(mainText).not.toContain('ఇంకా');
    expect(mainText).toContain('Our work begins on land.');
    expect(mainText).toContain('Five domains. One intelligence.');
    expect(mainText).toContain('Beyond human limits.');

    const sections = page.locator('main > section');
    const count = await sections.count();
    expect(count).toBe(7);

    for (let i = 0; i < count; i += 1) {
      const opacity = await sections
        .nth(i)
        .evaluate((el) => Number.parseFloat(getComputedStyle(el).opacity));
      expect(opacity).toBeGreaterThan(0.9);
    }

    // Static fallback SVG remains visible without JS
    await expect(page.locator('main svg[aria-hidden="true"]').first()).toBeVisible();

    // Primary navigation links work without JS
    await page.locator('header a[href="/domains"]').first().click();
    await expect(page).toHaveURL(/\/domains$/);
    await expect(page.locator('main h1')).toBeVisible();

    await context.close();
  });

  test('browser back/forward scroll restoration preserves scroll position', async ({ page }) => {
    const errors: string[] = [];
    const consoleErrors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/', { waitUntil: 'networkidle' });

    const link = page.locator('main a[href="/domains/land"]').first();
    await link.scrollIntoViewIfNeeded();
    await page.waitForTimeout(200);

    const scrollBeforeNav = await page.evaluate(() => window.scrollY);
    expect(scrollBeforeNav).toBeGreaterThan(200);

    // Capture the actual click position in the departing document.
    await link.evaluate((el) =>
      el.addEventListener(
        'click',
        () => {
          sessionStorage.setItem('test:departure', String(scrollY));
        },
        { once: true }
      )
    );
    await link.click();
    await expect(page).toHaveURL(/\/domains\/land$/);
    await page.waitForLoadState('networkidle');

    await page.goBack({ waitUntil: 'networkidle' });
    await expect(page.locator('main .hero')).toBeVisible();
    const departure = await page.evaluate(() => Number(sessionStorage.getItem('test:departure')));
    expect(departure).toBeGreaterThan(100);
    await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(departure, 0);
    expect(errors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });
});

test('device preferences, scrolling in both directions and responsive artwork', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('.domain .plate')).toHaveCount(5);
  await expect(page.locator('[data-horizon-ready=true]')).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(page.locator('.plate-stack .plate')).toHaveCount(5);
  for (const name of ['land', 'sky', 'water', 'space', 'underground', 'water', 'land']) {
    await page
      .locator('[data-domain-step="' + name + '"]')
      .evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await expect(page.locator('.plate-stack .selected')).toHaveAttribute('data-plate', name);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator('.domain .plate')).toHaveCount(5);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('[data-horizon-ready=true]')).toHaveCount(0);
  await expect(page.locator('.motion-control')).toHaveCount(0);
});

test('opening scenes load in both directions and respect device preferences', async ({ page }) => {
  await page.goto('/');
  const hero = page.locator('.hero');
  const choose = async (label: string, scene: string) => {
    await page.getByRole('button', { name: label, exact: true }).click();
    await expect(hero).toHaveAttribute('data-scene', scene);
    await expect(hero.locator('.film picture')).toHaveCount(1);
    await expect(hero.locator('.film img')).toHaveJSProperty('complete', true);
    await expect(hero.locator('.film img')).toHaveAttribute('src', '/scenes/' + scene + '.webp');
    await expect(hero.locator('button[aria-pressed=true][data-scene]')).toHaveAttribute(
      'data-scene',
      scene
    );
  };
  await expect(page.locator('#introduction')).toHaveCSS('background-color', 'rgb(244, 242, 236)');
  await expect(hero.locator('h1')).toHaveCSS('color', 'rgb(244, 242, 236)');
  await choose('Show Space', 'space');
  await choose('Next scene', 'underground');
  await choose('Next scene', 'land');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 844 });
  await choose('Previous scene', 'underground');
  await expect(hero.locator('.film img')).toHaveJSProperty(
    'currentSrc',
    new URL('/scenes/underground-sm.webp', page.url()).href
  );
  await expect(hero).not.toHaveClass(/playing/);
});

test('scroll carries one interactive mascot through five panoramas and back', async ({ page }) => {
  await page.setViewportSize({ width: 1360, height: 800 });
  await page.goto('/', { waitUntil: 'networkidle' });
  const hero = page.locator('.hero');
  const mascot = page.getByRole('button', { name: 'Play with tara, the INKAA mascot' });
  await expect(hero).toHaveClass(/pinned/);
  await expect(mascot).toHaveCount(1);
  await expect(mascot.locator('svg')).toBeVisible();
  await expect(page.locator('.scope svg, .scope i, .scope .instrument, .lab circle')).toHaveCount(
    0
  );
  await expect(page.locator('.scope picture')).toHaveCount(5);
  await expect(page.locator('.lab .relief')).toHaveCount(1);
  const distance = await hero.evaluate((el) => (el.clientHeight - innerHeight) / 4);
  expect(distance).toBeGreaterThan(100);
  const states = [
    ['land', 'hello'],
    ['sky', 'joy'],
    ['water', 'awe'],
    ['space', 'stars'],
    ['underground', 'sleep'],
  ];
  for (const i of [0, 1, 2, 3, 4, 2, 0]) {
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), i * distance);
    await expect(hero).toHaveAttribute('data-scene', states[i][0]);
    await expect(mascot).toHaveAttribute('data-expression', states[i][1]);
    await expect(hero.locator('.film picture')).toHaveCount(1);
    expect(
      await page.locator('.panorama').evaluate((el) => el.getBoundingClientRect().top)
    ).toBeCloseTo(0, 0);
  }
  await mascot.press('Enter');
  await expect(mascot).toHaveAttribute('data-expression', 'love');
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect(page.locator('footer .estuary')).toHaveClass(/reflected/);
  await expect(page.locator('footer [data-reflection]')).toBeVisible();
  await page.locator('footer .return').click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
});
test('touch triggers reactions on the same mascot without a motion menu', async ({ browser }) => {
  const page = await browser.newPage({ hasTouch: true, viewport: { width: 390, height: 844 } });
  try {
    await page.goto('/', { waitUntil: 'networkidle' });
    const mascot = page.locator('.companion');
    await expect(page.locator('.motion-control')).toHaveCount(0);
    await mascot.tap();
    await expect(mascot).toHaveAttribute('data-expression', 'love');
    await page.waitForTimeout(700);
    await mascot.tap();
    await expect(mascot).toHaveAttribute('data-expression', 'dizzy');
    await expect(mascot).toHaveAttribute('data-expression', 'hello');
  } finally {
    await page.close();
  }
});

test('mascot remains above the page during transitions, including narrow layouts', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/', { waitUntil: 'networkidle' });
  for (const section of [
    '.panorama',
    '.world',
    '[data-domain-step="sky"]',
    '.architecture',
    '.lab',
    '.use-cases',
    '.closing',
    '.shore',
  ]) {
    if (section !== '.panorama')
      await page
        .locator(section)
        .evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await expect
      .poll(() =>
        page.locator('.companion').evaluate((el) => {
          const rect = el.getBoundingClientRect();
          const x = rect.left + rect.width / 2,
            y = rect.top + rect.height / 2;
          return (
            getComputedStyle(el).opacity === '1' && el.contains(document.elementFromPoint(x, y))
          );
        })
      )
      .toBe(true);
  }
});
