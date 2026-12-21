import {defineConfig} from '@repo/test-config/vitest'

export default defineConfig({
  oxc: {
    jsx: {
      runtime: 'automatic',
    },
  },
})
