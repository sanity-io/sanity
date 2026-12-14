import {Menu as UIMenu, type MenuDividerProps as UIMenuDividerProps} from 'ui5'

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
