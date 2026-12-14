import {Tooltip as TooltipPrimitive} from '@base-ui/react/tooltip'
import {type ReactNode} from 'react'
import {KitTooltipDelayGroupContext} from 'sanity/_singletons'

import {type Delay} from './Tooltip'

/** @public */
export interface TooltipDelayGroupProviderProps {
  children?: ReactNode
  /**
   * Handles the delays to open or close a tooltip inside a group
   *
   * If only a `number` is passed, it will be used for both opening and closing.
   *
   * If an object `{open: number; close:number}` is passed, it can be used to set different delays for each action.
   */
  delay: Delay
}

/**
 * Provides the delay of a group of tooltips. Once one of them has opened, the others in the
 * group open without a delay until the pointer has left them all for a short while.
 *
 * @public
 */
export function TooltipDelayGroupProvider(
  props: TooltipDelayGroupProviderProps,
): React.JSX.Element {
  const {children, delay} = props
  const openDelay = typeof delay === 'number' ? delay : (delay.open ?? 0)
  const closeDelay = typeof delay === 'number' ? delay : (delay.close ?? 0)

  return (
    <TooltipPrimitive.Provider closeDelay={closeDelay} delay={openDelay}>
      <KitTooltipDelayGroupContext value>{children}</KitTooltipDelayGroupContext>
    </TooltipPrimitive.Provider>
  )
}
