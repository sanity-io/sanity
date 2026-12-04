import fs from 'node:fs'

import {defineConfig, deprecatedExports} from '@repo/tsdown.config'
import {type TsdownPlugin} from 'tsdown'

import pkg from './package.json' with {type: 'json'}

const DEPRECATED_EXPORTS = new URL('./src/_exports/deprecatedExports.json', import.meta.url)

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
  deps: {neverBundle: [/^sanity(\/|$)/]},
  // The defaults of `@repo/tsdown.config`, plus the list of deprecated runtime exports that
  // `sanity build` in the CLI reads, which the `sanity:deprecated-exports-list` plugin emits.
  exports: {
    devExports: 'monorepo',
    bin: false,
    customExports: {'./_deprecated-exports.json': './lib/_deprecated-exports.json'},
  },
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
    // Deprecates, in the built `.d.ts` of the public entries only, the names Studio v7 removes or
    // moves (SAPP-5162). The texts are generated by `@repo/test-dts-exports`'s
    // `generate:v7-deprecations`, which also explains why they are not in the source barrels.
    deprecatedExports(new URL('./src/_exports/v7Deprecations.json', import.meta.url).pathname),
    // Ships the names each public entry exports at runtime and marks `@deprecated`, generated by
    // `@repo/test-dts-exports`'s `generate:deprecated-exports`, as `sanity/_deprecated-exports.json`.
    // Emitted with the bundle rather than copied afterwards, because publint checks the exports map
    // before the build returns.
    {
      name: 'sanity:deprecated-exports-list',
      generateBundle() {
        this.emitFile({
          type: 'asset',
          fileName: '_deprecated-exports.json',
          source: fs.readFileSync(DEPRECATED_EXPORTS, 'utf8'),
        })
      },
    } satisfies TsdownPlugin,
  ],
}
