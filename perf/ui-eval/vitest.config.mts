import {defineConfig} from '@repo/test-config/vitest'

export default defineConfig({
  test: {
    include: ['./**/__tests__/**/*.test.ts'],
    exclude: ['./node_modules/**', './out/**'],
  },
})
