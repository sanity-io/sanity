import {type ColorTintKey} from '@sanity/color'

/**
 * @internal
 * @deprecated Studio v8 removes this, together with `buildLegacyTheme`.
 */

export type LegacyThemeTints = {[key in ColorTintKey]: string}

/**
 * Properties that can be used to override the default theme.
 *
 * @public
 * @deprecated Use `buildTheme` from `@sanity/ui/theme` (or from `@sanity/themer`) instead of `buildLegacyTheme`. Studio v8 removes this.
 */
export interface LegacyThemeProps {
  '--font-family-monospace': string
  '--font-family-base': string

  '--black': string
  '--white': string

  '--brand-primary': string

  '--component-bg': string
  '--component-text-color': string

  '--default-button-color': string
  '--default-button-primary-color': string
  '--default-button-success-color': string
  '--default-button-warning-color': string
  '--default-button-danger-color': string

  '--focus-color': string

  '--gray-base': string
  '--gray': string

  '--main-navigation-color': string
  '--main-navigation-color--inverted': string

  '--state-info-color': string
  '--state-success-color': string
  '--state-warning-color': string
  '--state-danger-color': string

  /**
   * @deprecated this theme property is not configurable within the studio
   */
  '--screen-medium-break': string
  /**
   * @deprecated this theme property is not configurable within the studio
   */
  '--screen-default-break': string
  /**
   * @deprecated this theme property is not configurable within the studio
   */
  '--screen-large-break': string
  /**
   * @deprecated this theme property is not configurable within the studio
   */
  '--screen-xlarge-break': string
}
