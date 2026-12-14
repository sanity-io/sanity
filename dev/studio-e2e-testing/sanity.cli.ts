import {studioStylex} from '@repo/stylex/vite'
import {loadEnvFiles} from '@repo/utils'
import {defineCliConfig} from 'sanity/cli'
import {mergeConfig} from 'vite'

import {olderBrowsers} from './olderBrowsers'

loadEnvFiles()

export default defineCliConfig({
  api: {
    projectId: process.env.SANITY_E2E_PROJECT_ID,
    dataset: process.env.SANITY_E2E_DATASET,
  },
  // Part of the older browsers setup, like the `vite` option below
  deployment: {autoUpdates: false},
  // React Compiler on `oxc-transform-react` (no babel), see dev/test-studio/sanity.cli.ts
  reactCompiler: {transform: 'oxc', target: '19'},
  // The setup the "older browsers" help page documents (OLDER_BROWSERS.md), so every e2e run
  // tests it, including the runs in browsers released before 2024
  vite: (config) =>
    olderBrowsers(
      mergeConfig(config, {
        // `sanity-test-studio` sources use StyleX, which `bundle.css` of the built package does not cover
        plugins: [...studioStylex()],
        define: {
          'process.env.SANITY_E2E_PROJECT_ID': JSON.stringify(process.env.SANITY_E2E_PROJECT_ID),
          'process.env.SANITY_E2E_DATASET': JSON.stringify(process.env.SANITY_E2E_DATASET),
          'process.env.SANITY_E2E_DATASET_CHROMIUM': JSON.stringify(
            process.env.SANITY_E2E_DATASET_CHROMIUM,
          ),
          'process.env.SANITY_E2E_DATASET_FIREFOX': JSON.stringify(
            process.env.SANITY_E2E_DATASET_FIREFOX,
          ),
          'process.env.SANITY_E2E_DATASET_OLDER_BROWSERS': JSON.stringify(
            process.env.SANITY_E2E_DATASET_OLDER_BROWSERS,
          ),
        },
        // Allows running React Profiler and better debugging
        resolve: {alias: {'react-dom/client': require.resolve('react-dom/profiling')}},
        build: {
          sourcemap: true,
          rolldownOptions: {
            output: {
              // Disabling `mangle` (while keeping compression and whitespace removal) ensures that
              // the React DevTools components inspector has readable component names.
              // This overrides the `build.minify: 'oxc'` default set by `sanity build`, replacing
              // `esbuild: {minifyIdentifiers: false}` which the rolldown-powered Vite silently ignores.
              minify: {compress: true, mangle: false, codegen: true},
            },
          },
        },
      }),
    ),
})
