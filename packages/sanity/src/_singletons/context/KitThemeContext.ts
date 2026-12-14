import {createContext} from 'react'

import type {KitTheme} from '../../ui-kit/theme/types'

/**
 * The scheme, tone and numeric scales of the nearest `KitProvider` or `Card` of the Studio UI kit.
 * @internal
 */
export const KitThemeContext = createContext<KitTheme | null>(null)
