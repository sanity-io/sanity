import {createDefaultConfig} from '@repo/package.bundle'
import {defineConfig, mergeConfig, type Plugin} from 'vite'

import pkg from './package.json' with {type: 'json'}
import {bundledFonts} from './scripts/bundledFonts.ts'

export default defineConfig(() => {
  const {version, browserslist} = pkg
  return mergeConfig(
    createDefaultConfig({
      version,
      browserslist,
      styles: 'panda',
      // Every studio loads these lazy modules right after boot (`AuthenticatedStudio` and the
      // layout and navbar it renders, plus the workspace resolver `prepareConfig` loads),
      // so the studio preloads them instead of discovering them one `import()` at a time. The
      // list must stay this short: anything else lazy (tools, `_dangerously…/lazy`) is on demand.
      preload: {
        entry: 'index',
        packageName: 'sanity',
        lazyBoundaries: [
          './src/core/studio/AuthenticatedStudio.tsx',
          './src/core/config/resolveWorkspace.tsx',
          './src/core/studio/StudioLayoutComponent.lazy.ts',
          './src/core/studio/components/navbar/StudioNavbar.lazy.ts',
        ],
      },
    }),
    {
      // The theme's fonts, from the same source as the `bundle.css` of the package build: prepended
      // to the CDN stylesheet, with the woff2 files emitted next to it in `fonts/`
      plugins: [bundledFonts('index.css') as Plugin],
      build: {
        lib: {
          // The browser entries only: `…/cli`, `sanity/cli` and `sanity/_internal` are for the CLI at
          // build time, so they are not uploaded.
          entry: {
            '_singletons': './src/_exports/_singletons.ts',
            '_dangerously_use_private_internals_that_do_not_follow_semver':
              './src/_exports/_dangerously_use_private_internals_that_do_not_follow_semver.ts',
            '_dangerously_use_private_internals_that_do_not_follow_semver/lazy':
              './src/_exports/_dangerously_use_private_internals_that_do_not_follow_semver/lazy.ts',
            '_dangerously_use_private_internals_that_do_not_follow_semver/router':
              './src/_exports/_dangerously_use_private_internals_that_do_not_follow_semver/router.ts',
            '_dangerously_use_private_internals_that_do_not_follow_semver/structure':
              './src/_exports/_dangerously_use_private_internals_that_do_not_follow_semver/structure.ts',
            // 'sanity' module
            'index': './src/_exports/index.ts',
            'i18n': './src/_exports/i18n.ts',
            'media-library': './src/_exports/media-library.ts',
            'presentation': './src/_exports/presentation.ts',
            'router': './src/_exports/router.ts',
            'structure': './src/_exports/structure.ts',
          },
        },
      },
    },
  )
})
