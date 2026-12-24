import {defineConfig} from '@repo/test-config/vitest'

import {outlinedSchemaPlugin} from './serverValidation/outlinedSchemaPlugin'

export default defineConfig({
  plugins: [outlinedSchemaPlugin()],
  test: {
    // Pure modules in a plain node environment: the style widget's corner math, and the server
    // validation bundle and Functions. The studio is otherwise exercised by running it.
    include: ['./plugins/**/*.test.ts', './serverValidation/**/*.test.ts'],
    exclude: ['./dist/**', './node_modules/**'],
  },
})
