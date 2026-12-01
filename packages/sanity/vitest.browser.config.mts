import {chromaticPlugin} from '@chromatic-com/vitest/plugin'
import {sanityPandaCss} from '@repo/pandacss/vite'
import viteReact from '@vitejs/plugin-react'
import {playwright} from '@vitest/browser-playwright'
import {defaultClientConditions, defineConfig} from 'vite'

import {holdRequests, readFileAsBase64, releaseRequests} from './test/browser/commands'

const ALL_BROWSERS = ['chromium', 'firefox', 'webkit'] as const

// Chromatic visual regression. The @chromatic-com/vitest plugin is always
// registered so that `configure()` / `takeSnapshot()` from
// '@chromatic-com/vitest' work in any test file (`takeSnapshot()` throws in a
// chromium test the plugin is not registered for; both are no-ops on firefox
// and webkit). Capturing is opt-in: with CHROMATIC=1 the plugin archives each
// test's end state while the suite runs, for upload to the "sanity studio
// vitest" Chromatic project via `chromatic --vitest` (see
// .github/workflows/chromatic.yml). This is the visual snapshot source for the
// browser tests — their harness components live inside the test files and
// are not re-exported as Storybook stories. Without the flag no automatic
// snapshots are taken, no TurboSnap stats are written, the plugin's reporter
// stays quiet and Chromatic's anonymous telemetry is off; only an explicit
// `takeSnapshot()` still writes an archive (gitignored, never uploaded).
// Chromatic re-renders archives in its own standardized cloud browser, so
// capture runs are chromium-only — capturing from firefox/webkit would only
// multiply identical archives.
const chromaticEnabled = Boolean(process.env.CHROMATIC)
if (!chromaticEnabled) {
  // Read by the plugin when it is constructed below.
  process.env.CHROMATIC_DISABLE_TELEMETRY ??= '1'
}

// CI runs each browser on its own runners (browser-tests.yml) to avoid
// contention, and splits the files across them with `--shard`. Set
// SANITY_VITEST_BROWSER to a single browser name to run only that instance;
// unset runs all three (the default for local runs) — except for Chromatic
// capture runs, which default to chromium.
const selectedBrowser =
  process.env.SANITY_VITEST_BROWSER ?? (chromaticEnabled ? 'chromium' : undefined)
const browsers = selectedBrowser
  ? ALL_BROWSERS.filter((name) => name === selectedBrowser)
  : ALL_BROWSERS

if (selectedBrowser && browsers.length === 0) {
  throw new Error(
    `Invalid SANITY_VITEST_BROWSER="${selectedBrowser}". Expected one of: ${ALL_BROWSERS.join(', ')}`,
  )
}

if (chromaticEnabled && selectedBrowser !== 'chromium') {
  throw new Error(
    `CHROMATIC=1 captures archives from chromium only; unset SANITY_VITEST_BROWSER or set it to "chromium" (got "${selectedBrowser}").`,
  )
}

export default defineConfig({
  plugins: [
    // Panda CSS for the `.css.ts` modules of this package (panda.config.ts): the `css()` calls
    // are rewritten to class names and the generated CSS fills `@repo/pandacss/panda.css`, which
    // test/setup/browser.ts loads — without Panda's cascade layers, like the published
    // `bundle.css`
    ...sanityPandaCss(),
    // `compiler` runs React Compiler through `oxc-transform-react`, in the same native pass
    // as the TypeScript/JSX transform (no babel in the pipeline)
    viteReact({compiler: {target: '19'}}),
    chromaticPlugin({
      // Every test's end state is a snapshot on capture runs; tests opt out
      // with `configure({disableAutoSnapshot: true})`.
      disableAutoSnapshot: !chromaticEnabled,
      // `turboSnap` writes `preview-stats.json` (the Vite module graph per
      // test file) next to the archives. The upload in chromatic.yml runs with
      // `--only-changed`, which requires that file once Chromatic unlocks
      // TurboSnap for the project — without it the CLI fails the upload rather
      // than falling back to a full build.
      turboSnap: chromaticEnabled,
      // Outside capture runs, skip the per-test wait for fonts and network idle
      // that only matters for archiving resources.
      ...(chromaticEnabled
        ? {
            // Content-box crops change height when a portal menu opens or a
            // line of text wraps; viewport crops keep the frame at the test's
            // viewport and include portaled overlays. That is 1280×900 (see
            // `browser.viewport`) unless the test set its own — the toolbar
            // collapse tests archive at 350×500 / 800×1000 on purpose; the
            // setup's `afterEach` restores the default only after the archive.
            cropToViewport: true,
            // Do not add a post-test delay: 1000ms was long enough for hover
            // tooltips, primary-button fills, and Floating UI to drift after
            // settleChromaticEndState. Layout waits belong in that helper.
            delay: 0,
            pauseAnimationAtEnd: true,
            prefersReducedMotion: 'reduce',
          }
        : {resourceArchiveTimeout: 0}),
      reporter: chromaticEnabled,
    }),
  ],
  resolve: {
    conditions: ['monorepo', ...defaultClientConditions],
    dedupe: ['react', 'react-dom', 'sanity', 'styled-components'],
  },
  test: {
    name: 'sanity-browser',
    include: ['./src/**/*.browser.test.{ts,tsx}'],
    // Chromatic and the React test setup both register `afterEach` hooks:
    // Chromatic captures the automatic snapshot, then the test setup unmounts
    // the rendered tree. Vitest's default is `stack` (after-hooks run in
    // reverse registration order); the Chromatic plugin adapts to either by
    // appending its setup file under `stack` and prepending it under `list`,
    // and only warns under `parallel`. `list` is set explicitly so the order
    // is stated here rather than inferred, and so that `afterEach` hooks
    // registered inside a test file (clipboard restores, spies) also run after
    // the archive instead of before it.
    sequence: {hooks: 'list'},
    // Browser tests are slower and flakier than jsdom tests, especially on
    // WebKit/Firefox on a loaded CI runner. Give
    // them generous timeouts and retry once (the old Playwright CT setup used
    // `retries: 1`). Chromatic capture runs must not retry: a failed attempt
    // still runs the plugin's `afterEach` archive, and the retry archives again
    // as `Snapshot #1 (2)` (seen as an ADDED story on Vitest Chromatic builds).
    testTimeout: 30_000,
    retry: chromaticEnabled ? 0 : 1,
    // Element matchers (`expect.element(...).toBeVisible()`, `expect.poll`)
    // retry until this timeout; the default (~1s) is too tight for a loaded
    // CI runner.
    expect: {poll: {timeout: 10_000}},
    browser: {
      enabled: true,
      // On Linux, Chromium keeps a shared-memory file descriptor open for every module
      // revalidated with a `304`, and only a garbage collection releases them. Each test file
      // loads the module graph into a fresh iframe, so a page that goes a few files without a
      // collection reaches ~16k descriptors and its renderer exits, which Vitest reports as
      // "Browser connection was closed". Vitest collects garbage after a file only when the
      // temp directory has less free space than `VITEST_CHROMIUM_GC_DISK_THRESHOLD_GB`, and the
      // files are sparse, so the `test:browser` script sets the threshold high enough for it to
      // collect after every file (https://issues.chromium.org/issues/530892387). Running
      // `vitest -c vitest.browser.config.mts` directly skips it.
      provider: playwright({
        launchOptions: {
          firefoxUserPrefs: {
            // Vitest turns this on so that `vi.mock` can add import maps after modules have
            // loaded, but Firefox's implementation, which is off by default, aborts the content
            // process (`MOZ_RELEASE_ASSERT(!ModuleIsLinked(module))`) when an import map
            // arrives after a speculatively preloaded module was linked. Vitest reports that as
            // "The firefox page crashed", usually within a minute of starting. With the
            // preference off, Vitest mocks by intercepting requests instead, which costs a
            // revalidation of the module graph in every test file.
            'dom.multiple_import_maps.enabled': false,
          },
        },
      }),
      headless: true,
      commands: {holdRequests, readFileAsBase64, releaseRequests},
      // Vitest 5 made `getByText`/`getByRole({name})`/`getByLabelText`/... match the full,
      // case-sensitive string by default. The suite was written against the substring,
      // case-insensitive matching of Vitest 4 (e.g. `getByText('Lorem:Lore')`,
      // `getByRole('button', {name: 'body'})`), so keep that default; tests that need a
      // full-string match pass `{exact: true}` explicitly.
      locators: {exact: false},
      // Desktop viewport so the Portable Text toolbar renders all buttons
      // instead of collapsing them into an overflow menu (matches the old
      // Playwright "Desktop" device presets).
      viewport: {width: 1280, height: 900},
      instances: browsers.map((browser) => ({browser})),
    },
    // `idleCallback.ts` routes `requestIdleCallback` through a timer (headless
    // Chromium fires it only after a frame, so idle-gated validation can stall
    // on a page that paints nothing); it is its own entry, ahead of the rest,
    // so that it runs before any module binds the native function.
    setupFiles: ['./test/setup/idleCallback.ts', './test/setup/browser.ts'],
    deps: {
      optimizer: {
        client: {
          // Pre-bundle the Chromatic test helpers so that the first test file
          // to import `configure()`/`takeSnapshot()` cannot trigger a mid-run
          // dependency re-optimization, which reloads the browser page and
          // fails the file with "Vitest failed to find the current suite".
          include: ['@chromatic-com/vitest'],
        },
      },
    },
    typecheck: {
      enabled: true,
      ignoreSourceErrors: true,
    },
  },
})
