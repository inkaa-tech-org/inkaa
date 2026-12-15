import { test, expect } from '@playwright/test';

for (const mode of ['worker', 'fallback']) {
  test(`scrolling to the globe and terrain paints both canvases in ${mode} mode`, async ({
    page,
  }) => {
    if (mode === 'fallback') {
      await page.addInitScript(() => {
        Object.defineProperty(window, 'OffscreenCanvas', { value: undefined });
      });
    }
    const messages: string[] = [];
    page.on('worker', (worker) => {
      if (worker.url().includes('illustration.worker')) messages.push(worker.url());
    });
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto('/');
    const supported = await page.evaluate(() => !!window.OffscreenCanvas && !!window.Worker);
    for (const selector of ['[data-cloud]', '[data-terrain] canvas']) {
      const canvas = page.locator(selector);
      await canvas
        .locator('..')
        .evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
      await expect(canvas).toBeVisible();
      await expect
        .poll(() =>
          canvas.evaluate((node: HTMLCanvasElement) => {
            const { width, height } = node;
            const pixels = node.getContext('2d')!.getImageData(0, 0, width, height).data;
            for (let i = 3; i < pixels.length; i += 64) if (pixels[i]) return true;
            return false;
          })
        )
        .toBe(true);
    }
    await page.locator('[data-view=right]').click();
    await expect(page.locator('[data-terrain] output')).toHaveText('075° / 29°');
    if (supported) expect(messages.length).toBeGreaterThan(0);
    else expect(messages.length).toBe(0);
    expect(errors).toEqual([]);
  });
}

test('terrain stays drawn if the worker fails after its first frame', async ({ page }) => {
  await page.addInitScript(() => {
    window.Worker = class extends Worker {
      frames = 0;

      postMessage(
        message: { kind?: string },
        options?: StructuredSerializeOptions | Transferable[]
      ) {
        if (message.kind === 'terrain' && ++this.frames === 2) {
          document.documentElement.dataset.workerFailed = 'true';
          queueMicrotask(() => this.dispatchEvent(new MessageEvent('message', { data: null })));
          return;
        }
        if (Array.isArray(options)) super.postMessage(message, options);
        else super.postMessage(message, options);
      }
    };
  });
  await page.goto('/research');
  const terrain = page.locator('[data-terrain]');
  await terrain.scrollIntoViewIfNeeded();
  const canvas = terrain.locator('canvas');
  await expect(canvas).toBeVisible();
  const coverage = () =>
    canvas.evaluate((node: HTMLCanvasElement) => {
      const pixels = node.getContext('2d')!.getImageData(0, 0, node.width, node.height).data;
      let count = 0;
      for (let i = 3; i < pixels.length; i += 64) if (pixels[i]) count++;
      return count;
    });
  const initial = await coverage();
  expect(initial).toBeGreaterThan(100);
  await terrain.locator('[data-view=right]').click();
  await expect(terrain.locator('output')).toHaveText('075° / 29°');
  await expect(page.locator('html')).toHaveAttribute('data-worker-failed', 'true');
  expect(await coverage()).toBeGreaterThan(initial / 2);
});

test('Home releases blocking input below the slides and captures one gesture on return', async ({
  page,
  browserName,
}) => {
  await page.setViewportSize({ width: 1360, height: 800 });
  await page.goto('/');
  const hero = page.locator('.hero');
  await expect(hero).toHaveClass(/pinned/);
  await page
    .locator('#domains')
    .evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await expect(hero).not.toBeInViewport();
  if (browserName === 'chromium') {
    // A no-op listener can still force Chrome to wait on the main thread.
    const devtools = await page.context().newCDPSession(page);
    const { result } = await devtools.send('Runtime.evaluate', { expression: 'window' });
    await expect
      .poll(async () => {
        const { listeners } = await devtools.send('DOMDebugger.getEventListeners', {
          objectId: result.objectId!,
        });
        return listeners.filter((l) => !l.passive && ['wheel', 'touchmove'].includes(l.type));
      })
      .toHaveLength(0);
    await devtools.detach();
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect(page.locator('.companion')).toHaveAttribute('data-flight', 'land');
  const handled = await page.evaluate(() =>
    [12, 320, 160, 45].map(
      (deltaY) => !window.dispatchEvent(new WheelEvent('wheel', { deltaY, cancelable: true }))
    )
  );
  expect(handled).toEqual([true, true, true, true]);
  await expect(hero).toHaveAttribute('data-scene', 'sky');
});

test('mobile terrain activation preserves the page height and the sections below it', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const terrain = page.locator('[data-terrain]');
  const controls = terrain.locator('.terrain-controls');
  await expect(controls).toBeHidden();
  const layout = () =>
    page
      .locator('.use-cases')
      .evaluate((el) => [
        Math.round(el.getBoundingClientRect().top + scrollY),
        document.documentElement.scrollHeight,
      ]);
  const before = await layout();
  await terrain.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await expect(controls).toBeVisible();
  await expect(terrain.locator('output')).toHaveText('045° / 29°');
  expect(await layout()).toEqual(before);
});
