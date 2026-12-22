import {defineConfig} from '@repo/test-config/vitest'

export default defineConfig({
  test: {
    // Unit tests for the reporters, the flake-report tooling, the spec helpers and the older
    // browsers help page. Playwright specs live in tests/*.spec.ts and run through
    // `playwright test`, never vitest.
    include: [
      './reporters/**/*.test.ts',
      './scripts/**/*.test.ts',
      './helpers/**/*.test.ts',
      './older-browsers/*.test.ts',
    ],
    exclude: ['./node_modules/**', './results/**', './tests/**'],
  },
})
