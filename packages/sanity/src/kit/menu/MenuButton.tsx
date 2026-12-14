import {Menu as UiMenu, MenuTrigger} from '@ui-sdk/react/menu'
import {type ReactNode, type Ref, useMemo} from 'react'
import {KitMenuHostContext} from 'sanity/_singletons'

import {type MenuHostValue, type MenuPopoverOptions} from './context'

/** @public */
export interface MenuButtonProps {
  /** @beta Leaves focus where it is when the menu closes, instead of returning it to the button. */
  __unstable_disableRestoreFocusOnClose?: boolean
  /** The element that opens the menu. It is the menu's trigger, so it gets its ARIA attributes. */
  button: React.JSX.Element
  /** The button's DOM `id`, as v4 set it. */
  id: string
  /** The `Menu` to show. */
  menu?: React.JSX.Element
  onClose?: () => void
  onOpen?: () => void
  popover?: MenuPopoverOptions
  ref?: Ref<HTMLButtonElement | null>
}

/**
 * Same props as v4's `MenuButton`: `button` opens `menu`. The UI SDK handles the keyboard, focus
 * and dismissal, so the button's own `onClick` and `onKeyDown` only run alongside it.
 */
export function MenuButton(props: MenuButtonProps): ReactNode {
  const {
    __unstable_disableRestoreFocusOnClose: disableRestoreFocus,
    button,
    id,
    menu,
    onClose,
    onOpen,
    popover,
    ref,
  } = props
  const host = useMemo<MenuHostValue>(
    () => ({disableRestoreFocus, popover}),
    [disableRestoreFocus, popover],
  )

  return (
    <UiMenu
      onOpenChange={(open) => {
        if (open) onOpen?.()
        else onClose?.()
      }}
    >
      <MenuTrigger id={id} ref={ref} render={button} />
      <KitMenuHostContext value={host}>{menu}</KitMenuHostContext>
    </UiMenu>
  )
}
