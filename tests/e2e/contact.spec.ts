import { expect, test } from '@playwright/test';

test.describe('/contact Form, Unconfigured Honesty & Validation', () => {
  test('displays honest unconfigured banner, 4 categories, zero fake emails, and real Zod validation with focus-first-invalid', async ({
    page,
  }) => {
    await page.goto('/contact', { waitUntil: 'networkidle' });

    const bodyText = await page.locator('main').innerText();
    expect(bodyText).not.toMatch(/@inkaa\./i);

    // Unconfigured pre-release notice must be visible
    const statusRegion = page.locator('main [role="status"], main [aria-live="polite"]').first();
    await expect(statusRegion).toBeVisible();
    await expect(statusRegion).toContainText(/not enabled|not configured|pre-release|unavailable/i);

    // 4 category radio options inside a fieldset + legend
    const fieldset = page.locator('main form fieldset').first();
    await expect(fieldset.locator('legend')).toBeVisible();
    for (const category of ['general', 'partnerships', 'media', 'careers']) {
      await expect(fieldset.locator(`input[type="radio"][value="${category}"]`)).toBeVisible();
    }

    // Submit empty form -> must trigger Zod validation errors and focus first invalid input
    const submitBtn = page.locator('main form button[type="submit"]');
    await submitBtn.click();

    const nameInput = page.locator('main form input[name="name"]');
    await expect(nameInput).toHaveAttribute('aria-invalid', 'true');
    const describedById = await nameInput.getAttribute('aria-describedby');
    expect(describedById).toBeTruthy();
    if (describedById) {
      await expect(page.locator(`#${describedById}`)).toBeVisible();
    }

    const activeName = await page.evaluate(
      () => (document.activeElement as HTMLInputElement | null)?.name ?? ''
    );
    expect(activeName).toBe('name');

    // Fill valid values while still unconfigured -> must report honest unavailable notice, never fake success
    await fieldset.locator('input[type="radio"][value="partnerships"]').check();
    await nameInput.fill('Aarav Rao');
    await page.locator('main form input[name="organisation"]').fill('Deccan Robotics Lab');
    await page.locator('main form input[name="email"]').fill('aarav@example.org');
    await page
      .locator('main form textarea[name="message"]')
      .fill('We would like to discuss terrestrial autonomy verification research with INKAA.');

    await submitBtn.click();

    const feedback = page
      .locator('main form [role="status"], main form [role="alert"], main [aria-live]')
      .last();
    await expect(feedback).toContainText(
      /not configured|nothing was sent|unavailable|not enabled/i
    );
    await expect(feedback).not.toContainText(/thank you.*received|message sent successfully/i);
  });

  test('configured mock endpoint handles honeypot suppression, loading/success, 60s rate limit, and non-destructive error recovery', async ({
    page,
  }) => {
    let postCount = 0;
    let releasePost!: () => void;

    await page.route('**/contact', async (route) => {
      if (route.request().method() !== 'GET') {
        await route.continue();
        return;
      }
      const res = await route.fetch();
      const html = await res.text();
      const patched = html.replace(
        'id="contact-form-root"',
        'id="contact-form-root" data-endpoint="/__mock-contact"'
      );
      await route.fulfill({ response: res, body: patched });
    });

    await page.route('**/__mock-contact', async (route) => {
      postCount += 1;
      await new Promise<void>((resolve) => {
        releasePost = resolve;
      });
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ ok: true }),
      });
    });

    await page.goto('/contact', { waitUntil: 'networkidle' });
    await page.evaluate(() => sessionStorage.clear());

    const form = page.locator('main form');
    await form.locator('input[name="name"]').fill('Meera Nair');
    await form.locator('input[name="email"]').fill('meera@example.org');
    await form
      .locator('textarea[name="message"]')
      .fill('Interested in terrestrial autonomy engineering and simulation rigour.');

    // 1. Honeypot filled -> must NOT send POST request
    await form.locator('input[name="website"]').fill('https://spam.example', { force: true });
    await form.locator('button[type="submit"]').click();
    await page.waitForTimeout(150);
    expect(postCount).toBe(0);

    // 2. Clear honeypot -> real POST fires, shows loading ("Sending enquiry…") + disabled submit, then success
    await form.locator('input[name="website"]').fill('', { force: true });
    const submitBtn = form.locator('button[type="submit"]');
    await submitBtn.click();
    await expect.poll(() => postCount).toBe(1);
    await expect(submitBtn).toBeDisabled();
    await expect(submitBtn).toHaveText('Sending enquiry…');

    releasePost?.();
    await expect(page.locator('main form')).toContainText(/sent|submitted|received/i);
    await expect(submitBtn).toBeEnabled();

    // 3. Immediate 2nd submission -> blocked by 60s client rate limit (no 2nd POST)
    await form.locator('input[name="name"]').fill('Meera Nair');
    await form.locator('input[name="email"]').fill('meera@example.org');
    await form
      .locator('textarea[name="message"]')
      .fill('Following up immediately to verify client-side rate limiting.');
    await form.locator('button[type="submit"]').click();
    await page.waitForTimeout(150);
    expect(postCount).toBe(1);
    await expect(page.locator('main form')).toContainText(/wait|seconds|limit|shortly/i);
  });

  test('configured endpoint preserves input values on server error', async ({ page }) => {
    await page.route('**/contact', async (route) => {
      if (route.request().method() !== 'GET') {
        await route.continue();
        return;
      }
      const res = await route.fetch();
      const html = await res.text();
      const patched = html.replace(
        'id="contact-form-root"',
        'id="contact-form-root" data-endpoint="/__mock-contact-error"'
      );
      await route.fulfill({ response: res, body: patched });
    });

    await page.route('**/__mock-contact-error', async (route) => {
      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Upstream unavailable' }),
      });
    });

    await page.goto('/contact', { waitUntil: 'networkidle' });
    await page.evaluate(() => sessionStorage.clear());

    const form = page.locator('main form');
    const messageText = 'Preserved inquiry body during simulated HTTP 500 failure.';
    await form.locator('input[name="name"]').fill('Vikram Sen');
    await form.locator('input[name="email"]').fill('vikram@example.org');
    await form.locator('textarea[name="message"]').fill(messageText);

    await form.locator('button[type="submit"]').click();

    await expect(form).toContainText(/error|unable|try again|unavailable/i);
    await expect(form.locator('input[name="name"]')).toHaveValue('Vikram Sen');
    await expect(form.locator('input[name="email"]')).toHaveValue('vikram@example.org');
    await expect(form.locator('textarea[name="message"]')).toHaveValue(messageText);
  });
});

test('without scripts, enquiry details cannot be submitted through a URL', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  await page.goto('/contact');
  await expect(page.locator('form')).toHaveAttribute('method', 'post');
  await expect(page.locator('button[type=submit]')).toBeDisabled();
  await page.close();
});
