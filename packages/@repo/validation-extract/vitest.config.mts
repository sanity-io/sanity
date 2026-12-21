import path from 'node:path'

import {pandacss} from '@pandacss/vite'
import {defineConfig} from '@repo/test-config/vitest'
import viteReact from '@vitejs/plugin-react'

export default defineConfig({
  test: {
    environment: 'node',
    include: ['test/**/*.test.{ts,mts,mjs}'],
  },
  plugins: [
    pandacss({cwd: path.resolve(import.meta.dirname, '../../sanity'), transform: true}),
    viteReact(),
  ],
})
