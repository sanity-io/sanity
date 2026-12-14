import {use, useSyncExternalStore} from 'react'
import {ColorSchemeSystemValueContext, ColorSchemeValueContext} from 'sanity/_singletons'

const PREFERS_DARK = '(prefers-color-scheme: dark)'

function subscribe(onChange: () => void) {
  if (typeof window.matchMedia !== 'function') return () => {}
  const query = window.matchMedia(PREFERS_DARK)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

function getPrefersDark() {
  return typeof window.matchMedia === 'function' && window.matchMedia(PREFERS_DARK).matches
}

/**
 * The color scheme the studio shows, for the few things that cannot follow `light-dark()` in CSS
 * (a code editor's built-in light and dark rules, a highlighter's theme type). Outside a studio,
 * it is the scheme the browser prefers.
 */
export function useColorScheme(): 'light' | 'dark' {
  const chosen = use(ColorSchemeValueContext)
  const system = use(ColorSchemeSystemValueContext)
  const prefersDark = useSyncExternalStore(subscribe, getPrefersDark, () => false)
  if (chosen === 'light' || chosen === 'dark') return chosen
  return (system ?? (prefersDark ? 'dark' : 'light')) === 'dark' ? 'dark' : 'light'
}
