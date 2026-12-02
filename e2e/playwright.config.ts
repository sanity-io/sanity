import os from 'node:os'

import {type ChromaticConfig} from '@chromatic-com/playwright'
import {
  defineConfig,
  devices,
  type PlaywrightTestConfig,
  type PlaywrightTestProject,
} from '@playwright/test'
import {loadEnvFiles} from '@repo/utils'

import {findEnv, readBoolEnv, readEnv} from './helpers/envVars'

loadEnvFiles()

// Read environment variables
const CI = readBoolEnv('CI', false)
const HEADLESS = readBoolEnv('HEADLESS', true)
const BASE_URL = findEnv('SANITY_E2E_BASE_URL') || 'http://localhost:3339'
const PROJECT_ID = readEnv('SANITY_E2E_PROJECT_ID')
const TOKEN = readEnv('SANITY_E2E_SESSION_TOKEN')
const E2E_DEBUG = readBoolEnv('SANITY_E2E_DEBUG', false)
const CHROME_120_PATH = findEnv('SANITY_E2E_CHROME_120_PATH')

// Paths
const TESTS_PATH = './tests'
const ARTIFACT_OUTPUT_PATH = './results'

// OS-specific browsers to include
const OS_BROWSERS =
  os.platform() === 'darwin' ? [{name: 'webkit', use: {...devices['Desktop Safari']}}] : []

/**
 * Excludes the GitHub reporter until https://github.com/microsoft/playwright/issues/19817 is resolved, since it creates a lot of noise in our PRs.
 * @param reporters - The reporters config to exclude the github reporter from
 */
function excludeGithub(reporters: PlaywrightTestConfig['reporter']) {
  if (Array.isArray(reporters)) {
    return reporters.filter((reporterDescription) => reporterDescription[0] !== 'github')
  }
  return reporters === 'github' ? undefined : reporters
}

const CHROMIUM_PROJECT: PlaywrightTestProject = {
  name: 'chromium',
  use: {
    ...devices['Desktop Chrome'],
    baseURL: `${BASE_URL}/chromium`,

    permissions: ['clipboard-read', 'clipboard-write'],
    launchOptions: {
      args: ['--disable-gpu', '--disable-software-rasterizer'],
    },
    contextOptions: {
      // chromium-specific permissions
      permissions: ['clipboard-read', 'clipboard-write'],
      reducedMotion: 'reduce',
    },
  },
}

const FIREFOX_PROJECT: PlaywrightTestProject = {
  name: 'firefox',
  use: {
    ...devices['Desktop Firefox'],
    baseURL: `${BASE_URL}/firefox`,

    launchOptions: {
      firefoxUserPrefs: {
        'dom.events.asyncClipboard.readText': true,
        'dom.events.testing.asyncClipboard': true,
      },
    },
    contextOptions: {
      reducedMotion: 'reduce',
    },
  },
}
/**
 * Chrome 120, the last Chrome of 2023, against the studio built for older browsers (see
 * dev/studio-e2e-testing/OLDER_BROWSERS.md). Only listed when `SANITY_E2E_CHROME_120_PATH`
 * points at a Chrome for Testing 120 executable, since Playwright ships current Chromium only.
 */
const CHROME_120_PROJECT: PlaywrightTestProject = {
  ...CHROMIUM_PROJECT,
  name: 'chrome-120',
  use: {
    ...CHROMIUM_PROJECT.use,
    baseURL: `${BASE_URL}/older-browsers`,
    launchOptions: {...CHROMIUM_PROJECT.use?.launchOptions, executablePath: CHROME_120_PATH},
  },
}

/**
 * See https://playwright.dev/docs/test-configuration.
 */
const playwrightConfig: PlaywrightTestConfig<ChromaticConfig> = {
  globalSetup: './globalSetup',
  testDir: TESTS_PATH,
  // Auth tests use a separate config (playwright.auth.config.ts) with their own
  // dev server on port 3340. The CDN tests (playwright.cdn.config.ts) serve their own built
  // bundle and need no studio. Exclude both from the default config.
  testIgnore: ['**/tests/auth/**', '**/tests/cdn/**'],

  /* Maximum time one test can run for. */
  timeout: 60_000,

  fullyParallel: true,

  expect: {
    /**
     * Maximum time expect() should wait for the condition to be met.
     * For example in `await expect(locator).toHaveText();`
     */
    timeout: 30_000,
  },
  /* Folder for test artifacts such as screenshots, videos, traces, etc. */
  outputDir: ARTIFACT_OUTPUT_PATH,

  retries: 2,
  reporter: excludeGithub([['list'], ['blob']]),
  use: {
    // The suite runs against per-PR staging datasets (live timestamps,
    // presence, parallel mutations), so automatic end-of-test Chromatic
    // snapshots would be diff noise. Visual snapshots are opt-in at
    // deterministic moments via `takeChromaticSnapshot` in specs that use the
    // Chromatic-composed fixtures from ./studio-visual-test.
    disableAutoSnapshot: true,
    actionTimeout: 10000,
    trace: 'on-first-retry',
    viewport: {width: 1728, height: 1000},
    storageState: {
      cookies: [],
      origins: [
        {
          origin: BASE_URL,
          localStorage: [
            {
              name: `__studio_auth_token_${PROJECT_ID}`,
              value: JSON.stringify({
                token: TOKEN,
                time: new Date().toISOString(),
              }),
            },
          ],
        },
      ],
    },
    video: 'retain-on-failure',
    baseURL: BASE_URL,
    headless: HEADLESS,
    contextOptions: {reducedMotion: 'reduce'},
  },

  /* Configure projects for major browsers */
  projects: E2E_DEBUG
    ? [CHROMIUM_PROJECT]
    : [
        CHROMIUM_PROJECT,
        FIREFOX_PROJECT,
        ...OS_BROWSERS,
        ...(CHROME_120_PATH ? [CHROME_120_PROJECT] : []),
      ],

  /* Run your local dev server before starting the tests */
  webServer: BASE_URL.includes('.sanity.dev')
    ? undefined
    : {
        /**
         * If it is running in CI just start the production build assuming that studio is already build
         * Locally run the dev server.
         *
         * Run from the studio package with `node --run`, not `pnpm`. pnpm 12.6+
         * (@pnpm/exe) detaches the script into its own process group, so
         * Playwright's teardown kill never reaps the server and the runner
         * hangs. CI against a `.sanity.dev` URL never starts this server.
         */
        command: CI ? 'node --run start' : 'node --run dev',
        cwd: '../dev/studio-e2e-testing',
        port: 3339,
        reuseExistingServer: !CI,
        stdout: 'pipe',
      },
}

export default defineConfig(playwrightConfig)
