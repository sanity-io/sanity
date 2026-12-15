import {kitScales} from './tokens'
import {type KitScheme, type KitTheme, type KitTone} from './types'

const cache = new Map<string, KitTheme>()

/**
 * The theme of a scheme and tone. Every pair has one object, so that a context value never
 * changes identity without a reason.
 * @internal
 */
export function getKitTheme(scheme: KitScheme, tone: KitTone, interactive = false): KitTheme {
  const key = `${scheme}:${tone}:${interactive}`
  let theme = cache.get(key)
  if (!theme) {
    theme = interactive ? {...kitScales, scheme, tone, interactive} : {...kitScales, scheme, tone}
    cache.set(key, theme)
  }
  return theme
}

/** The theme without a `KitProvider` above */
export const DEFAULT_KIT_THEME: KitTheme = getKitTheme('light', 'default')
