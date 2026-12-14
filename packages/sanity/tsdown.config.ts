import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {dirname, posix, resolve} from 'node:path'

import {defineConfig, deprecatedExports} from '@repo/tsdown.config'
import {type TsdownPlugin} from 'tsdown'

import pkg from './package.json' with {type: 'json'}

const FONTS_SPECIFIER = '@repo/eval-sanity-theme/css/fonts.css'
const FONTS_IMPORT = new RegExp(
  `^import\\s+["']${FONTS_SPECIFIER.replaceAll('/', '\\/')}["'];?\\n`,
  'm',
)
const FONTS_FILE = 'fonts.css'
const FONTS_DIR = 'fonts'

/**
 * Ships the theme's fonts with the package. `@repo/eval-sanity-theme` is private and unpublished,
 * so the built entry cannot import its stylesheet; and tsdown's own CSS handling would copy the
 * `@font-face` rules to a `lib/style.css` that nothing imports, with `url()`s of files it does not
 * emit. This reads the stylesheet and the `@fontsource` stylesheets it imports, emits one
 * `lib/fonts.css` that references only the woff2 files (every browser the package supports reads
 * them), copies those to `lib/fonts/`, and rewrites the entry's import to the emitted file.
 */
function bundledFonts(): TsdownPlugin {
  const fonts = new Map<string, Buffer>()
  let stylesheet = ''

  function collect() {
    fonts.clear()
    const themeRequire = createRequire(import.meta.url)
    const entry = themeRequire.resolve(FONTS_SPECIFIER)
    const entryRequire = createRequire(entry)
    const sheets: string[] = []

    for (const [, specifier] of readFileSync(entry, 'utf8').matchAll(
      /@import\s+['"]([^'"]+)['"]/g,
    )) {
      const file = entryRequire.resolve(specifier)
      const css = readFileSync(file, 'utf8')
      sheets.push(
        css.replace(/src:\s*([^;]+);/g, (_declaration, sources: string) => {
          const woff2 = sources
            .split(/,\s*(?=url\()/)
            .filter((source) => source.includes('.woff2'))
            .map((source) =>
              source.replace(/url\(\.\/files\/([^)]+\.woff2)\)/, (_url, name: string) => {
                fonts.set(name, readFileSync(resolve(dirname(file), 'files', name)))
                return `url(./${FONTS_DIR}/${name})`
              }),
            )
          return `src: ${woff2.join(', ')};`
        }),
      )
    }
    stylesheet = `${sheets.join('\n')}\n`
  }

  return {
    name: 'sanity-bundled-fonts',
    buildStart() {
      collect()
    },
    renderChunk(code, chunk) {
      if (!code.includes(FONTS_SPECIFIER)) return null
      if (/\.d\.[cm]?ts$/.test(chunk.fileName)) {
        // A stylesheet import says nothing about types, and the private package is not installable
        return {code: code.replace(FONTS_IMPORT, ''), map: null}
      }
      const relative = posix.relative(posix.dirname(chunk.fileName), FONTS_FILE)
      return {
        code: code.replaceAll(
          FONTS_SPECIFIER,
          relative.startsWith('.') ? relative : `./${relative}`,
        ),
        map: null,
      }
    },
    generateBundle() {
      this.emitFile({type: 'asset', fileName: FONTS_FILE, source: stylesheet})
      for (const [name, source] of fonts) {
        this.emitFile({type: 'asset', fileName: `${FONTS_DIR}/${name}`, source})
      }
    },
  }
}

const config = await defineConfig({
  // Filenames under `_exports/` map 1:1 to export names (index, cli, structure, …), and the files
  // in its `_dangerously_use_private_internals_that_do_not_follow_semver/` directory to the
  // subpaths of that entry (`…/lazy`, `…/cli`, `…/structure`, `…/router`, …)
  entry: [
    './src/_exports/*.ts',
    './src/_exports/_dangerously_use_private_internals_that_do_not_follow_semver/*.ts',
  ],
  // Also wipe legacy root-level entry artifacts from older pkg-utils layouts (a string[] replaces
  // the shared `clean: ['lib']` default, so `lib` must be listed explicitly)
  clean: [
    'lib',
    '_internal.js',
    '_singletons.js',
    '_createContext.js',
    'cli.js',
    'migrate.js',
    'presentation.js',
    'router.js',
    'structure.js',
    'dashboard.js',
  ],
  // `transform: 'oxc'` runs the React Compiler through `oxc-transform-react` (the native Rust
  // port) in the same pass that strips TypeScript and lowers JSX, instead of a separate
  // `babel-plugin-react-compiler` pass
  reactCompiler: {transform: 'oxc', target: '19'},
  styledComponents: true,
  // Rewrites the `css()` calls of the Panda CSS `.css.ts` files (panda.config.ts) into class
  // names, extracts their CSS into `lib/bundle.css` and wires up the conditional `./bundle.css`
  // export pattern (self-referential import + node shim), like the `rollup: {vanillaExtract: true}`
  // option in `@sanity/pkg-utils` did for vanilla-extract.
  // The `import 'sanity/bundle.css'` this injects into the entry barrels is why package.json lists
  // those barrels in `sideEffects` next to the stylesheet: with `false` or a `*.css` allowlist,
  // bundlers bypass the side-effect-free barrels and eliminate the bare CSS import together with
  // them, before the stylesheet's own side-effect status is ever consulted (see #13322 and
  // #13332). Every other file stays side-effect free, so a bundler can drop the chunks a studio
  // never uses; `sideEffects: true` made it evaluate every chunk an entry imports.
  // `@repo/test-exports` checks the list against the barrels that import the stylesheet.
  // The stylesheet stays unminified so the diff between two published versions is readable, and
  // ships without Panda's cascade layers: CSS outside any layer beats every layered rule
  // regardless of specificity, so a layered stylesheet would lose its hover, focus and selected
  // states to any unlayered rule of a consumer — styled-components output, a reset like
  // Tailwind's preflight, the studio's own GlobalStyle. `cascadeLayers: false` orders the rules
  // the way the layers did and leaves every selector as specific as it was.
  panda: {minify: false, cascadeLayers: false},
  // Moves CSS imports that Rolldown leaves in content-hashed chunks (such as
  // `@portabletext/plugin-table/ui/styles.css`) into the entries that load those chunks, so the
  // generated `sideEffects` list stays the entry barrels and `bundle.css`, and stops naming a
  // chunk whose hash changes with every chunking change.
  experimental: {hoistCssImportsToEntry: true},
  define: {
    // Injects the version `SANITY_VERSION` reports (see `src/core/version.ts`). An explicit
    // env var wins so preview releases can attach their own version (see pkg-pr-new.yml),
    // otherwise the version from package.json is inlined.
    __PKG_VERSION__: JSON.stringify(process.env.PKG_VERSION || pkg.version),
  },
  // The entry points import each other through `sanity/...` self-references (e.g.
  // `sanity/_singletons`), which must stay external so they resolve through the exports map at
  // runtime instead of being inlined into every chunk that imports them
  // The theme's font stylesheet is not bundled: `bundledFonts()` below emits it, and the woff2
  // files it names, into `lib/` and points the entry's import at it
  deps: {neverBundle: [/^sanity(\/|$)/, FONTS_SPECIFIER]},
  // Emits `lib/analyze-data.md` (LLM-friendly module/chunk breakdown). Opt-in because analysis
  // adds work to the tsdown build. Usage: `pnpm analyze:sanity` from the repo root (see AGENTS.md).
  bundleAnalyzer: process.env.ENABLE_BUNDLE_ANALYZER === 'true',
})

export default {
  ...config,
  // rolldown-plugin-dts marks a shared chunk's export `type` when its minified alias equals the
  // name of a type-only export of any module in that chunk, which turns a value such as a class
  // into a type in the built `.d.ts`. Unminified chunk export names cannot collide that way.
  outputOptions: {minifyInternalExports: false},
  // Published as plain data, generated by `@repo/test-dts-exports`; no code imports it
  copy: [{from: 'src/_exports/exportChanges.json', rename: 'export-changes.json'}],
  plugins: [
    config.plugins,
    bundledFonts(),
    // Deprecates, in the built `.d.ts` of the public entries only, the names Studio v7 removes or
    // moves (SAPP-5162). The texts are generated by `@repo/test-dts-exports`'s
    // `generate:v7-deprecations`, which also explains why they are not in the source barrels.
    deprecatedExports(new URL('./src/_exports/v7Deprecations.json', import.meta.url).pathname),
  ],
}
