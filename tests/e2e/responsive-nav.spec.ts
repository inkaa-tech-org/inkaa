import { expect, test } from '@playwright/test';

const TEN_REQUIRED_VIEWPORTS = [
  { width: 320, height: 568 },
  { width: 375, height: 812 },
  { width: 390, height: 844 },
  { width: 430, height: 932 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1280, height: 800 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
  { width: 2560, height: 1440 },
] as const;

const REPRESENTATIVE_ROUTES = ['/', '/domains/land', '/technology', '/contact'];

test.describe('Responsive Layout, Brand Marks & Accessible Navigation', () => {
  for (const vp of TEN_REQUIRED_VIEWPORTS) {
    test(`zero horizontal overflow and compliant logo sizing at ${vp.width}x${vp.height}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });

      for (const route of REPRESENTATIVE_ROUTES) {
        await page.goto(route, { waitUntil: 'networkidle' });

        const overflow = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
        }));
        expect(
          overflow.scrollWidth,
          `Horizontal overflow on ${route} at ${vp.width}x${vp.height}`
        ).toBeLessThanOrEqual(overflow.innerWidth);

        // Header horizontal brand logo must remain >= 180 CSS px wide
        const headerLogo = page
          .locator('header a[href="/"] svg:visible, header a[href="/"] img:visible')
          .first();
        await expect(headerLogo).toBeVisible();
        const logoBox = await headerLogo.boundingBox();
        expect(logoBox, `Header brand logo missing box on ${route}`).not.toBeNull();
        if (logoBox) {
          expect(
            logoBox.width,
            `Header logo < 180px on ${route} at ${vp.width}`
          ).toBeGreaterThanOrEqual(179.5);
        }
      }

      // Check standalone icon symbols on / have >= 24px diameter
      await page.goto('/', { waitUntil: 'networkidle' });
      const standaloneIcons = page.locator(
        'svg[viewBox="0 0 161.384 161.600"], img[src*="inkaa-icon-"]'
      );
      const iconCount = await standaloneIcons.count();
      for (let i = 0; i < iconCount; i += 1) {
        const icon = standaloneIcons.nth(i);
        if (await icon.isVisible()) {
          const box = await icon.boundingBox();
          if (box) {
            expect(box.width).toBeGreaterThanOrEqual(24);
            expect(box.height).toBeGreaterThanOrEqual(24);
          }
        }
      }
    });
  }

  test('desktop header exposes required links, editorial dropdown toggles cleanly, and Escape dismisses it', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/', { waitUntil: 'networkidle' });

    const header = page.locator('header').first();
    for (const label of [
      'Domains',
      'Technology',
      'Research',
      'Applications',
      'Company',
      'Insights',
      'Contact',
    ]) {
      await expect(header.getByText(label, { exact: false }).first()).toBeVisible();
    }

    // Open Domains editorial menu via button trigger
    const domainsTrigger = header.locator('button[aria-controls="desktop-panel-domains"]');
    await expect(domainsTrigger).toHaveCount(1);
    await expect(domainsTrigger).toHaveAttribute('aria-expanded', 'false');

    const controlledId = await domainsTrigger.getAttribute('aria-controls');
    expect(controlledId).toBeTruthy();

    await domainsTrigger.click();
    await expect(domainsTrigger).toHaveAttribute('aria-expanded', 'true');

    if (controlledId) {
      const panel = page.locator(`#${controlledId}`);
      await expect(panel).toBeVisible();
      await expect(panel.locator('a[href="/domains/land"]')).toBeVisible();

      await page.keyboard.press('Escape');
      await expect(domainsTrigger).toHaveAttribute('aria-expanded', 'false');
      await expect(panel).toBeHidden();
      await expect(domainsTrigger).toBeFocused();
    }
  });

  test('mobile drawer satisfies >= 44px hit target, inert background, Tab focus trap, Escape close, and focus restoration', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/', { waitUntil: 'networkidle' });

    const menuButton = page.locator('header button[aria-controls="mobile-nav-drawer"]');
    await expect(menuButton).toBeVisible();

    const btnBox = await menuButton.boundingBox();
    expect(btnBox).not.toBeNull();
    if (btnBox) {
      expect(btnBox.width).toBeGreaterThanOrEqual(44);
      expect(btnBox.height).toBeGreaterThanOrEqual(44);
    }

    await menuButton.focus();
    await menuButton.click();
    await expect(menuButton).toHaveAttribute('aria-expanded', 'true');

    const drawer = page.locator('#mobile-nav-drawer');
    await expect(drawer).toBeVisible();

    // Background main & footer should be inert while drawer is open
    await expect(page.locator('main')).toHaveAttribute('inert', '');
    await expect(page.locator('footer')).toHaveAttribute('inert', '');

    // Tab and Shift+Tab must keep focus trapped inside the drawer (or header controls tied to it)
    const isFocusInsideDrawerOrToggle = () =>
      page.evaluate(() => {
        const active = document.activeElement;
        const drawerEl = document.getElementById('mobile-nav-drawer');
        const toggleEl = document.querySelector('button[aria-controls="mobile-nav-drawer"]');
        return Boolean(
          active && ((drawerEl && drawerEl.contains(active)) || (toggleEl && toggleEl === active))
        );
      });

    for (let step = 0; step < 12; step += 1) {
      await page.keyboard.press('Tab');
      expect(await isFocusInsideDrawerOrToggle()).toBe(true);
    }

    for (let step = 0; step < 4; step += 1) {
      await page.keyboard.press('Shift+Tab');
      expect(await isFocusInsideDrawerOrToggle()).toBe(true);
    }

    await page.keyboard.press('Escape');
    await expect(menuButton).toHaveAttribute('aria-expanded', 'false');
    await expect(drawer).toBeHidden();
    await expect(page.locator('main')).not.toHaveAttribute('inert', '');

    // Focus must return to the menu toggle button
    const restoredToToggle = await page.evaluate(() => {
      const toggleEl = document.querySelector('button[aria-controls="mobile-nav-drawer"]');
      return document.activeElement === toggleEl;
    });
    expect(restoredToToggle).toBe(true);
  });

  test('header adapts between dark and light surface sections on scroll', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/', { waitUntil: 'networkidle' });

    const header = page.locator('header').first();
    await expect(header).toHaveAttribute('data-surface', 'dark');

    // Scroll to the first light section below the opening horizon
    const lightSection = page.locator('main [data-surface="light"]').first();
    await lightSection.scrollIntoViewIfNeeded();
    await page.evaluate(() => {
      const el = document.querySelector('main [data-surface="light"]');
      if (el) {
        const top = el.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top: top + 120, behavior: 'instant' });
      }
    });
    await page.waitForTimeout(200);

    await expect(header).toHaveAttribute('data-surface', 'light');
  });
});
