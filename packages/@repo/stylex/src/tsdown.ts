import {RE_NOT_COMPILED, RE_SOURCE, sharedStylexOptions} from '@repo/stylex/options'
import {unpluginFactory} from '@stylexjs/unplugin'
import {type TsdownPlugin} from 'tsdown'

const RE_BARE_CSS_IMPORT = /^import\s*(["'])([^"']+\.css)\1;?[ \t]*\n?/gm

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
  /**
   * Bare CSS imports (`import 'pkg/file.css'`) of packages that ship no Node condition for their
   * stylesheets. They are removed from the emitted chunks and become `@import` rules at the top of
   * the stylesheet instead, which has a Node shim, so `require('sanity')` keeps working in Node.
   */
  hoistCssImports?: RegExp
  /** Statements written before the hoisted `@import` rules, such as an `@layer` order. */
  cssPrelude?: string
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
export function stylexTsdown({
  fileName = 'bundle.css',
  hoistCssImports,
  cssPrelude,
}: StylexTsdownOptions = {}): TsdownPlugin {
  const hoisted = new Set<string>()
  const raw = unpluginFactory(
    {...sharedStylexOptions, dev: false, runtimeInjection: false},
    {framework: 'rolldown'},
  ) as unknown as RawStylexPlugin

  return {
    name: 'repo:stylex',
    buildStart() {
      raw.buildStart()
      hoisted.clear()
    },
    renderChunk(code, chunk, _outputOptions, meta) {
      if (!hoistCssImports) return null
      // The declaration chunks carry the same side-effect imports; they are removed there too, as
      // some of these packages ship no type declarations for their stylesheets
      const isDeclaration = chunk.fileName.endsWith('.d.ts')
      const magicString = meta.magicString
      let changed = false
      for (const match of code.matchAll(RE_BARE_CSS_IMPORT)) {
        const specifier = match[2]
        if (!hoistCssImports.test(specifier)) continue
        if (!isDeclaration) hoisted.add(specifier)
        magicString?.remove(match.index, match.index + match[0].length)
        changed = true
      }
      if (!changed) return null
      return (
        magicString ?? {
          code: code.replace(RE_BARE_CSS_IMPORT, (line, _q, specifier) =>
            hoistCssImports.test(specifier) ? '' : line,
          ),
        }
      )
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
        const imports = [...hoisted].map((specifier) => `@import ${JSON.stringify(specifier)};`)
        if (!css && imports.length === 0) return
        const asset = bundle[fileName]
        const current =
          asset?.type === 'asset'
            ? typeof asset.source === 'string'
              ? asset.source
              : new TextDecoder().decode(asset.source)
            : ''
        // `@import` rules must precede every other rule in the stylesheet
        const source = [imports.length > 0 && cssPrelude, ...imports, current, css]
          .filter(Boolean)
          .join('\n')
        if (asset?.type === 'asset') {
          asset.source = source
          return
        }
        this.emitFile({type: 'asset', fileName, source})
      },
    },
  }
}
