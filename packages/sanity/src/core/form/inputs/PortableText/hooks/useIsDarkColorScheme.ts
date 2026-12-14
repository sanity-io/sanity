import {use} from 'react'
import {ColorSchemeSystemValueContext, ColorSchemeValueContext} from 'sanity/_singletons'

/**
 * Whether the Studio is in the dark colour scheme. An input rendered outside the Studio's colour
 * scheme provider (a form in a test, say) reads as light, instead of throwing like
 * `useColorSchemeValue` does.
 */
export function useIsDarkColorScheme(): boolean {
  const scheme = use(ColorSchemeValueContext)
  const systemScheme = use(ColorSchemeSystemValueContext)
  return (scheme === 'system' ? systemScheme : scheme) === 'dark'
}
