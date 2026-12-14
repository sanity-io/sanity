import {type ComponentPropsWithRef, type ElementType} from 'react'

import {TooltipDelayGroupProvider} from './TooltipDelayGroupProvider'

/** The delay before the first tooltip of a group opens, as in `ui5` */
const TOOLTIP_GROUP_OPEN_DELAY = 500

/** @public */
export type TooltipGroupProps<T extends ElementType = 'div'> = {as?: T} & Omit<
  ComponentPropsWithRef<T>,
  'as'
>

/**
 * An element that groups the tooltips inside it: the first one waits a moment before it opens, so
 * that passing the pointer over a control does not flash one; once one is open, its neighbours open
 * without waiting. The `ui5` `TooltipGroup`.
 *
 * @public
 */
export function TooltipGroup<T extends ElementType = 'div'>(
  props: TooltipGroupProps<T>,
): React.JSX.Element {
  const {as, children, ...rest} = props
  const Component: ElementType = as || 'div'

  return (
    <TooltipDelayGroupProvider delay={{open: TOOLTIP_GROUP_OPEN_DELAY, close: 0}}>
      <Component data-ui="TooltipGroup" {...rest}>
        {children}
      </Component>
    </TooltipDelayGroupProvider>
  )
}
