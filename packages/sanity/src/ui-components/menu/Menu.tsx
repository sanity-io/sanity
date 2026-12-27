/* oxlint-disable no-restricted-imports */
import {Menu as UIMenu} from '@sanity/ui/menu'
import {type ComponentProps, type RefAttributes} from 'react'

/** @internal */
export type MenuProps = ComponentProps<typeof UIMenu> & RefAttributes<HTMLDivElement>

/**
 * Customized Sanity UI <Menu>. Studio menus import it instead of the `@sanity/ui` one, so a change
 * to every studio menu has a single place to go. It keeps the `@sanity/ui` inset of 4px on every
 * side, the same as the menus `@sanity/ui` renders itself, such as the submenu of a `MenuGroup`.
 *
 * @internal
 */
export function Menu(props: MenuProps) {
  return <UIMenu {...props} />
}
