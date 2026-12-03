import {createDefaultConfig} from '@repo/package.bundle'
import sanityPkg from 'sanity/package.json' with {type: 'json'}
import {defineConfig, mergeConfig} from 'vite'

import pkg from './package.json' with {type: 'json'}

export default defineConfig(() => {
  const {version} = pkg
  const {browserslist} = sanityPkg
  return mergeConfig(createDefaultConfig({version, browserslist, styles: 'css-modules'}), {
    build: {
      lib: {
        entry: {
          index: './src/index.ts',
        },
      },
    },
  })
})
