import {studioPandaCss} from '@repo/pandacss/vite'
import {studioStylex} from '@repo/stylex/vite'
import {defineCliConfig} from 'sanity/cli'
import {defaultClientConditions, mergeConfig, type UserConfig} from 'vite'

export default defineCliConfig({
  api: {
    projectId: 'ppsg7ml5',
    dataset: 'design-studio',
  },
  // Opt into Vite's experimental full-bundle mode so late-discovered lazy
  // import() targets no longer need server.warmup.clientFiles workarounds.
  // {@link https://vite.dev/guide/rolldown#full-bundle-mode}
  unstable_bundledDev: true,
  reactCompiler: {
    // React Compiler on `oxc-transform-react` (no babel), see dev/test-studio/sanity.cli.ts
    transform: 'oxc',
    target: '19',
    // By default the compiler runs on all workspace files, even sanity/lib/structure.js which is
    // pre-compiled with `tsdown`, and so we filter by just workspace sources (substring filters;
    // the `monorepo` condition resolves them under `src/` during `sanity dev`)
    sources: ['/sanity/src/', '/@sanity/vision/src/'],
  },
  vite(viteConfig: UserConfig, {command, mode}): UserConfig {
    const nextConfig = mergeConfig(viteConfig, {
      // `sanity dev` resolves the workspace packages to their sources (the `monorepo` condition
      // below), so the `sanity` package's Panda CSS is built here; `sanity build` uses the built
      // package and its `bundle.css` (see packages/@repo/pandacss)
      // The studio's own StyleX is compiled in both commands: `bundle.css` only holds the package's
      plugins: command === 'serve' ? [...studioPandaCss(), ...studioStylex()] : [...studioStylex()],
      // Needed due to the monorepo setup, optimizeDeps will cause duplication of context providers when it chunks lazy imports so we have to disable optimization
      optimizeDeps: {exclude: ['sanity']},
    } satisfies UserConfig)

    // Support hot reloading of files from monorepo workspaces during development
    if (mode !== 'production' && command === 'serve') {
      return mergeConfig(nextConfig, {
        resolve: {conditions: ['monorepo', ...defaultClientConditions]},
      } satisfies UserConfig)
    }

    return nextConfig
  },
})
