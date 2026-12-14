import {type ElementType} from 'react'

import {type GapProps, type Responsive} from '../../props'
import {box} from '../Box/Box.css'
import {flexLayoutDefs} from '../shared/defs'
import {renderLayout} from '../shared/renderLayout'
import {type BoxOwnProps, type FlexParentOwnProps, type Polymorphic} from '../types'

/** @internal */
export type FlexProps<T extends ElementType = 'div'> = Polymorphic<
  T,
  BoxOwnProps &
    FlexParentOwnProps &
    GapProps & {
      as?: T
      display?: Responsive<'flex' | 'inline-flex' | 'none'>
    }
>

/**
 * A flex container. Takes the `ui5` props (`alignItems`, `flexDirection`, …) and the v4 ones
 * (`align`, `direction`, …).
 * @internal
 */
export function Flex<T extends ElementType = 'div'>({display = 'flex', ...props}: FlexProps<T>) {
  return renderLayout('Flex', box, {display, ...props}, flexLayoutDefs)
}
