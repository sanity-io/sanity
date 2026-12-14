import {type StudioTheme} from '../types'
import {_buildLegacyCssVariables} from './cssVariables'
import {_isDark} from './helpers'
import {type LegacyThemeProps} from './types'

/**
 * Build a Studio theme from legacy CSS properties.
 *
 * The result carries the properties as overrides of the custom properties of the shared Sanity
 * theme, which the Studio sets on the document root.
 *
 * @example
 * ```tsx
 * import {buildLegacyTheme, defineConfig} from 'sanity'
 *
 * export default defineConfig({
 *   // project configuration ...
 *
 *   // Customize theming
 *   theme: buildLegacyTheme({
 *     '--black': '#000',
 *     '--gray': '#777',
 *     '--focus-color': '#00f',
 *   })
 * })
 * ```
 *
 * @param partialLegacyTheme - Properties to override the theme with. See {@link LegacyThemeProps}
 * @public
 * @deprecated Studio v8 removes this.
 */
// oxlint-disable-next-line no-deprecated -- will fix in follow up PR
export function buildLegacyTheme(partialLegacyTheme: Partial<LegacyThemeProps>): StudioTheme {
  const legacyTheme = resolveLegacyTheme(partialLegacyTheme)

  return {
    __dark: _isDark(
      legacyTheme['--component-bg'] ?? DEFAULT_COMPONENT_BG,
      legacyTheme['--component-text-color'] ?? DEFAULT_COMPONENT_TEXT_COLOR,
    ),
    __legacy: true,
    __cssVariables: _buildLegacyCssVariables(legacyTheme),
  }
}

const DEFAULT_COMPONENT_BG = '#fff'
const DEFAULT_COMPONENT_TEXT_COLOR = '#000'

/**
 * Fills in the properties that derive from another one, the way the legacy theme always did.
 * Only properties that the caller set, or that derive from one, are present in the result.
 */
// oxlint-disable-next-line no-deprecated -- will fix in follow up PR
function resolveLegacyTheme(legacyTheme: Partial<LegacyThemeProps>): Partial<LegacyThemeProps> {
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  const props: Partial<LegacyThemeProps> = {...legacyTheme}
  const brandPrimary = legacyTheme['--brand-primary']

  if (brandPrimary) {
    props['--focus-color'] = legacyTheme['--focus-color'] || brandPrimary
    props['--default-button-primary-color'] =
      legacyTheme['--default-button-primary-color'] || brandPrimary
    props['--state-info-color'] = brandPrimary
  }
  const black = legacyTheme['--black']
  if (black) {
    props['--main-navigation-color'] = legacyTheme['--main-navigation-color'] || black
  }
  const white = legacyTheme['--white']
  if (white) {
    props['--main-navigation-color--inverted'] =
      legacyTheme['--main-navigation-color--inverted'] || white
  }

  return props
}
