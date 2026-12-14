import {
  cloneElement,
  type KeyboardEvent,
  type MouseEvent,
  type ReactElement,
  type Ref,
  type RefAttributes,
  useId,
  useImperativeHandle,
  useState,
} from 'react'

import {withElementRef} from '../_shared/withElementRef'
import {Popover, type PopoverProps} from '../popover/Popover'

/** @internal */
export type MenuButtonProps = {
  /**
   * Its `onClick` and `onKeyDown` run before `MenuButton`'s handlers. Disable the button to keep
   * its menu closed. Enter and Space open the menu on `keydown` and don't trigger `onClick`.
   */
  button: React.JSX.Element
  id: string
  menu?: React.JSX.Element
  onClose?: () => void
  onOpen?: () => void
  popover?: Omit<PopoverProps, 'animate' | 'content' | 'open'>
  __unstable_disableRestoreFocusOnClose?: boolean
}

type ButtonElementProps = {
  'onClick'?: (event: MouseEvent<HTMLElement>) => void
  'onKeyDown'?: (event: KeyboardEvent<HTMLElement>) => void
  'disabled'?: boolean
  'aria-disabled'?: boolean
  'selected'?: boolean
}

type MenuElementProps = {id?: string}

/**
 * Customized menu button that follows the WAI-ARIA specification for menu buttons: it opens the
 * `menu` in an animated popover from its `button`, with the first or last row focused when a key
 * opened it, and closes it on Escape, on a press outside and when a row is clicked.
 *
 * @internal
 */
export function MenuButton(props: MenuButtonProps & RefAttributes<HTMLButtonElement>) {
  const {
    ref,
    button,
    id,
    menu,
    onClose,
    onOpen,
    popover,
    __unstable_disableRestoreFocusOnClose: disableRestoreFocus,
  } = props
  const [open, setOpen] = useState(false)
  const [shouldFocus, setShouldFocus] = useState<'first' | 'last' | null>(null)
  const [buttonElement, setButtonElement] = useState<HTMLElement | null>(null)
  const generatedId = useId()
  useImperativeHandle(ref, () => buttonElement as HTMLButtonElement, [buttonElement])
  const menuId = menu?.props && (menu.props as MenuElementProps).id
  const resolvedMenuId = menuId ?? `${id || generatedId}-menu`

  const buttonProps = button.props as ButtonElementProps
  const isDisabled = Boolean(buttonProps.disabled || buttonProps['aria-disabled'])

  const openMenu = (focus: 'first' | 'last' | null) => {
    if (isDisabled || open) return
    setShouldFocus(focus)
    setOpen(true)
    onOpen?.()
  }

  const closeMenu = (restoreFocus: boolean) => {
    if (!open) return
    setOpen(false)
    onClose?.()
    if (restoreFocus && !disableRestoreFocus) buttonElement?.focus()
  }

  const handleClick = (event: MouseEvent<HTMLElement>) => {
    buttonProps.onClick?.(event)
    if (open) closeMenu(true)
    // A click from the keyboard has no pointer: it opens the menu on its first row
    else openMenu(event.detail === 0 ? 'first' : null)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    buttonProps.onKeyDown?.(event)
    if (event.defaultPrevented) return
    if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown') {
      event.preventDefault()
      openMenu('first')
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      openMenu('last')
    }
  }

  const buttonWithProps = withElementRef<HTMLButtonElement>(
    button,
    {
      'aria-controls': open ? resolvedMenuId : undefined,
      'aria-expanded': open,
      'aria-haspopup': 'menu',
      id,
      'onClick': handleClick,
      'onKeyDown': handleKeyDown,
      // A button component shows it is pressed while its menu is open, as it did for the
      // `@sanity/ui` menu button. An element name takes no such prop.
      ...(typeof button.type === 'string' ? null : {selected: open || buttonProps.selected}),
    },
    setButtonElement,
  )

  const menuWithProps = menu
    ? cloneElement(menu as ReactElement<Record<string, unknown>>, {
        'aria-labelledby': id,
        'id': resolvedMenuId,
        'onClickOutside': () => closeMenu(false),
        'onEscape': () => closeMenu(true),
        'onItemClick': () => closeMenu(true),
        'originElement': buttonElement,
        'shouldFocus': shouldFocus,
      })
    : null

  return (
    <>
      {buttonWithProps}
      <Popover
        {...popover}
        animate
        content={open ? menuWithProps : null}
        open={open && Boolean(menu)}
        referenceElement={buttonElement}
      />
    </>
  )
}
