import {type ElementType} from 'react'

import {type Responsive} from '../../props'
import {boxLayoutDefs} from '../shared/defs'
import {renderLayout} from '../shared/renderLayout'
import {type BoxDisplay, type BoxOwnProps, type Polymorphic} from '../types'
import {box} from './Box.css'

/** @internal */
export type BoxProps<T extends ElementType = 'div'> = Polymorphic<
  T,
  BoxOwnProps & {
    as?: T
    /** The CSS `display`, `block` by default; `hidden` still hides the box */
    display?: Responsive<BoxDisplay>
  }
>

/**
 * A basic layout wrapper with utility props for spacing, size, overflow, flex and grid item
 * placement, borders, radius and shadow.
 * @internal
 */
export function Box<T extends ElementType = 'div'>({display = 'block', ...props}: BoxProps<T>) {
  return renderLayout('Box', box, {display, ...props}, boxLayoutDefs)
}
