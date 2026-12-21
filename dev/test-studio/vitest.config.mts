import {defineConfig} from '@repo/test-config/vitest'

export default defineConfig({
  test: {
    // Pure modules in a plain node environment: the style widget's corner math, and the server
    // validation bundle and Functions. The studio is otherwise exercised by running it.
    include: ['./plugins/**/*.test.ts', './serverValidation/**/*.test.ts'],
    exclude: ['./dist/**', './node_modules/**'],
  },
})
