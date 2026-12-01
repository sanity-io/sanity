import {createDefaultConfig} from '@repo/package.bundle'
import {defineConfig, mergeConfig} from 'vite'

import pkg from './package.json' with {type: 'json'}

export default defineConfig(() => {
  return mergeConfig(createDefaultConfig({version: pkg.version, styles: 'panda'}), {
    build: {
      lib: {
        entry: {
          '_singletons': './src/_exports/_singletons.ts',
          '_dangerously_use_private_internals_that_do_not_follow_semver':
            './src/_exports/_dangerously_use_private_internals_that_do_not_follow_semver.ts',
          '_dangerously_use_private_internals_that_do_not_follow_semver/1':
            './src/_exports/_dangerously_use_private_internals_that_do_not_follow_semver/1.ts',
          '_dangerously_use_private_internals_that_do_not_follow_semver/2':
            './src/_exports/_dangerously_use_private_internals_that_do_not_follow_semver/2.ts',
          '_dangerously_use_private_internals_that_do_not_follow_semver/cli':
            './src/_exports/_dangerously_use_private_internals_that_do_not_follow_semver/cli.ts',
          '_dangerously_use_private_internals_that_do_not_follow_semver/diff':
            './src/_exports/_dangerously_use_private_internals_that_do_not_follow_semver/diff.ts',
          '_dangerously_use_private_internals_that_do_not_follow_semver/form':
            './src/_exports/_dangerously_use_private_internals_that_do_not_follow_semver/form.ts',
          '_dangerously_use_private_internals_that_do_not_follow_semver/hooks':
            './src/_exports/_dangerously_use_private_internals_that_do_not_follow_semver/hooks.ts',
          '_dangerously_use_private_internals_that_do_not_follow_semver/router':
            './src/_exports/_dangerously_use_private_internals_that_do_not_follow_semver/router.ts',
          '_dangerously_use_private_internals_that_do_not_follow_semver/structure':
            './src/_exports/_dangerously_use_private_internals_that_do_not_follow_semver/structure.ts',
          '_dangerously_use_private_internals_that_do_not_follow_semver/preview':
            './src/_exports/_dangerously_use_private_internals_that_do_not_follow_semver/preview.ts',
          '_dangerously_use_private_internals_that_do_not_follow_semver/ui':
            './src/_exports/_dangerously_use_private_internals_that_do_not_follow_semver/ui.ts',
          // 'sanity' module
          'index': './src/_exports/index.ts',
          'desk': './src/_exports/desk.ts',
          'i18n': './src/_exports/i18n.ts',
          'media-library': './src/_exports/media-library.ts',
          'presentation': './src/_exports/presentation.ts',
          'router': './src/_exports/router.ts',
          'structure': './src/_exports/structure.ts',
        },
      },
    },
  })
})
