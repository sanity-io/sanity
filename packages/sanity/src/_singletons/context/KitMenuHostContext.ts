import {createContext} from 'react'

import type {MenuHostValue} from '../../kit/menu/context'

/**
 * Set by the kit's `MenuButton` (and `MenuGroup`) so the `Menu` inside renders the popup that
 * belongs to it.
 *
 * @internal
 */
export const KitMenuHostContext = createContext<MenuHostValue | null>(null)
