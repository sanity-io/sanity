import path from 'node:path'

import {pandacss} from '@pandacss/vite'
import {defineConfig} from '@repo/test-config/vitest'
import viteReact from '@vitejs/plugin-react'

export default defineConfig({
  test: {
    environment: 'node',
    include: ['test/**/*.test.ts'],
    typecheck: {
      enabled: true,
      include: ['test/**/*.test-d.ts'],
      // `sanity` resolves to its source, which only type-checks with its own typings; the test files
      // and everything in this package are checked
      ignoreSourceErrors: true,
    },
  },
  plugins: [
    // The Studio side of the parity tests imports `sanity`, whose Panda CSS calls need transforming
    pandacss({cwd: path.resolve(import.meta.dirname, '../../sanity'), transform: true}),
    viteReact(),
  ],
})
