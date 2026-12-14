/**
 * Custom properties Lightning CSS emits when a consumer's bundler down-levels `light-dark()`.
 * The down-leveled output is gated on a `prefers-color-scheme` media query, which the runtime
 * `color-scheme` property does not feed into, so a pinned Studio appearance is written here too.
 *
 * @internal
 */
export const LIGHTNINGCSS_LIGHT_VARIABLE = '--lightningcss-light'

/** @internal */
export const LIGHTNINGCSS_DARK_VARIABLE = '--lightningcss-dark'

/**
 * Pins the document to the resolved Studio appearance. Returns a disposer that undoes this call.
 *
 * @internal
 */
export function setDocumentColorScheme(scheme: 'light' | 'dark'): () => void {
  const rootStyle = document.documentElement.style
  const previousColorScheme = rootStyle.getPropertyValue('color-scheme')
  const previousLight = rootStyle.getPropertyValue(LIGHTNINGCSS_LIGHT_VARIABLE)
  const previousDark = rootStyle.getPropertyValue(LIGHTNINGCSS_DARK_VARIABLE)
  rootStyle.colorScheme = scheme

  const overridesToggles = !window.matchMedia(`(prefers-color-scheme: ${scheme})`).matches
  if (overridesToggles) {
    const isLight = scheme === 'light'
    // Lightning CSS enables a branch with `initial` and disables it with a single space; an
    // empty string would remove the property and hand control back to the media query.
    rootStyle.setProperty(LIGHTNINGCSS_LIGHT_VARIABLE, isLight ? 'initial' : ' ')
    rootStyle.setProperty(LIGHTNINGCSS_DARK_VARIABLE, isLight ? ' ' : 'initial')
  }

  return function restoreDocumentColorScheme() {
    if (previousColorScheme === '') {
      rootStyle.removeProperty('color-scheme')
    } else {
      rootStyle.setProperty('color-scheme', previousColorScheme)
    }
    if (overridesToggles) {
      // A nested pin (a legacy workspace theme inside the scheme provider) hands back the
      // outer pin's toggles rather than the media query
      restoreProperty(LIGHTNINGCSS_LIGHT_VARIABLE, previousLight)
      restoreProperty(LIGHTNINGCSS_DARK_VARIABLE, previousDark)
    }
  }

  function restoreProperty(name: string, value: string) {
    if (value === '') rootStyle.removeProperty(name)
    else rootStyle.setProperty(name, value)
  }
}
