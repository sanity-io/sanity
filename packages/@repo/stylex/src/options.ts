import {fileURLToPath} from 'node:url'

import {type UserOptions} from '@stylexjs/unplugin'

const REPO_ROOT = fileURLToPath(new URL('../../../../', import.meta.url))

/** The cascade layer order the studio declares first: see `layers.css`. */
export const CASCADE_LAYER_ORDER = '@layer reset, sui, astryx-base, astryx-theme;'

/** Module ids StyleX compiles: the JS and TS sources, including Vite ids with a query (`?v=…`). */
export const RE_SOURCE = /\.[cm]?[jt]sx?(\?|$)/

/**
 * Module ids StyleX must not compile. Astryx ships its components prebuilt (their CSS is
 * `@astryxdesign/core/astryx.css`) but its `dist` still imports `@stylexjs/stylex`, so the
 * compiler would otherwise pick it up. Only the repository's own sources are compiled.
 */
export const RE_NOT_COMPILED = /[\\/]node_modules[\\/]/

/** Options every StyleX compile in the repository shares, so class and variable names match. */
export const sharedStylexOptions: Partial<UserOptions> = {
  importSources: ['@stylexjs/stylex'],
  // `defineVars` files (`*.stylex.ts`) are hashed by their path relative to this root, so the
  // library build and the apps that compile the sources agree on variable names
  unstable_moduleResolution: {type: 'commonJS', rootDir: REPO_ROOT},
  // Studio CSS stays outside cascade layers: unlayered rules beat Astryx's `astryx-base` and
  // `astryx-theme` layers, which is how studio-own styles override Astryx components
  useCSSLayers: false,
}
