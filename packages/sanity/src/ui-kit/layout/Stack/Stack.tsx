import {clsx} from 'clsx'
import {type ElementType} from 'react'

import {type GapProps, type Responsive} from '../../props'
import {box} from '../Box/Box.css'
import {stackLayoutDefs} from '../shared/defs'
import {renderLayout} from '../shared/renderLayout'
import {type BoxOwnProps, type Polymorphic} from '../types'
import {stack} from './Stack.css'

/** @internal */
export type StackProps<T extends ElementType = 'div'> = Polymorphic<
  T,
  BoxOwnProps &
    Pick<GapProps, 'gap'> & {
      as?: T
      display?: Responsive<'grid' | 'none'>
    }
>

/**
 * Places its children on top of each other, one column wide, `gap` apart.
 * @internal
 */
export function Stack<T extends ElementType = 'div'>({display = 'grid', ...props}: StackProps<T>) {
  return renderLayout('Stack', clsx(box, stack), {display, ...props}, stackLayoutDefs)
}
