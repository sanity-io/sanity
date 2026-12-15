import {clsx} from 'clsx'
import {type ComponentPropsWithRef, type ElementType} from 'react'

import {menuDivider} from './MenuDivider.css'

/** @public */
export type MenuDividerProps<E extends ElementType = 'hr'> = {as?: E} & Omit<
  ComponentPropsWithRef<E>,
  'as'
>

/**
 * A line between groups of items.
 *
 * @public
 */
export function MenuDivider<E extends ElementType = 'hr'>(props: MenuDividerProps<E>) {
  const {as = 'hr', className, ...rest} = props as MenuDividerProps<ElementType>
  const Component: ElementType = as
  return <Component data-ui="MenuDivider" {...rest} className={clsx(menuDivider, className)} />
}
