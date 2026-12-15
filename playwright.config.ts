import { defineConfig } from '@playwright/test';

const port = Number(process.env.PREVIEW_PORT ?? 4681);
const baseURL = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  // Keep local browser and canvas workloads from starving animation frames.
  workers: process.env.CI ? 4 : 1,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'reports/playwright-report' }]],
  outputDir: 'reports/test-results',
  use: {
    baseURL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { browserName: 'chromium' },
    },
    {
      name: 'webkit',
      use: { browserName: 'webkit' },
    },
  ],
  webServer: {
    command: 'node scripts/preview-server.mjs',
    url: baseURL,
    reuseExistingServer: false,
    timeout: 30_000,
    env: {
      PREVIEW_PORT: String(port),
    },
  },
});
