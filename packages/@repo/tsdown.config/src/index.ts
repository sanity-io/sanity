import fs from 'node:fs'
import path from 'node:path'
import {cwd} from 'node:process'

import {lightningCssTargets, readPackageBrowserslist} from '@repo/browser-targets'
import {defineConfig as defineTsdownConfig, type PackageOptions} from '@sanity/tsdown-config'
import {type TsdownPlugin, type UserConfig} from 'tsdown'

/**
 * Shared tsdown configuration for the published packages in this monorepo, built on top of
 * `@sanity/tsdown-config`, with these defaults:
 *
 * - `tsconfig: 'tsconfig.lib.json'` - build/dts config (`noCheck: true`; type checking is via oxlint)
 * - `dts: {generator: 'tsgo'}` - generate `.d.ts` files with the TypeScript 7 native compiler
 *   (`tsc`); declaration emit only — type checking is owned by oxlint (`options.typeCheck`).
 *   Packages must depend on `typescript` (catalog, v7+) so rolldown-plugin-dts can resolve it
 * - `exports.devExports: 'monorepo'` - local builds regenerate the `exports` map in
 *   `package.json` with the `monorepo` condition pointing at the sources (resolved by the
 *   monorepo tsconfigs and the dev studios) while `publishConfig.exports` receives the built
 *   files. Generation is skipped in CI (`enabled: 'local-only'`, the tsdown-config default),
 *   where the committed `package.json` is already up to date. `bin` generation is disabled,
 *   `sanity` ships a hand-written `bin/sanity` wrapper.
 * - `define: {__DEV__: 'false'}` - the same build-time constant `@sanity/pkg-utils` used to inject
 * - `outDir: 'lib'` - the packages publish `lib`, not tsdown's default `dist`
 * - `clean: ['lib']` - remove `lib` before each build (include `outDir` when overriding with
 *   a package-specific array; a `string[]` replaces tsdown's default of cleaning only `outDir`)
 * - the extracted CSS of the `panda` and `css` pipelines is lowered for the browsers of the
 *   package's own `browserslist` field (Baseline 2026, see "Browser support" in the `sanity`
 *   README), instead of the `@sanity/browserslist-config` fallback that `@sanity/tsdown-config`
 *   applies when the target names no browsers. The JS target stays the one tsdown derives from
 *   `engines.node`: Node.js 24.11 is older than every Baseline 2026 browser engine, so it is the
 *   binding constraint for JS syntax
 */
export function defineConfig(options: PackageOptions = {}): Promise<UserConfig> {
  const {css} = options
  const panda = options.panda === true ? {} : options.panda
  const targets =
    panda || css ? lightningCssTargets(readPackageBrowserslist(options.cwd ?? cwd())) : {}

  return defineTsdownConfig({
    tsconfig: 'tsconfig.lib.json',
    dts: {generator: 'tsgo'},
    exports: {devExports: 'monorepo', bin: false},
    outDir: 'lib',
    clean: ['lib'],
    ...options,
    ...(panda && {panda: {...panda, lightningcss: {targets, ...panda.lightningcss}}}),
    ...(css && {css: {...css, lightningcss: {targets, ...css.lightningcss}}}),
    define: {__DEV__: 'false', ...options.define},
  })
}

/** `@deprecated` texts by entry (`sanity`, `sanity/structure`) and by the name it exports. */
export type DeprecatedExports = Record<string, Record<string, string>>

const EXPORT_LIST = /^export (type )?\{([^}]*)\};?$/gm
const INLINE_EXPORT =
  /^(?:(\/\*\*(?:[^*]|\*(?!\/))*\*\/)\n)?(export (?:declare )?(?:abstract )?(?:function|const|let|class|enum|interface|type|namespace) (\w+))/gm

function deprecation(text: string): string {
  return `@deprecated ${text.replace(/\*\//g, '*\\/')}`
}

/**
 * Adds `@deprecated` to the names a bundled entry `.d.ts` exports: on the specifier of its
 * `export {…}` statement, which deprecates the name for code that imports it from this entry
 * only, or on the declaration when the entry declares the name itself. Returns the new text and
 * the names it could not find.
 */
export function deprecateExports(
  code: string,
  texts: Readonly<Record<string, string>>,
): {code: string; missing: string[]} {
  const found = new Set<string>()
  let result = code.replace(
    EXPORT_LIST,
    (_statement, typeOnly: string | undefined, list: string) => {
      const specifiers = list.split(',').map((specifier) => {
        const trimmed = specifier.trim()
        const name = /(?:^|\s)as\s+(\S+)$/.exec(trimmed)?.[1] ?? trimmed.replace(/^type\s+/, '')
        const text = texts[name]
        if (!text) return trimmed
        found.add(name)
        return `/** ${deprecation(text)} */ ${trimmed}`
      })
      return `export ${typeOnly ?? ''}{ ${specifiers.filter(Boolean).join(', ')} };`
    },
  )
  result = result.replace(
    INLINE_EXPORT,
    (match, doc: string | undefined, statement: string, name: string) => {
      const text = texts[name]
      if (!text) return match
      found.add(name)
      const tag = ` * ${deprecation(text)}`
      return doc
        ? `${doc.replace(/\s*\*\/$/, `\n${tag}\n */`)}\n${statement}`
        : `/**\n${tag}\n */\n${statement}`
    },
  )
  return {code: result, missing: Object.keys(texts).filter((name) => !found.has(name))}
}

/**
 * A tsdown plugin that applies `deprecateExports` to the entry declaration files once they are
 * written. `file` holds the texts as `DeprecatedExports`; an entry `x/y` is `y.d.ts` in the
 * output directory and `x` is `index.d.ts`. A name the entry does not export fails the build, so
 * the file cannot go stale unnoticed.
 */
export function deprecatedExports(file: string): TsdownPlugin {
  return {
    name: '@repo/tsdown.config:deprecated-exports',
    writeBundle(options) {
      const outDir = options.dir ?? path.dirname(options.file ?? '.')
      const texts = JSON.parse(fs.readFileSync(file, 'utf8')) as DeprecatedExports
      for (const [entry, names] of Object.entries(texts)) {
        const slash = entry.indexOf('/')
        const dts = path.join(outDir, `${slash === -1 ? 'index' : entry.slice(slash + 1)}.d.ts`)
        const {code, missing} = deprecateExports(fs.readFileSync(dts, 'utf8'), names)
        if (missing.length > 0) {
          this.error(
            `${path.relative(process.cwd(), file)} deprecates names ${path.basename(dts)} does not export: ${missing.join(', ')}`,
          )
        }
        fs.writeFileSync(dts, code)
      }
    },
  }
}
