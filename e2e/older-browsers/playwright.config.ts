import {defineConfig, devices} from '@playwright/test'

/**
 * Smoke tests for the browsers of dev/studio-e2e-testing/OLDER_BROWSERS.md that the current
 * Playwright cannot drive: it only drives the Firefox and WebKit builds of its own release. This
 * package pins Playwright 1.41.2, whose builds are Firefox 121.0 and a WebKit trunk build from
 * January 2024. The `chrome-120` project of the main config covers Chrome.
 */

const BASE_URL = process.env.SANITY_E2E_BASE_URL || 'http://localhost:3339'
const PROJECT_ID = process.env.SANITY_E2E_PROJECT_ID
const TOKEN = process.env.SANITY_E2E_SESSION_TOKEN

export default defineConfig({
  testDir: './tests',
  timeout: 90_000,
  expect: {timeout: 30_000},
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  outputDir: './results',
  reporter: process.env.CI ? [['list'], ['html', {open: 'never'}]] : [['list']],
  use: {
    baseURL: BASE_URL,
    actionTimeout: 10_000,
    trace: 'on-first-retry',
    video: 'retain-on-failure',
    viewport: {width: 1728, height: 1000},
    contextOptions: {reducedMotion: 'reduce'},
    storageState: {
      cookies: [],
      origins: [
        {
          origin: BASE_URL,
          localStorage: [
            {
              name: `__studio_auth_token_${PROJECT_ID}`,
              value: JSON.stringify({token: TOKEN, time: new Date().toISOString()}),
            },
          ],
        },
      ],
    },
  },
  projects: [
    {name: 'firefox-121', use: {...devices['Desktop Firefox']}},
    {name: 'webkit-2024-01', use: {...devices['Desktop Safari']}},
  ],
})
