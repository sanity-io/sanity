import {Menu as UiMenu, MenuTrigger} from '@ui-sdk/react/menu'
import {type ReactNode, type Ref, useMemo} from 'react'

import {MenuHostContext, type MenuHostValue, type MenuPopoverOptions} from './context'

/** @public */
export interface MenuButtonProps {
  /** @beta Leaves focus where it is when the menu closes, instead of returning it to the button. */
  __unstable_disableRestoreFocusOnClose?: boolean
  /** The element that opens the menu. It is the menu's trigger, so it gets its ARIA attributes. */
  button: React.JSX.Element
  id: string
  /** The `Menu` to show. */
  menu?: React.JSX.Element
  onClose?: () => void
  onOpen?: () => void
  popover?: MenuPopoverOptions
  ref?: Ref<HTMLButtonElement | null>
}

/**
 * Same props as v4's `MenuButton`: `button` opens `menu`, and gets `id` as its element id and
 * `data-ui="MenuButton"`, so code
 * that looks the button up or points `aria-labelledby` at it keeps working. The UI SDK handles the
 * keyboard, focus and dismissal, so the button's own `onClick` and `onKeyDown` only run alongside
 * it.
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
      <MenuTrigger data-menu-id={id} data-ui="MenuButton" id={id} ref={ref} render={button} />
      <MenuHostContext value={host}>{menu}</MenuHostContext>
    </UiMenu>
  )
}
