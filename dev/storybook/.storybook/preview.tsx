// The static styles of the `sanity` sources the stories render:
// `@repo/pandacss` (main.ts) fills this stylesheet with the CSS of its
// `.css.ts` modules, like the `bundle.css` the built package imports.
import '@repo/pandacss/panda.css'
// Both libraries ship static styles as stylesheets consumers import
// themselves. Match the studio entry (`packages/sanity/src/_exports/index.ts`)
// rather than relying on a story happening to import `sanity` (TestWrapper
// does; authored ui-components / ui5 sentinels import source files directly
// and would otherwise miss the ui5 reset and design tokens).
import 'ui5/styles.css'
import '@sanity/ui/styles.css'

import {Card, LayerProvider, ThemeProvider} from '@sanity/ui'
import {buildTheme, type RootTheme} from '@sanity/ui/theme'
import {ToastProvider} from '@sanity/ui/toast'
import {type Decorator, type Preview} from '@storybook/react-vite'
import {scopeProps} from 'ui5/scope'

// The `ui5` stylesheet applies only inside its scope, which the studio renders in `StudioProvider`.
// Stories that render components on their own need it too, and on `<html>` its page rules land
// where they did before the stylesheet was scoped.
for (const [name, value] of Object.entries(scopeProps)) {
  document.documentElement.setAttribute(name, value)
}

const studioTheme: RootTheme = buildTheme()

/**
 * Provides the studio theme to every story. Harness stories that render inside
 * the mock studio (`TestWrapper`) nest their own `ThemeProvider` with the same
 * theme, which is a supported no-op. The `Card` gives stories the same themed
 * canvas background the studio has (and respects the color scheme once dark
 * mode snapshots are enabled).
 */
const withStudioTheme: Decorator = (Story) => (
  <ThemeProvider theme={studioTheme}>
    <ToastProvider>
      <LayerProvider>
        <Card style={{minHeight: '100vh'}} tone="default">
          <Story />
        </Card>
      </LayerProvider>
    </ToastProvider>
  </ThemeProvider>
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
