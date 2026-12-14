import {unpluginFactory} from '@stylexjs/unplugin'
import {type TsdownPlugin} from 'tsdown'

import {RE_NOT_COMPILED, RE_SOURCE, sharedStylexOptions} from './options.ts'

interface RawStylexPlugin {
  buildStart: () => void
  transform: (
    this: unknown,
    code: string,
    id: string,
  ) => Promise<{code: string; map: unknown} | null>
  __stylexCollectCss: () => string
}

export interface StylexTsdownOptions {
  /** The stylesheet the compiled rules are appended to. It is emitted when no other plugin did. */
  fileName?: string
}

/**
 * Compiles the `stylex.create()` and `stylex.defineVars()` calls of a package's sources in its
 * tsdown build and appends the generated CSS to the package stylesheet (`bundle.css`), the one the
 * entries already import and `package.json` already exports.
 *
 * `@stylexjs/unplugin`'s own Rollup and Rolldown adapters re-emit the stylesheet under a content
 * hash, which would break the fixed `sanity/bundle.css` export, so only its transform is reused.
 * List this plugin after the Panda CSS plugin: it appends in `generateBundle`, after Panda has
 * emitted the stylesheet.
 */
export function stylexTsdown({fileName = 'bundle.css'}: StylexTsdownOptions = {}): TsdownPlugin {
  const raw = unpluginFactory(
    {...sharedStylexOptions, dev: false, runtimeInjection: false},
    {framework: 'rolldown'},
  ) as unknown as RawStylexPlugin

  return {
    name: 'repo:stylex',
    buildStart() {
      raw.buildStart()
    },
    transform: {
      filter: {id: {include: RE_SOURCE, exclude: RE_NOT_COMPILED}},
      handler(code, id) {
        return raw.transform.call(this, code, id) as never
      },
    },
    generateBundle: {
      order: 'post',
      handler(_outputOptions, bundle) {
        const hasCode = Object.values(bundle).some(
          (item) => item.type === 'chunk' && !item.fileName.endsWith('.d.ts'),
        )
        if (!hasCode) return
        const css = raw.__stylexCollectCss()
        if (!css) return
        const asset = bundle[fileName]
        if (asset?.type === 'asset') {
          const current =
            typeof asset.source === 'string' ? asset.source : new TextDecoder().decode(asset.source)
          asset.source = `${current}\n${css}`
          return
        }
        this.emitFile({type: 'asset', fileName, source: css})
      },
    },
  }
}
