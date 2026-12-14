import {createContext} from 'react'

/**
 * `true` below the content of a `MenuButton` or `MenuGroup`, which draws the menu's `role="menu"`
 * list itself. A `Menu` below it only lays its rows out.
 *
 * @internal
 */
export const MenuContentContext = createContext<boolean>(false)
