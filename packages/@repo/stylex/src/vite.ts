import {createRequire} from 'node:module'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

import {
  CASCADE_LAYER_ORDER,
  RE_NOT_COMPILED,
  RE_SOURCE,
  sharedStylexOptions,
} from '@repo/stylex/options'
import {unpluginFactory} from '@stylexjs/unplugin'
import {createVitePlugin} from 'unplugin'
import {type Plugin} from 'vite'

/** The stylesheet that declares the studio's cascade layer order (`@repo/stylex/layers.css`). */
const LAYERS_CSS = fileURLToPath(new URL('./layers.css', import.meta.url))
/** The entry `sanity dev` and `sanity build` write for a studio. */
const RE_STUDIO_RUNTIME_ENTRY = /[\\/]\.sanity[\\/]runtime[\\/]app\.js$/

export interface SanityStylexOptions {
  /**
   * Module ids of the app entry to import the cascade layer order from (`layers.css`), for apps
   * whose entry is not theirs to edit (a studio's `.sanity/runtime/app.js`, see `studioStylex()`).
   * Apps that own their entry import `@repo/stylex/layers.css` first instead.
   */
  entry?: RegExp
}

/**
 * StyleX for the Vite apps that resolve `sanity` to its sources (the `monorepo` export condition):
 * the dev studios under `sanity dev`, Storybook and the Vitest suites. The rules are injected at
 * runtime, which works under every one of them (including `sanity dev`'s full-bundle mode, whose
 * HTML StyleX's dev stylesheet link cannot reach). The published package compiles them into
 * `bundle.css` instead (`@repo/stylex/tsdown`), so runtime injection never ships.
 */
// No return type: `vite` resolves to one copy for an app and to another for the plugins (two
// peer variants in the lockfile), whose `Plugin` types are not interchangeable
export function sanityStylex({entry}: SanityStylexOptions = {}) {
  const layersImport: Plugin | undefined = entry && {
    name: 'repo:stylex-layers-import',
    transform: {
      filter: {id: entry},
      handler: (code) => ({code: `import ${JSON.stringify(LAYERS_CSS)}\n${code}`, map: null}),
    },
  }
  const plugin = createVitePlugin((_options: undefined, meta) => {
    const raw = unpluginFactory(
      {...sharedStylexOptions, dev: false, runtimeInjection: true, devMode: 'off'},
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
      vite: {
        // The runtime-injected rules import these. Found only after the first transform, they would
        // make Vite's dependency optimizer reload the page mid-run, which breaks Vitest browser runs
        config: (config: {root?: string}) => ({
          optimizeDeps: {include: resolvableRuntimeDeps(config.root ?? process.cwd())},
        }),
      },
      transform: {
        filter: {id: {include: RE_SOURCE, exclude: RE_NOT_COMPILED}},
        handler: transform as Extract<typeof transform, (...args: never[]) => unknown>,
      },
    }
  })
  return [plugin(undefined), ...(layersImport ? [layersImport] : [])].flat()
}

/**
 * `sanityStylex()` for a studio's `sanity.cli.ts`: also imports the cascade layer order from the
 * runtime entry `sanity dev` writes, which a studio has no other way to add an import to.
 */
export function studioStylex() {
  return sanityStylex({entry: RE_STUDIO_RUNTIME_ENTRY})
}

/**
 * StyleX for a Vite library build of the `sanity` sources (the module CDN bundle,
 * `@repo/package.bundle`): rules are compiled, not injected at runtime, and appended in place to
 * the build's CSS asset, whose fixed name (`index.css`) the module server serves. StyleX's stock
 * Vite plugin re-emits that asset under a content hash, so only its transform is reused.
 */
export function sanityStylexBuild() {
  const plugin = createVitePlugin((_options: undefined, meta) => {
    const raw = unpluginFactory({...sharedStylexOptions, dev: false, runtimeInjection: false}, meta)
    const collectCss = (raw as unknown as {__stylexCollectCss: () => string}).__stylexCollectCss
    const {transform, buildStart} = raw
    return {
      name: 'repo:stylex-build',
      enforce: 'pre' as const,
      buildStart,
      transform: {
        filter: {id: {include: RE_SOURCE, exclude: RE_NOT_COMPILED}},
        handler: transform as Extract<typeof transform, (...args: never[]) => unknown>,
      },
      vite: {
        apply: 'build' as const,
        generateBundle: {
          order: 'post' as const,
          handler(
            _options: unknown,
            bundle: Record<string, {type: string; fileName: string; source?: string | Uint8Array}>,
          ) {
            const css = collectCss()
            const asset = Object.values(bundle).find(
              (item) => item.type === 'asset' && item.fileName.endsWith('.css'),
            )
            if (!asset) {
              throw new Error('StyleX found no CSS asset to append its rules to')
            }
            const current =
              typeof asset.source === 'string'
                ? asset.source
                : new TextDecoder().decode(asset.source)
            // The layer order goes first, before any stylesheet in the asset names a layer
            asset.source = [CASCADE_LAYER_ORDER, current, css].filter(Boolean).join('\n')
          },
        },
      },
    }
  })
  return [plugin(undefined)].flat()
}

const RUNTIME_DEPS = ['@stylexjs/stylex', '@stylexjs/stylex/lib/stylex-inject']

function resolvableRuntimeDeps(root: string): string[] {
  const require = createRequire(path.join(path.resolve(root), 'package.json'))
  return RUNTIME_DEPS.filter((id) => {
    try {
      require.resolve(id)
      return true
    } catch {
      return false
    }
  })
}
