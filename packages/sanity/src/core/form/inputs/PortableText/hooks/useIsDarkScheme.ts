import {use} from 'react'
import {ColorSchemeSystemValueContext, ColorSchemeValueContext} from 'sanity/_singletons'

/**
 * Whether the studio shows the dark scheme. The editor's blends and the presence cursor colours
 * differ by scheme, and a block rendered outside a studio (a unit test, a story) takes the light
 * one, as a theme did when there was no provider.
 */
export function useIsDarkScheme(): boolean {
  const scheme = use(ColorSchemeValueContext)
  const systemScheme = use(ColorSchemeSystemValueContext)

  return (scheme === 'system' ? systemScheme : scheme) === 'dark'
}
