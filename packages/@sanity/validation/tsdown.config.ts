import {defineConfig} from '@repo/tsdown.config'

export default defineConfig({
  entry: [
    './src/index.ts',
    './src/_internal.ts',
    './src/build.ts',
    './src/functions.ts',
    './src/on-demand.ts',
  ],
})
