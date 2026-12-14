import {type KitScales} from './tokens'

/** @internal */
export type KitScheme = 'light' | 'dark'

/**
 * The tones a `Card` or the `KitProvider` can have. `neutral` renders with the default tone's
 * colours, as the Sanity theme has no separate neutral surface.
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
}
