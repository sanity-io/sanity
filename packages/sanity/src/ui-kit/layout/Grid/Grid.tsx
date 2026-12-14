import {type ElementType} from 'react'

import {type GapProps, type Responsive} from '../../props'
import {box} from '../Box/Box.css'
import {gridLayoutDefs} from '../shared/defs'
import {renderLayout} from '../shared/renderLayout'
import {type BoxOwnProps, type GridParentOwnProps, type Polymorphic} from '../types'

/** @internal */
export type GridProps<T extends ElementType = 'div'> = Polymorphic<
  T,
  BoxOwnProps &
    GridParentOwnProps &
    GapProps & {
      as?: T
      display?: Responsive<'grid' | 'inline-grid' | 'none'>
    }
>

/**
 * A CSS grid container. Takes the `ui5` props (`gridTemplateColumns`, …) and the v4 ones
 * (`columns`, `autoRows`, `gapX`, …), where a number of columns is that many equal tracks.
 * @internal
 */
export function Grid<T extends ElementType = 'div'>({display = 'grid', ...props}: GridProps<T>) {
  return renderLayout('Grid', box, {display, ...props}, gridLayoutDefs)
}
