// Eval-only scaffolding for arm 4: the components not ported yet still read the @sanity/ui v4
// theme, layer and toast contexts and throw without them. Phase D deletes this file and its call
// sites (StudioThemeProvider, the test providers) once nothing imports @sanity/ui v4.
import {LayerProvider, ThemeProvider} from '@sanity/ui'
import {buildTheme, type RootTheme} from '@sanity/ui/theme'
import {ToastProvider} from '@sanity/ui/toast'
import {type ReactNode} from 'react'

let v4Theme: RootTheme | undefined

function getV4Theme(): RootTheme {
  v4Theme ??= buildTheme()
  return v4Theme
}

/** @internal */
export function V4ThemeBridge({children, scheme}: {children: ReactNode; scheme: 'light' | 'dark'}) {
  return (
    <ThemeProvider scheme={scheme} theme={getV4Theme()}>
      <LayerProvider>
        <ToastProvider>{children}</ToastProvider>
      </LayerProvider>
    </ThemeProvider>
  )
}
