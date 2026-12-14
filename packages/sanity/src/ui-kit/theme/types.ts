import {type KitScales} from './tokens'

/** @internal */
export type KitScheme = 'light' | 'dark'

/**
 * The tones a `Card` or the `KitProvider` can have. `neutral` is the muted gray surface of v4's
 * neutral tone, which the Sanity theme calls `transparent`.
 * @internal
 */
export type KitTone =
  | 'default'
  | 'transparent'
  | 'neutral'
  | 'primary'
  | 'suggest'
  | 'positive'
  | 'caution'
  | 'critical'

/**
 * What `useKitTheme()` returns: the scheme and tone of the nearest `KitProvider` or `Card`, and
 * the numeric scales of the theme.
 * @internal
 */
export interface KitTheme extends KitScales {
  scheme: KitScheme
  tone: KitTone
  /**
   * Set by a `Card` that renders as a `button` or an `a`, for what is below it: the variables of
   * its states reach everything inside, so a nested `Card` sets its own again.
   */
  interactive?: boolean
}
