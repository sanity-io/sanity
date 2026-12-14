import {defineConfig, type Config} from '@pandacss/dev'

import {loadThemeTokensGlobalCss} from './panda.themeTokens.mjs'
import {cardVarsGlobalCss} from './src/ui-components/tones/cardVars'

// The static styles of the studio: `css()` calls in the `.css.ts` modules next to the
// components, extracted at build time (`panda` in tsdown.config.ts) and shipped as
// `sanity/bundle.css`. This is the only Panda project in the repository: the dev studios, Storybook
// and the test runners that build the package from source point their `@pandacss/vite` instance at
// this directory (`cwd`), through `@repo/pandacss`. The stylesheet ships without Panda's cascade
// layers (`cascadeLayers: false` in tsdown.config.ts, `removeCascadeLayers()` next to each
// `@pandacss/vite` instance), so the default layer names here never reach a page. `satisfies
// Config` makes the type checker reject options that do not exist, which `defineConfig` alone lets
// through.
export default defineConfig({
  include: ['./src/**/*.css.ts', './src/**/*.css.tsx'],
  importMap: '#styled-system',
  // Class names are `sanity-` plus a 32-bit hash of the style key (`display: flex` →
  // `sanity-HgOzd`). A style that changes gets a new name, so a release cannot reuse the names of
  // the previous one for different rules (SAPP-4639), and the prefix keeps the names apart from
  // the other Panda builds on the page (`@sanity/ui`, `@sanity/vision`).
  hash: true,
  prefix: 'sanity',
  preflight: false,
  presets: [],
  // `styled` in this package is styled-components, not Panda's JSX factory.
  jsxStyleProps: 'none',
  shorthands: false,
  forceImportExtension: true,
  // Catches invalid CSS
  strictPropertyValues: true,
  // Lets a studio verify that the static stylesheet loaded, e.g. with auto-updates
  globalCss: {
    // The shared Sanity theme's `@sanity/ui` 5 tokens (its private package can't be imported by `lib`)
    ...loadThemeTokensGlobalCss(),
    // The v4 `--card-*` variables and the `primary`/`transparent` tones, on the shared Sanity theme
    ...cardVarsGlobalCss,
    // ui5's Toaster sits in the top layer, so it needs no z-index; this keeps v4's vertical inset
    // (`paddingY={7}`), which holds toasts clear of the document footer. Doubled to beat `.sui-p4`.
    '[data-ui="Toaster"][data-ui="Toaster"]': {paddingBlock: 'var(--sui-space-7)'},
    '#sanity': {'--static-css-file-loaded-studio': 'true'},
    // A color scheme change (`startColorSchemeTransition`) crossfades the whole page, with clicks
    // going through to the page underneath rather than the transition's overlay
    ':root:active-view-transition-type(sanity-color-scheme)::view-transition': {
      pointerEvents: 'none',
    },
    ':root:active-view-transition-type(sanity-color-scheme)::view-transition-group(root)': {
      'animationDuration': '300ms',
      'animationTimingFunction': 'ease',
      '@media (prefers-reduced-motion: reduce)': {
        animation: 'none',
      },
    },
  },
} satisfies Config)
