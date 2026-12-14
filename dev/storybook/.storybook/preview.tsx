// The static styles of the `sanity` sources the stories render:
// `@repo/pandacss` (main.ts) fills this stylesheet with the CSS of its
// `.css.ts` modules, like the `bundle.css` the built package imports.
import '@repo/pandacss/panda.css'
// `@sanity/ui` ships its static styles as a stylesheet consumers import
// themselves. Match the studio entry (`packages/sanity/src/_exports/index.ts`)
// rather than relying on a story happening to import `sanity` (TestWrapper
// does; authored ui-components sentinels import source files directly and
// would otherwise miss the reset and design tokens).
import '@sanity/ui/styles.css'

import {Box} from '@sanity/ui'
import {type Decorator, type Preview} from '@storybook/react-vite'

/**
 * Gives every story the themed canvas background the studio has. Stories that
 * need the studio's contexts render inside the mock studio (`TestWrapper`).
 */
const withStudioCanvas: Decorator = (Story) => (
  <Box style={{minHeight: '100vh'}} tone="default">
    <Story />
  </Box>
)

const preview: Preview = {
  decorators: [withStudioCanvas],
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
