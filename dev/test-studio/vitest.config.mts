import {defineConfig} from '@repo/test-config/vitest'

export default defineConfig({
  // The `sanity` sources that the WebMCP demo's tests load contain JSX
  oxc: {jsx: {runtime: 'automatic'}},
  test: {
    // The style widget's corner math and the WebMCP demo: no rendering, plain node environment.
    // The studio and its plugins are otherwise exercised by running it.
    include: ['./plugins/**/*.test.ts'],
    exclude: ['./dist/**', './node_modules/**'],
  },
})
