import {
  cloneElement,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type ReactElement,
  type Ref,
  useCallback,
  useRef,
  useState,
} from 'react'

import {MenuPopover, type MenuPopoverProps} from './MenuPopover'
import {setRef} from './utils'

/** @public */
export interface MenuButtonProps {
  /** Keeps the focus where it is when the menu closes, instead of returning it to the button */
  __unstable_disableRestoreFocusOnClose?: boolean
  /**
   * The button that opens the menu. Its `onClick`, `onKeyDown` and `onMouseDown` run before the
   * handlers of `MenuButton`, which act on the event even when those called `preventDefault()`.
   * Disable the button to keep the menu closed. Enter, Space and ArrowDown open the menu on
   * `keydown`, ArrowUp opens it on the last item.
   */
  button: ReactElement
  id: string
  /** The `Menu` to show. It is cloned with the props that wire it to the button */
  menu?: ReactElement
  onClose?: () => void
  onOpen?: () => void
  popover?: Omit<MenuPopoverProps, 'content' | 'open'>
  ref?: Ref<HTMLButtonElement | null>
}

/**
 * The open state, with `onOpen` and `onClose` called when it changes. A hook because `setOpen`
 * reads a ref, which a component cannot hand to `cloneElement` under the React Compiler.
 */
function useOpenState(onOpen: (() => void) | undefined, onClose: (() => void) | undefined) {
  const [open, setOpenState] = useState(false)
  const openRef = useRef(false)

  const setOpen = useCallback(
    (action: boolean | ((current: boolean) => boolean), returnFocusTo?: HTMLElement | null) => {
      const nextOpen = typeof action === 'function' ? action(openRef.current) : action
      const changed = openRef.current !== nextOpen
      openRef.current = nextOpen
      if (changed) setOpenState(nextOpen)
      returnFocusTo?.focus()
      if (changed && openRef.current === nextOpen) {
        if (nextOpen) onOpen?.()
        else onClose?.()
      }
    },
    [onClose, onOpen],
  )

  return [open, setOpen] as const
}

/**
 * The button's ref callback: attaches the forwarded ref and keeps the button element in state. A
 * hook because the React Compiler rejects a component that hands a callback writing a ref to
 * `cloneElement`.
 */
function useButtonRef(
  forwardedRef: Ref<HTMLButtonElement | null> | undefined,
  setButtonElement: (element: HTMLButtonElement | null) => void,
) {
  return useCallback(
    (node: HTMLButtonElement | null) => {
      setButtonElement(node)
      return setRef(forwardedRef, node)
    },
    [forwardedRef, setButtonElement],
  )
}

/**
 * A button that opens a `Menu` in a popover, following the WAI-ARIA menu button pattern: Enter,
 * Space and ArrowDown open it on the first item, ArrowUp on the last, Escape closes it and returns
 * the focus to the button, and so does a press outside it. The popup is a Base UI popover.
 *
 * @public
 */
export function MenuButton(props: MenuButtonProps) {
  const {
    __unstable_disableRestoreFocusOnClose: disableRestoreFocusOnClose = false,
    button: buttonProp,
    id,
    menu: menuProp,
    onClose,
    onOpen,
    popover,
    ref: forwardedRef,
  } = props

  const [open, setOpen] = useOpenState(onOpen, onClose)
  const [shouldFocus, setShouldFocus] = useState<'first' | 'last' | null>(null)
  const [buttonElement, setButtonElement] = useState<HTMLButtonElement | null>(null)
  const [menuElements] = useState(() => new Set<HTMLElement>())

  const {
    onClick: onButtonClick,
    onKeyDown: onButtonKeyDown,
    onMouseDown: onButtonMouseDown,
  } = (buttonProp.props ?? {}) as {
    onClick?: (event: MouseEvent<HTMLButtonElement>) => void
    onKeyDown?: (event: KeyboardEvent<HTMLButtonElement>) => void
    onMouseDown?: (event: MouseEvent<HTMLButtonElement>) => void
    selected?: boolean
  }

  const handleButtonClick = useCallback(
    (event: MouseEvent<HTMLButtonElement>) => {
      onButtonClick?.(event)
      setOpen((current) => !current)
      setShouldFocus(null)
      setButtonElement(event.currentTarget)
    },
    [onButtonClick, setOpen],
  )

  const handleMouseDown = useCallback(
    (event: MouseEvent<HTMLButtonElement>) => {
      onButtonMouseDown?.(event)
      if (open) event.preventDefault()
    },
    [onButtonMouseDown, open],
  )

  const handleButtonKeyDown = useCallback(
    (event: KeyboardEvent<HTMLButtonElement>) => {
      onButtonKeyDown?.(event)
      if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        setOpen(true)
        setShouldFocus('first')
        setButtonElement(event.currentTarget)
      } else if (event.key === 'ArrowUp') {
        event.preventDefault()
        setOpen(true)
        setShouldFocus('last')
        setButtonElement(event.currentTarget)
      }
    },
    [onButtonKeyDown, setOpen],
  )

  const handleMenuClickOutside = useCallback(
    (event: globalThis.MouseEvent) => {
      const target = event.target
      if (
        target instanceof Node &&
        (!buttonElement || (target !== buttonElement && !buttonElement.contains(target)))
      ) {
        for (const element of menuElements) {
          if (target === element || element.contains(target)) return
        }
        setOpen(false)
      }
    },
    [buttonElement, menuElements, setOpen],
  )

  const returnFocusTo = disableRestoreFocusOnClose ? null : buttonElement

  const handleMenuEscape = useCallback(() => {
    setOpen(false, returnFocusTo)
  }, [returnFocusTo, setOpen])

  const handleBlur = useCallback(
    (event: FocusEvent<HTMLDivElement>) => {
      const target = event.relatedTarget
      if (target instanceof Node) {
        for (const element of menuElements) {
          if (element === target || element.contains(target)) return
        }
        setOpen(false)
      }
    },
    [menuElements, setOpen],
  )

  const handleItemClick = useCallback(() => {
    setOpen(false, returnFocusTo)
  }, [returnFocusTo, setOpen])

  const registerElement = useCallback(
    (element: HTMLElement) => {
      menuElements.add(element)
      return () => {
        menuElements.delete(element)
      }
    },
    [menuElements],
  )

  const setButton = useButtonRef(forwardedRef, setButtonElement)

  const menu =
    menuProp &&
    cloneElement(menuProp as ReactElement<Record<string, unknown>>, {
      'aria-labelledby': id,
      'onBlurCapture': handleBlur,
      'onClickOutside': handleMenuClickOutside,
      'onEscape': handleMenuEscape,
      'onItemClick': handleItemClick,
      'originElement': buttonElement,
      registerElement,
      shouldFocus,
    })

  const button = cloneElement(buttonProp as ReactElement<Record<string, unknown>>, {
    'data-ui': 'MenuButton',
    id,
    'onClick': handleButtonClick,
    'onKeyDown': handleButtonKeyDown,
    'onMouseDown': handleMouseDown,
    'aria-haspopup': true,
    'aria-expanded': open,
    'ref': setButton,
    'selected': (buttonProp.props as {selected?: boolean}).selected ?? open,
  })

  return (
    <>
      {button}
      {menu && (
        <MenuPopover
          anchorElement={buttonElement}
          open={open}
          popover={{'data-ui': 'MenuButton__popover', ...popover}}
        >
          {menu}
        </MenuPopover>
      )}
    </>
  )
}
