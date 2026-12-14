import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'

import {type UserOptions} from '@stylexjs/unplugin'
import browserslist from 'browserslist'
import {browserslistToTargets} from 'lightningcss'

/**
 * `defineVars` and `createTheme` hash their variable names from the defining file's path relative
 * to this root, so every build that compiles StyleX (the `sanity` library build, the CDN bundle, the
 * dev studios, Storybook and Vitest) must use the same one to agree on the names.
 */
export const REPO_ROOT = fileURLToPath(new URL('../../../../', import.meta.url))

const {browserslist: SANITY_BROWSERSLIST} = JSON.parse(
  readFileSync(new URL('../../../sanity/package.json', import.meta.url), 'utf8'),
) as {browserslist: string[]}

/** The StyleX compiler options every build shares. */
export const STYLEX_OPTIONS = {
  unstable_moduleResolution: {type: 'commonJS', rootDir: REPO_ROOT},
  // The plugin lowers its CSS for the browserslist of the directory it runs in, which falls back to
  // browserslist's defaults in an app without one. Those lower the theme's `light-dark()` colours to
  // `--lightningcss-light` variables that only Lightning CSS's own `color-scheme` output sets.
  lightningcssOptions: {targets: browserslistToTargets(browserslist(SANITY_BROWSERSLIST))},
} satisfies Partial<UserOptions>
