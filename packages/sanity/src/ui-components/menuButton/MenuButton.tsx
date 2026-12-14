import {type RefAttributes} from 'react'

import {
  MenuButton as UIMenuButton,
  type MenuButtonProps as UIMenuButtonProps,
  type PopoverProps,
} from '../../ui-kit'

/** @internal */
export type MenuButtonProps = Omit<UIMenuButtonProps, 'popover'> & {
  popover?: Omit<PopoverProps, 'animate' | 'content' | 'open'>
}

/**
 * Customized Sanity UI <MenuButton> that enforces popover animation.
 *
 * @internal
 */
export function MenuButton(props: MenuButtonProps & RefAttributes<HTMLButtonElement>) {
  const {ref, popover, ...rest} = props
  // The kit's menu popup always renders into the portal element, so a named portal
  // (`portal="default"`) is the same as `portal`, and it has no `inherit` tone: it is `default`
  const portal = typeof popover?.portal === 'string' ? true : popover?.portal
  const tone = popover?.tone === 'inherit' ? undefined : popover?.tone
  // `PopoverProps` is wider than the kit's `MenuPopoverProps` (`width` arrays); the kit reads
  // what it supports
  const kitPopover = {...popover, portal, tone, animate: true} as UIMenuButtonProps['popover']
  return <UIMenuButton {...rest} ref={ref} popover={kitPopover} />
}
