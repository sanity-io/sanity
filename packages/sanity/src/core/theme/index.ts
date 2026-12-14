import {type StudioTheme} from './types'

// oxlint-disable-next-line no-deprecated -- will fix in follow up PR
export {type StudioTheme, type StudioThemeColorSchemeKey} from './types'

// oxlint-disable-next-line no-deprecated -- will fix in follow up PR
const DEFAULT_THEME: StudioTheme = Object.freeze({})

/**
 * @internal
 * @deprecated Will be removed in upcoming major version
 * */
// oxlint-disable-next-line no-deprecated -- will fix in follow up PR
export function getDefaultTheme(): StudioTheme {
  return DEFAULT_THEME
}

/**
 * The default theme: it overrides nothing of the shared Sanity theme.
 *
 * @internal
 * @deprecated Will be removed in upcoming major version.
 * */
// oxlint-disable-next-line no-deprecated -- will fix in follow up PR
export const defaultTheme: StudioTheme = DEFAULT_THEME
