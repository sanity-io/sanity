import {use} from 'react'

import {KitThemeContext} from '../../_singletons/context/KitThemeContext'
import {DEFAULT_KIT_THEME} from './kitTheme'
import {type KitTheme} from './types'

/**
 * The scheme and tone of the nearest `KitProvider` or `Card`, and the numeric scales of the
 * theme (space, radius, media, container, avatar sizes and font scales, all in px). Without a
 * `KitProvider` it returns the light, default-tone theme.
 * @internal
 */
export function useKitTheme(): KitTheme {
  return use(KitThemeContext) ?? DEFAULT_KIT_THEME
}
