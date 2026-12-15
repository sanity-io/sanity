import {defineConfig, mergeConfig, type ConfigEnv, type UserConfigExport} from 'vite'

import bundleConfig from '../../../package.bundle'

/**
 * The config of the CDN bundle (`package.bundle.ts`), written to the directory `BUNDLE_OUT_DIR`
 * names instead of `dist`, so a test can build it without replacing the package's own build.
 */
export default defineConfig(async (env: ConfigEnv) => {
  const base = typeof bundleConfig === 'function' ? await bundleConfig(env) : await bundleConfig
  return mergeConfig(base, {
    build: {rolldownOptions: {output: {dir: process.env.BUNDLE_OUT_DIR}}},
  } satisfies UserConfigExport)
})
