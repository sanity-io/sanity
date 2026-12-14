import {type ElementType} from 'react'

import {baseStyles, type LayoutProps} from './layout'
import {layoutElement} from './layoutElement'
import {type KitOwnProps, type KitProps} from './types'

export interface BoxOwnProps extends LayoutProps, KitOwnProps {}

export type BoxProps<E extends ElementType = 'div'> = KitProps<BoxOwnProps, E>

/**
 * A block with the kit's layout props: padding, margin, flex and grid item props, borders, radius
 * and shadow, each of them taking an array for several breakpoints.
 * @internal
 */
export function Box<E extends ElementType = 'div'>(props: BoxProps<E>) {
  return layoutElement('Box', 'div', [baseStyles.minSize], props)
}
