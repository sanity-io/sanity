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
 * Carries a pinned Studio appearance past the elements `ui5`'s stylesheet is scoped to: its scope
 * root rule sets `color-scheme: light dark` on each of them, including the container it portals
 * into, which would override the `color-scheme` written to `<html>`. The rules in `panda.config.ts`
 * that read it declare a literal `color-scheme`, so a bundler that down-levels `light-dark()` emits
 * the Lightning CSS toggles for them as well.
 *
 * @internal
 */
export const COLOR_SCHEME_ATTRIBUTE = 'data-sanity-color-scheme'

/**
 * Pins the document to the resolved Studio appearance. Returns a disposer that undoes this call.
 *
 * @internal
 */
export function setDocumentColorScheme(scheme: 'light' | 'dark'): () => void {
  const root = document.documentElement
  const rootStyle = root.style
  const previousColorScheme = rootStyle.getPropertyValue('color-scheme')
  const previousColorSchemeAttribute = root.getAttribute(COLOR_SCHEME_ATTRIBUTE)
  rootStyle.colorScheme = scheme
  root.setAttribute(COLOR_SCHEME_ATTRIBUTE, scheme)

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
    if (previousColorSchemeAttribute === null) {
      root.removeAttribute(COLOR_SCHEME_ATTRIBUTE)
    } else {
      root.setAttribute(COLOR_SCHEME_ATTRIBUTE, previousColorSchemeAttribute)
    }
    if (overridesToggles) {
      rootStyle.removeProperty(LIGHTNINGCSS_LIGHT_VARIABLE)
      rootStyle.removeProperty(LIGHTNINGCSS_DARK_VARIABLE)
    }
  }
}
