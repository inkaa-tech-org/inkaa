import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const ALL_28_ROUTES = [
  '/',
  '/domains',
  '/domains/land',
  '/domains/sky',
  '/domains/water',
  '/domains/space',
  '/domains/underground',
  '/technology',
  '/technology/autonomy',
  '/technology/robotics',
  '/technology/intelligence',
  '/technology/simulation',
  '/research',
  '/applications',
  '/applications/industrial-logistics',
  '/applications/infrastructure',
  '/applications/emergency-response',
  '/applications/defence-and-security',
  '/company',
  '/company/our-story',
  '/company/principles',
  '/insights',
  '/contact',
  '/privacy',
  '/terms',
  '/accessibility',
  '/security',
  '/404',
];

test.describe('WCAG 2.2 AA Accessibility, Landmarks & Keyboard Navigation', () => {
  for (const route of ALL_28_ROUTES) {
    test(`${route} passes axe-core WCAG 2.2 AA with zero violations and valid heading hierarchy`, async ({
      page,
    }) => {
      await page.goto(route, { waitUntil: 'networkidle' });

      const axeResults = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();

      expect(
        axeResults.violations,
        `Accessibility violations on ${route}: ${JSON.stringify(axeResults.violations, null, 2)}`
      ).toEqual([]);

      // Logical heading hierarchy & single <h1>
      const headingData = await page.evaluate(() => {
        const headings = Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6')).map(
          (el) => ({
            level: Number.parseInt(el.tagName.slice(1), 10),
            text: (el.textContent ?? '').trim(),
          })
        );
        const h1Count = headings.filter((h) => h.level === 1).length;
        return { headings, h1Count };
      });

      expect(headingData.h1Count, `Expected exactly 1 <h1> on ${route}`).toBe(1);
      for (let i = 1; i < headingData.headings.length; i += 1) {
        const prev = headingData.headings[i - 1];
        const curr = headingData.headings[i];
        if (prev && curr) {
          expect(
            curr.level,
            `Skipped heading level on ${route}: h${prev.level} ("${prev.text}") -> h${curr.level} ("${curr.text}")`
          ).toBeLessThanOrEqual(prev.level + 1);
        }
      }
    });
  }

  test('skip link moves focus directly to #main-content via keyboard navigation', async ({
    page,
    browserName,
  }) => {
    await page.goto('/', { waitUntil: 'networkidle' });

    await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
    const skipLink = page.locator('a[href="#main-content"]');
    await expect(skipLink).toBeFocused();

    await page.keyboard.press('Enter');
    const focusedMain = await page.evaluate(() => document.activeElement?.id === 'main-content');
    expect(focusedMain).toBe(true);
  });
});
