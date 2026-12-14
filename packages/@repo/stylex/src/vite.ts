import {unpluginFactory} from '@stylexjs/unplugin'
import {createVitePlugin} from 'unplugin'

import {RE_NOT_COMPILED, RE_SOURCE, sharedStylexOptions} from './options.ts'

/**
 * StyleX for the Vite apps that resolve `sanity` to its sources (the `monorepo` export condition):
 * the dev studios under `sanity dev`, Storybook and the Vitest suites. The rules are injected at
 * runtime, which works under every one of them (including `sanity dev`'s full-bundle mode, whose
 * HTML StyleX's dev stylesheet link cannot reach). The published package compiles them into
 * `bundle.css` instead (`@repo/stylex/tsdown`), so runtime injection never ships.
 */
// No return type: `vite` resolves to one copy for an app and to another for the plugins (two
// peer variants in the lockfile), whose `Plugin` types are not interchangeable
export function sanityStylex() {
  const plugin = createVitePlugin((_options: undefined, meta) => {
    const raw = unpluginFactory(
      {...sharedStylexOptions, dev: true, runtimeInjection: true, devMode: 'off'},
      meta,
    )
    const {transform, ...rest} = raw
    // The id filter below replaces it
    Reflect.deleteProperty(rest, 'transformInclude')
    return {
      ...rest,
      name: 'repo:stylex',
      // `devMode: 'off'` turns the stock plugin off under `vite serve`; this one stays on and only
      // skips StyleX's dev stylesheet and HMR channel, which runtime injection makes redundant
      apply: undefined,
      transform: {
        filter: {id: {include: RE_SOURCE, exclude: RE_NOT_COMPILED}},
        handler: transform as Extract<typeof transform, (...args: never[]) => unknown>,
      },
    }
  })
  return [plugin(undefined)].flat()
}
