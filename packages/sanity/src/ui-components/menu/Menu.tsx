import {type RefAttributes} from 'react'

import {Menu as KitMenu, type MenuProps as KitMenuProps} from '../../kit'

/** @internal */
export type MenuProps = KitMenuProps & RefAttributes<HTMLDivElement>

/**
 * Customized Studio kit <Menu>. Studio menus import it instead of the kit one, so a change to
 * every studio menu has a single place to go. It keeps the kit's inset of 4px on every side, the
 * same as the menus the kit renders itself, such as the submenu of a `MenuGroup`.
 *
 * @internal
 */
export function Menu(props: MenuProps) {
  return <KitMenu {...props} />
}
