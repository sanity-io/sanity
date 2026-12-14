import {type HTMLProps, type RefAttributes} from 'react'

import {Popover as KitPopover, type PopoverProps as KitPopoverProps} from '../../kit'

/** @internal */
export type PopoverProps = KitPopoverProps

/**
 * Customized Studio kit <Popover> that defaults to `animate=true`
 *
 * All Popovers in the studio should be animated by default
 *
 * @internal
 */
export function Popover(
  props: PopoverProps &
    Omit<HTMLProps<HTMLDivElement>, 'as' | 'children' | 'content' | 'width'> &
    RefAttributes<HTMLDivElement>,
) {
  const {ref, animate = true, ...restProps} = props
  return <KitPopover {...restProps} animate={animate} ref={ref} />
}
