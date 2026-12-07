import {buildTheme, type RootTheme} from '@sanity/ui/theme'

// oxlint-disable-next-line no-deprecated -- will fix in follow up PR
export {type StudioTheme, type StudioThemeColorSchemeKey} from './types'

let _defaultTheme: RootTheme | undefined

/**
 * @internal
 * @deprecated Will be removed in upcoming major version
 * */
export function getDefaultTheme(): RootTheme {
  if (!_defaultTheme) {
    _defaultTheme = buildTheme()
  }
  return _defaultTheme
}

/**
 * The default theme. This is a proxy to the default theme, in order to lazily initialize it
 * on use and not pay the cost of building the theme on module load.
 *
 * @internal
 * @deprecated Will be removed in upcoming major version. Studio v7 moves this to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`.
 * */
export const defaultTheme: RootTheme = /* @__PURE__ */ new Proxy({} as RootTheme, {
  get(_target, prop, receiver) {
    // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
    return Reflect.get(getDefaultTheme(), prop, receiver)
  },
  ownKeys() {
    // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
    return Reflect.ownKeys(getDefaultTheme())
  },
  getOwnPropertyDescriptor(_target, prop) {
    // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
    return Object.getOwnPropertyDescriptor(getDefaultTheme(), prop)
  },
  has(_target, prop) {
    // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
    return prop in getDefaultTheme()
  },
})
