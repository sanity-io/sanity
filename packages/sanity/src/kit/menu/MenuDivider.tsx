import * as stylex from '@stylexjs/stylex'
import {MenuSeparator} from '@ui-sdk/react/menu'
import {type HTMLProps, use} from 'react'
import {KitMenuItemsContext} from 'sanity/_singletons'

import {sx} from '../sx'
import {menuStyles} from './menuStyles'

const styles = stylex.create({
  // v4's divider outside a menu: a hairline with no margin, as it is in the list of a v4 menu
  plain: {
    backgroundColor: 'var(--card-hairline-soft-color)',
    borderWidth: 0,
    flexShrink: 0,
    height: 1,
    margin: 0,
  },
})

/** @public */
export interface MenuDividerProps extends Omit<
  HTMLProps<HTMLDivElement>,
  'as' | 'children' | 'ref'
> {
  /** StyleX styles from the caller, applied last. */
  xstyle?: stylex.StyleXStyles
}

/**
 * A line between groups of menu items. As in v4 it renders anywhere: outside a `Menu` it is a plain
 * `hr`, because the UI SDK's separator throws without the menu around it.
 * @internal
 */
export function MenuDivider(props: MenuDividerProps) {
  const {className, style, xstyle, ...rest} = props
  const inMenu = use(KitMenuItemsContext) !== null

  if (!inMenu) {
    return (
      <hr
        data-ui="MenuDivider"
        {...(rest as HTMLProps<HTMLHRElement>)}
        {...sx([styles.plain, xstyle], className, style)}
      />
    )
  }

  return (
    <MenuSeparator
      data-ui="MenuDivider"
      {...rest}
      {...sx([menuStyles.separator, xstyle], className, style)}
    />
  )
}
