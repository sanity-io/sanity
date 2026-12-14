import {Menu as UIMenu, type MenuDividerProps as UIMenuDividerProps} from '@sanity/ui'

/** @internal */
export type MenuDividerProps = UIMenuDividerProps

/**
 * A line between groups of rows in a menu.
 *
 * @internal
 */
export function MenuDivider(props: MenuDividerProps) {
  return <UIMenu.Divider {...props} />
}
