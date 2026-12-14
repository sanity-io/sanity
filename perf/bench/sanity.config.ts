// The shared theme's fonts (Inter, IBM Plex Mono). The `sanity` library doesn't ship them: the theme
// package is private, so a studio that renders with the theme loads them itself.
import '@repo/eval-sanity-theme/css/fonts.css'

import {defineConfig} from 'sanity'

import {apiConfig} from './studio/apiConfig'
import {articleWorkspace} from './studio/schemas/article'
import {emptyToolWorkspace} from './studio/schemas/emptyTool'
import {recipeWorkspace} from './studio/schemas/recipe'
import {singleStringWorkspace} from './studio/schemas/singleString'
import {softNavWorkspace} from './studio/schemas/softNav'
import {structureToolWorkspace} from './studio/schemas/structureTool'
import {syntheticWorkspace} from './studio/schemas/synthetic'
import {visionToolWorkspace} from './studio/schemas/visionTool'

/**
 * The studio under test: one workspace per scenario, each at its own
 * basePath (mirrors dev/efps). Releases are disabled — they add background
 * traffic that is out of scope for the benchmarked editing flows.
 */
const common = {
  ...apiConfig,
  releases: {enabled: false},
}

export default defineConfig([
  {
    basePath: '/singleString',
    ...common,
    ...singleStringWorkspace,
  },
  {
    basePath: '/article',
    ...common,
    ...articleWorkspace,
  },
  {
    basePath: '/recipe',
    ...common,
    ...recipeWorkspace,
  },
  {
    basePath: '/synthetic',
    ...common,
    ...syntheticWorkspace,
  },
  {
    basePath: '/structureTool',
    ...common,
    ...structureToolWorkspace,
  },
  {
    basePath: '/emptyTool',
    ...common,
    ...emptyToolWorkspace,
  },
  {
    basePath: '/visionTool',
    ...common,
    ...visionToolWorkspace,
  },
  {
    basePath: '/softNav',
    ...common,
    ...softNavWorkspace,
  },
])
