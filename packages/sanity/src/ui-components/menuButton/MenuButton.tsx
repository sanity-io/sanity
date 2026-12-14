import {type RefAttributes} from 'react'

import {MenuButton as KitMenuButton, type MenuButtonProps as KitMenuButtonProps} from '../../kit'

/** @internal */
export type MenuButtonProps = Omit<KitMenuButtonProps, 'popover' | 'ref'> & {
  popover?: Omit<NonNullable<KitMenuButtonProps['popover']>, 'animate' | 'content' | 'open'>
}

/**
 * Customized Studio kit <MenuButton>. The kit's menu popup always animates.
 *
 * @internal
 */
export function MenuButton(props: MenuButtonProps & RefAttributes<HTMLButtonElement>) {
  return <KitMenuButton {...props} />
}
