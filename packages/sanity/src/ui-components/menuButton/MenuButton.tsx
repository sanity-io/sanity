import {type RefAttributes} from 'react'

import {MenuButton as UIMenuButton, type MenuButtonProps as UIMenuButtonProps} from '../../ui-kit'

/** @internal */
export type MenuButtonProps = Omit<UIMenuButtonProps, 'popover'> & {
  popover?: Omit<NonNullable<UIMenuButtonProps['popover']>, 'animate'>
}

/**
 * Customized Sanity UI <MenuButton> that enforces popover animation.
 *
 * @internal
 */
export function MenuButton(props: MenuButtonProps & RefAttributes<HTMLButtonElement>) {
  const {ref, popover, ...rest} = props
  return <UIMenuButton {...rest} ref={ref} popover={{...popover, animate: true}} />
}
