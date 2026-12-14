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
import {type ReactNode, useState} from 'react'

// The Studio UI kit of the Studio UI stack eval has no public entry: stories take it from source
import {
  type KitScheme,
  KitProvider,
  LayerProvider as KitLayerProvider,
  PortalProvider as KitPortalProvider,
} from '../../../packages/sanity/src/ui-kit'

const studioTheme: RootTheme = buildTheme()

/**
 * The scheme of the kit: the `scheme` global, else the `scheme` parameter of the story, else the
 * `scheme` search parameter of the page (`?scheme=dark`), else light.
 */
function resolveScheme(globals: unknown, parameters: unknown): KitScheme {
  const fromGlobals = (globals as {scheme?: unknown} | undefined)?.scheme
  const fromParameters = (parameters as {scheme?: unknown} | undefined)?.scheme
  const fromUrl = new URLSearchParams(window.location.search).get('scheme')
  return [fromGlobals, fromParameters, fromUrl].find((value) => value === 'dark') ?? 'light'
}

/**
 * What the studio root mounts for the kit: a `KitProvider`, a root `LayerProvider`, and a portal
 * element inside the provider, so that the popups of a kit component (menus, popovers, tooltips)
 * render in the scheme of the story and have the layer context they need.
 */
function KitRoot(props: {children: ReactNode; scheme: KitScheme}) {
  const [portalElement, setPortalElement] = useState<HTMLElement | null>(null)

  return (
    <KitProvider scheme={props.scheme}>
      <KitLayerProvider>
        <KitPortalProvider element={portalElement}>{props.children}</KitPortalProvider>
      </KitLayerProvider>
      <div data-portal ref={setPortalElement} />
    </KitProvider>
  )
}

/**
 * Provides the studio theme to every story. Harness stories that render inside
 * the mock studio (`TestWrapper`) nest their own `ThemeProvider` with the same
 * theme, which is a supported no-op. The `Card` gives stories the same themed
 * canvas background the studio has (and respects the color scheme once dark
 * mode snapshots are enabled).
 */
const withStudioTheme: Decorator = (Story, context) => (
  <ThemeProvider theme={studioTheme}>
    <ToastProvider>
      <LayerProvider>
        <KitRoot scheme={resolveScheme(context.globals, context.parameters)}>
          <Card style={{minHeight: '100vh'}} tone="default">
            <Story />
          </Card>
        </KitRoot>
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
