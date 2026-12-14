import {Menu as UiMenu, MenuTrigger} from '@ui-sdk/react/menu'
import {cloneElement, type ReactNode, type Ref, useMemo, useState} from 'react'
import {KitMenuHostContext} from 'sanity/_singletons'

import {type MenuHostValue, type MenuPopoverOptions} from './context'

/** @internal */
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
 * Same props as v4's `MenuButton`: `button` opens `menu`, and gets `id` as its element id and
 * `data-ui="MenuButton"`, so code that looks the button up or points `aria-labelledby` at it keeps
 * working. The UI SDK handles the keyboard, focus and dismissal, so the button's own `onClick` and
 * `onKeyDown` only run alongside it. A button that is a component (a `Button`) gets `selected`
 * while the menu is open.
 * @internal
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
  const [open, setOpen] = useState(false)
  const host = useMemo<MenuHostValue>(
    () => ({disableRestoreFocus, popover}),
    [disableRestoreFocus, popover],
  )

  return (
    <UiMenu
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen)
        if (nextOpen) onOpen?.()
        else onClose?.()
      }}
    >
      <MenuTrigger
        data-ui="MenuButton"
        id={id}
        ref={ref}
        render={
          // As in v4, a component for a button shows `selected` while its menu is open
          open && typeof button.type !== 'string' ? cloneElement(button, {selected: true}) : button
        }
      />
      <KitMenuHostContext value={host}>{menu}</KitMenuHostContext>
    </UiMenu>
  )
}
