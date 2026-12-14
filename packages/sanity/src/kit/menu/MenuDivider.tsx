import {MenuSeparator} from '@ui-sdk/react/menu'
import {type ComponentProps} from 'react'

import {sx} from '../sx'
import {menuStyles} from './menuStyles'

/** @public */
export type MenuDividerProps = Omit<ComponentProps<typeof MenuSeparator>, 'children'>

/** A line between groups of menu items. */
export function MenuDivider(props: MenuDividerProps) {
  const {className, style, ...rest} = props
  return (
    <MenuSeparator
      {...rest}
      {...sx(menuStyles.separator, className as string, style as never)}
      data-ui="MenuDivider"
    />
  )
}
