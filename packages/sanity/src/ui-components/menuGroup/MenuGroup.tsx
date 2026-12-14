import {type ComponentProps} from 'react'

import {MenuGroup as KitMenuGroup, type MenuGroupProps as KitMenuGroupProps} from '../../kit'
import {Tooltip, type TooltipProps} from '../tooltip/Tooltip'

/** @internal */
export type MenuGroupProps = Pick<
  KitMenuGroupProps,
  'icon' | 'popover' | 'text' | 'tone' | 'xstyle'
>

/**
 * Customized Studio kit <MenuGroup> component with pre-defined layout options.
 *
 * @internal
 */
export const MenuGroup = (
  props: MenuGroupProps &
    Omit<ComponentProps<'button'>, 'as' | 'height' | 'ref' | 'tabIndex' | 'popover'> & {
      tooltipProps?: TooltipProps | null
    },
) => {
  const {tooltipProps, ...rest} = props

  const children = <KitMenuGroup {...rest} fontSize={1} padding={3} />

  if (tooltipProps) {
    return (
      <Tooltip content={tooltipProps?.content} {...tooltipProps}>
        {/* This div is needed to make the tooltip work in disabled menu items */}
        <div>{children}</div>
      </Tooltip>
    )
  }

  return children
}
