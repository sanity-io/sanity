import {createContext} from 'react'

import type {MenuItemsValue} from '../../kit/menu/context'

/**
 * Set by the kit's `Menu` for the items inside it.
 *
 * @internal
 */
export const KitMenuItemsContext = createContext<MenuItemsValue | null>(null)
