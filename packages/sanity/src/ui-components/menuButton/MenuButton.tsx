import {Menu as UIMenu} from '@sanity/ui'
import {clsx} from 'clsx'
import {
  cloneElement,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
  type RefAttributes,
  type SyntheticEvent,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react'
import {MenuContentContext} from 'sanity/_singletons'

import {composeRefs} from '../hooks/composeRefs'
import {menuContent} from '../menu/Menu.css'
import {eligibleMenuRows, handleMenuNavigationKeys} from '../menu/menuNavigation'
import {type PopoverProps} from '../popover/Popover'
import {constrainedSize, matchesReferenceWidth} from '../popover/Popover.css'
import {toneClassName} from '../tones/tones'

/**
 * The options of the popover that holds the menu. Of the `Popover` props, `placement`,
 * `constrainSize`, `matchReferenceWidth`, `tone` and `className` take effect.
 *
 * @internal
 */
export type MenuButtonPopoverProps = Omit<
  PopoverProps,
  'children' | 'content' | 'open' | 'referenceElement'
> & {className?: string}

/** @internal */
export interface MenuButtonProps {
  /** The element that opens the menu. It takes the menu's `id`, and handlers for click and keys. */
  button: ReactElement
  /** The menu to show: a `Menu`, or its rows. */
  menu: ReactNode
  /** Names the button, and prefixes the id of the menu. */
  id?: string
  /** Called after the menu closed. */
  onClose?: () => void
  /** Called after the menu opened. */
  onOpen?: () => void
  popover?: MenuButtonPopoverProps
  /**
   * Leave the focus where it is when the menu closes. By default it goes back to the button, when
   * it was in the menu.
   */
  __unstable_disableRestoreFocusOnClose?: boolean
}

/** One ref for the trigger: the one it came with, and the one `MenuButton` was given. */
function useTriggerRef(
  trigger: ReactElement<Record<string, unknown>>,
  ref: Ref<HTMLButtonElement> | undefined,
) {
  const own = (trigger.props as {ref?: Ref<HTMLButtonElement>}).ref
  return useMemo(() => composeRefs<HTMLButtonElement>(own, ref), [own, ref])
}

function CloneTrigger(props: {
  element: ReactElement<Record<string, unknown>>
  triggerProps: Record<string, unknown>
}) {
  return cloneElement(props.element, props.triggerProps)
}

function isPopoverOpen(element: HTMLElement): boolean {
  return element.matches(':popover-open')
}

/** The rows of the menu a trigger opens, in the order the arrow keys move through them. */
function menuItems(popover: HTMLElement): HTMLElement[] {
  const list = popover.querySelector('[role="menu"]')
  return list ? eligibleMenuRows(list) : []
}

const MENU_ITEM = '[role^="menuitem"]'
const SUBMENU_TRIGGER = '[aria-haspopup="menu"]'
const DISABLED_ITEM = ':disabled, [aria-disabled="true"]'

/**
 * Customized Sanity UI <MenuButton> that opens its menu from any `button` element, over
 * `@sanity/ui` 5's native-popover menu. Choosing a row closes the menu.
 *
 * @internal
 */
export function MenuButton(props: MenuButtonProps & RefAttributes<HTMLButtonElement>) {
  const {
    __unstable_disableRestoreFocusOnClose: disableRestoreFocusOnClose,
    menu,
    id: idProp,
    onClose,
    onOpen,
    popover,
    ref,
  } = props
  const button = props.button as ReactElement<Record<string, unknown>>
  const reactId = useId()
  const id = (idProp ?? reactId).replaceAll(/[^\w-]/g, '')
  const menuId = `${id}-menu`
  const menuRef = useRef<HTMLDivElement | null>(null)
  /** Whether a pointer press on the button found the menu open: the press itself closes it. */
  const openAtPointerDown = useRef(false)
  const [expanded, setExpanded] = useState(false)

  const buttonProps = button.props as {
    onClick?: (event: MouseEvent<HTMLElement>) => void
    onKeyDown?: (event: KeyboardEvent<HTMLElement>) => void
    onPointerDown?: (event: PointerEvent<HTMLElement>) => void
    style?: CSSProperties
  }

  const triggerElement = useRef<HTMLElement | null>(null)
  const buttonRef = useTriggerRef(button, ref)

  const show = (source: HTMLElement, focus: 'menu' | 'first' | 'last') => {
    const element = menuRef.current
    if (!element) return
    triggerElement.current = source
    if (!isPopoverOpen(element)) element.showPopover({source})
    const items = menuItems(element)
    if (focus === 'first') items[0]?.focus()
    else if (focus === 'last') items[items.length - 1]?.focus()
    else {
      // Opened with the pointer: the focus goes to the chosen row, or else to the list, so the
      // keys work without showing a focus ring on a row nobody picked
      const chosen = items.find((row) => row.matches('[data-selected], [aria-checked="true"]'))
      const target = chosen ?? element.querySelector<HTMLElement>('[role="menu"]')
      target?.focus({focusVisible: false})
    }
  }

  const hide = () => {
    const element = menuRef.current
    if (element && isPopoverOpen(element)) element.hidePopover()
  }

  const handlePointerDown = (event: PointerEvent<HTMLElement>) => {
    buttonProps.onPointerDown?.(event)
    const element = menuRef.current
    openAtPointerDown.current = element ? isPopoverOpen(element) : false
  }

  const handleClick = (event: MouseEvent<HTMLElement>) => {
    buttonProps.onClick?.(event)
    if (event.defaultPrevented) return
    const element = menuRef.current
    if (openAtPointerDown.current || (element && isPopoverOpen(element))) {
      openAtPointerDown.current = false
      hide()
      return
    }
    show(event.currentTarget, 'menu')
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    buttonProps.onKeyDown?.(event)
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
    const element = menuRef.current
    if (element && isPopoverOpen(element)) return
    if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown') {
      event.preventDefault()
      show(event.currentTarget, 'first')
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      show(event.currentTarget, 'last')
    }
  }

  // The browser gives the focus back to the element that had it before the menu opened. A menu
  // that leaves the focus alone drops it first, so there is nothing to give back.
  const handleBeforeToggle = (event: SyntheticEvent<HTMLElement> & {newState?: string}) => {
    if (event.newState !== 'closed' || !disableRestoreFocusOnClose) return
    const active = document.activeElement
    if (active instanceof HTMLElement && event.currentTarget.contains(active)) active.blur()
  }

  const handleToggle = (event: SyntheticEvent<HTMLElement> & {newState?: string}) => {
    setExpanded(event.newState === 'open')
    if (event.newState === 'open') {
      onOpen?.()
      return
    }
    const active = document.activeElement
    const focusLost = !active || active === document.body || event.currentTarget.contains(active)
    if (!disableRestoreFocusOnClose && focusLost) triggerElement.current?.focus()
    onClose?.()
  }

  const handleMenuClick = (event: MouseEvent<HTMLElement>) => {
    if (!(event.target instanceof Element)) return
    const item = event.target.closest(MENU_ITEM)
    if (!item || item.matches(SUBMENU_TRIGGER) || item.matches(DISABLED_ITEM)) return
    hide()
  }

  // The menu takes Escape: nothing around it (a dialog the trigger sits in) closes with it. The
  // rows of a submenu keep the key for their submenu.
  const handleMenuKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== 'Escape' || event.defaultPrevented) return
    const element = menuRef.current
    if (!element || !(event.target instanceof Element)) return
    if (event.target.closest('[popover]') !== element) return
    event.preventDefault()
    event.stopPropagation()
    hide()
  }

  const triggerProps = {
    'aria-expanded': expanded,
    'aria-haspopup': 'menu',
    'data-ui': 'MenuButton',
    'data-selected': expanded ? '' : undefined,
    // A button component (not a DOM element) draws its pressed state from `selected`
    ...(typeof button.type === 'string' ? {} : {selected: expanded}),
    'id': id,
    'onClick': handleClick,
    'onKeyDown': handleKeyDown,
    'onPointerDown': handlePointerDown,
    'ref': buttonRef,
    'style': {...buttonProps.style, anchorName: `--sui-anchor-${menuId}`},
  }

  return (
    <UIMenu id={menuId}>
      <CloneTrigger element={button} triggerProps={triggerProps} />
      <UIMenu.Content
        aria-labelledby={id}
        className={clsx(
          menuContent,
          popover?.tone ? toneClassName(popover.tone) : toneClassName('default'),
          popover?.constrainSize && constrainedSize,
          popover?.matchReferenceWidth && matchesReferenceWidth,
          popover?.className,
        )}
        data-ui-menu-popover=""
        onBeforeToggle={handleBeforeToggle}
        onClick={handleMenuClick}
        onKeyDown={handleMenuKeyDown}
        onKeyDownCapture={handleMenuNavigationKeys}
        onToggle={handleToggle}
        placement={popover?.placement}
        ref={menuRef}
      >
        <MenuContentContext.Provider value>{menu}</MenuContentContext.Provider>
      </UIMenu.Content>
    </UIMenu>
  )
}
