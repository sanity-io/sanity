import {type ReactNode, use, useEffect, useLayoutEffect} from 'react'
import {
  ColorSchemeSetValueContext,
  ColorSchemeSystemValueContext,
  ColorSchemeValueContext,
} from 'sanity/_singletons'

import {LayerProvider} from '../../ui-components/layer/LayerProvider'
import {type StudioTheme} from '../theme'
import {useActiveWorkspace} from './activeWorkspaceMatcher/useActiveWorkspace'
import {setDocumentColorScheme} from './documentColorScheme'
import {V4ThemeBridge} from './transitional/V4ThemeBridge'

interface StudioThemeProviderProps {
  children: ReactNode
}

/**
 * Sets the custom properties of a workspace theme on the document root, over the shared theme,
 * so that portaled content (popovers, dialogs, toasts) takes them as well.
 */
// oxlint-disable-next-line no-deprecated -- will fix in follow up PR
function useThemeCssVariables(variables: StudioTheme['__cssVariables']) {
  useLayoutEffect(() => {
    if (!variables) return undefined
    const rootStyle = document.documentElement.style
    const previous = Object.keys(variables).map(
      (name) => [name, rootStyle.getPropertyValue(name)] as const,
    )
    for (const [name, value] of Object.entries(variables)) {
      rootStyle.setProperty(name, value)
    }
    return () => {
      for (const [name, value] of previous) {
        if (value === '') rootStyle.removeProperty(name)
        else rootStyle.setProperty(name, value)
      }
    }
  }, [variables])
}

/**
 * Pins the document to the scheme of a legacy theme. A passive effect, so on mount it runs after
 * the layout effect of the `ColorSchemeProvider` above and wins over a scheme the user pinned.
 * That provider rewrites the document when its scheme changes, which is why they are inputs.
 */
function usePinnedDocumentColorScheme(
  scheme: 'light' | 'dark' | undefined,
  outerScheme: string | null,
  outerSystemScheme: string | null,
) {
  useEffect(() => {
    if (!scheme) return undefined
    return setDocumentColorScheme(scheme)
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- see above
  }, [scheme, outerScheme, outerSystemScheme])
}

/** @internal */
export function StudioThemeProvider({children}: StudioThemeProviderProps) {
  const theme = useActiveWorkspace().activeWorkspace.theme
  const outerScheme = use(ColorSchemeValueContext)
  const outerSystemScheme = use(ColorSchemeSystemValueContext)
  const legacyScheme = theme.__legacy ? (theme.__dark ? 'dark' : 'light') : undefined
  const scheme =
    (outerScheme === 'system' ? outerSystemScheme : outerScheme) === 'dark' ? 'dark' : 'light'

  useThemeCssVariables(theme.__cssVariables)
  usePinnedDocumentColorScheme(legacyScheme, outerScheme, outerSystemScheme)

  if (legacyScheme) {
    return (
      <ColorSchemeSetValueContext.Provider value={false}>
        <ColorSchemeValueContext.Provider value={legacyScheme}>
          <LayerProvider>
            <V4ThemeBridge scheme={legacyScheme}>{children}</V4ThemeBridge>
          </LayerProvider>
        </ColorSchemeValueContext.Provider>
      </ColorSchemeSetValueContext.Provider>
    )
  }

  return (
    <LayerProvider>
      <V4ThemeBridge scheme={scheme}>{children}</V4ThemeBridge>
    </LayerProvider>
  )
}
