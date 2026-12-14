/// <reference types="vite/client" />
// Studio UI stack eval (Astryx arm): the cascade layer order, before any stylesheet names a layer
import '@repo/stylex/layers.css'
// The static styles of the `sanity` sources the stories render:
// `@repo/pandacss` (main.ts) fills this stylesheet with the CSS of its
// `.css.ts` modules, like the `bundle.css` the built package imports.
import '@repo/pandacss/panda.css'
// Astryx ships its static styles as a stylesheet consumers import themselves. Match the studio
// entry (`packages/sanity/src/_exports/index.ts`) rather than relying on a story happening to
// import `sanity` (authored ui-components sentinels import source files directly and would
// otherwise miss the Astryx styles).
import '@astryxdesign/core/astryx.css'
import '@repo/eval-sanity-theme/css/fonts.css'
import '@repo/eval-sanity-theme/css/sanity-theme.css'

import {LayerProvider} from '@astryxdesign/core/Layer'
import {Theme} from '@astryxdesign/core/theme'
import {sanityTheme} from '@repo/eval-sanity-theme/astryx/sanity.theme.ts'
import {type Decorator, type Preview} from '@storybook/react-vite'

/**
 * Provides the studio theme to every story. Harness stories that render inside
 * the mock studio (`TestWrapper`) nest their own theme provider, which is a
 * supported no-op. The wrapper gives stories the same themed canvas background
 * the studio has (and respects the color scheme once dark mode snapshots are
 * enabled).
 */
const withStudioTheme: Decorator = (Story) => (
  <Theme theme={sanityTheme} mode="light">
    <LayerProvider>
      <div
        style={{
          background: 'var(--sanity-color-surface-default-bg)',
          color: 'var(--sanity-color-surface-default-fg)',
          minHeight: '100vh',
        }}
      >
        <Story />
      </div>
    </LayerProvider>
  </Theme>
)

const preview: Preview = {
  decorators: [withStudioTheme],
  parameters: {
    layout: 'fullscreen',
    chromatic: {
      // Match the viewport the vitest browser-mode tests render at
      // (packages/sanity/vitest.browser.config.mts) so e.g. the Portable Text
      // toolbar shows all buttons instead of collapsing into an overflow menu.
      modes: {
        desktop: {viewport: {width: 1280, height: 900}},
      },
    },
  },
  tags: ['autodocs'],
}

export default preview
