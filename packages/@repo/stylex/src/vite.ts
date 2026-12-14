import stylex from '@stylexjs/unplugin/vite'
import {type Plugin} from 'vite'

import {STYLEX_OPTIONS} from './options.ts'

/** The entry `sanity dev` and `sanity build` write for a studio. */
const RE_STUDIO_RUNTIME_ENTRY = /[\\/]\.sanity[\\/]runtime[\\/]app\.js$/

export interface SanityStylexOptions {
  /**
   * Module ids of the app entry that loads the dev stylesheet runtime (`virtual:stylex:runtime`),
   * for apps whose HTML does not go through Vite's `transformIndexHtml`, such as a studio's
   * `.sanity/runtime/app.js`.
   */
  entry?: RegExp
  /**
   * Inserts each module's rules with `<style>` tags when it is evaluated, instead of collecting
   * them into one stylesheet. For Storybook and the browser test suite, whose HTML StyleX cannot
   * reach and whose output is never measured.
   */
  runtimeInjection?: boolean
}

/**
 * Compiles the StyleX in the `sanity` package's sources (and in the theme package's `.stylex.ts`
 * files) for the Vite apps that resolve the package to its sources: the dev studios, Storybook,
 * the vitest suites and the CDN bundle. The published package does the same in its tsdown build,
 * which appends the CSS to `sanity/bundle.css`.
 */
// No return type: `vite` resolves to one copy for an app and to another for the plugins (two
// peer variants in the lockfile), whose `Plugin` types are not interchangeable
export function sanityStylex({entry, runtimeInjection = false}: SanityStylexOptions = {}) {
  const runtimeImport: Plugin | undefined = entry && {
    name: 'repo:stylex-runtime-import',
    apply: 'serve',
    transform: {
      filter: {id: entry},
      handler: (code) => ({code: `import 'virtual:stylex:runtime'\n${code}`, map: null}),
    },
  }
  const plugin: Plugin = stylex({
    ...STYLEX_OPTIONS,
    runtimeInjection,
    // `sanity/bundle.css` (the built package) or the Panda stylesheet of the CDN bundle
    cssInjectionTarget: (fileName: string) =>
      /(^|\/)(bundle|panda|index)(-[\w-]+)?\.css$/.test(fileName),
  })
  if (runtimeImport) {
    // Its `/@id/virtual:stylex:runtime` script tag 404s in Vite's bundled dev mode, which the test
    // studio uses; the entry import loads the same runtime in both modes
    plugin.transformIndexHtml = undefined
  }
  return [plugin, ...(runtimeImport ? [runtimeImport] : [])]
}

/** `sanityStylex()` for a studio's `sanity.cli.ts`. */
export function studioStylex() {
  return sanityStylex({entry: RE_STUDIO_RUNTIME_ENTRY})
}
