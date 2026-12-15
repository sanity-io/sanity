import {clsx} from 'clsx'
import {Children, type ElementType, type ReactNode} from 'react'

import {type Responsive} from '../../props'
import {box} from '../Box/Box.css'
import {inlineLayoutDefs} from '../shared/defs'
import {renderLayout} from '../shared/renderLayout'
import {type BoxOwnProps, type Polymorphic} from '../types'
import {inline} from './Inline.css'

/** @internal */
export type InlineProps<T extends ElementType = 'div'> = Polymorphic<
  T,
  BoxOwnProps & {
    as?: T
    /** The space between the children, in both directions; `0.5` is half of space 1 */
    gap?: Responsive<0.5 | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9>
  }
>

/**
 * Lays its children out in a row that wraps, `gap` apart in both directions. Each child sits in
 * its own `div`.
 * @internal
 */
export function Inline<T extends ElementType = 'div'>({children, ...props}: InlineProps<T>) {
  return renderLayout(
    'Inline',
    clsx(box, inline),
    {display: 'block', ...props, children: Children.map(children as ReactNode, wrapChild)},
    inlineLayoutDefs,
  )
}

function wrapChild(child: ReactNode) {
  return child ? <div>{child}</div> : child
}
