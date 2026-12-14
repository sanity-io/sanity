import {type StyleXStyles} from '@stylexjs/stylex'
import {MenuSeparator} from '@ui-sdk/react/menu'
import {type HTMLProps} from 'react'

import {sx} from '../sx'
import {menuStyles} from './menuStyles'

/** @public */
export interface MenuDividerProps extends Omit<
  HTMLProps<HTMLDivElement>,
  'as' | 'children' | 'ref'
> {
  /** StyleX styles from the caller, applied last. */
  xstyle?: StyleXStyles
}

/**
 * A line between groups of menu items.
 * @internal
 */
export function MenuDivider(props: MenuDividerProps) {
  const {className, style, xstyle, ...rest} = props
  return (
    <MenuSeparator
      data-ui="MenuDivider"
      {...rest}
      {...sx([menuStyles.separator, xstyle], className, style)}
    />
  )
}
