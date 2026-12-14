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
import {Menu as UIMenu} from 'ui5'

import {composeRefs} from '../hooks/composeRefs'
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
  button: ReactElement<Record<string, unknown>>
  /** The menu to show: a `Menu`, or its rows. */
  menu: ReactNode
  /** Names the button, and prefixes the id of the menu. */
  id?: string
  /** Called after the menu closed. */
  onClose?: () => void
  /** Called after the menu opened. */
  onOpen?: () => void
  popover?: MenuButtonPopoverProps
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
  return typeof element.showPopover === 'function' && element.matches(':popover-open')
}

/** The rows of the menu a trigger opens, in the order the arrow keys move through them. */
function menuItems(menu: HTMLElement): HTMLElement[] {
  return Array.from(menu.querySelectorAll<HTMLElement>('[role="menuitem"]'))
}

const MENU_ITEM = '[role="menuitem"]'
const SUBMENU_TRIGGER = '[aria-haspopup="menu"]'
const DISABLED_ITEM = ':disabled, [aria-disabled="true"]'

/**
 * Customized Sanity UI <MenuButton> that opens its menu from any `button` element, over
 * `@sanity/ui` 5's native-popover menu. Choosing a row closes the menu.
 *
 * @internal
 */
export function MenuButton(props: MenuButtonProps & RefAttributes<HTMLButtonElement>) {
  const {button, menu, id: idProp, onClose, onOpen, popover, ref} = props
  const reactId = useId()
  const id = (idProp ?? reactId).replaceAll(/[^\w-]/g, '')
  const menuId = `${id}-menu`
  const menuRef = useRef<HTMLDivElement | null>(null)
  /** Whether a pointer press on the button found the menu open: the press itself closes it. */
  const openAtPointerDown = useRef(false)
  // Without the Popover API (a test DOM) the menu is open while this is true
  const [fallbackOpen, setFallbackOpen] = useState(false)
  const supportsPopover =
    typeof HTMLElement !== 'undefined' && 'showPopover' in HTMLElement.prototype

  const buttonProps = button.props as {
    onClick?: (event: MouseEvent<HTMLElement>) => void
    onKeyDown?: (event: KeyboardEvent<HTMLElement>) => void
    onPointerDown?: (event: PointerEvent<HTMLElement>) => void
    style?: CSSProperties
  }

  const buttonRef = useTriggerRef(button, ref)

  const show = (source: HTMLElement, focus: 'menu' | 'first' | 'last') => {
    const element = menuRef.current
    if (!supportsPopover) {
      setFallbackOpen(true)
      onOpen?.()
      return
    }
    if (!element) return
    if (!isPopoverOpen(element)) element.showPopover({source})
    const items = menuItems(element)
    if (focus === 'first') items[0]?.focus()
    else if (focus === 'last') items[items.length - 1]?.focus()
    else element.querySelector<HTMLElement>('[role="menu"]')?.focus({focusVisible: false})
  }

  const hide = () => {
    const element = menuRef.current
    if (!supportsPopover) {
      if (fallbackOpen) {
        setFallbackOpen(false)
        onClose?.()
      }
      return
    }
    if (element && isPopoverOpen(element)) element.hidePopover()
  }

  const handlePointerDown = (event: PointerEvent<HTMLElement>) => {
    buttonProps.onPointerDown?.(event)
    const element = menuRef.current
    openAtPointerDown.current = element ? isPopoverOpen(element) : fallbackOpen
  }

  const handleClick = (event: MouseEvent<HTMLElement>) => {
    buttonProps.onClick?.(event)
    if (event.defaultPrevented) return
    const element = menuRef.current
    if (openAtPointerDown.current || (element ? isPopoverOpen(element) : fallbackOpen)) {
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
    if (element ? isPopoverOpen(element) : fallbackOpen) return
    if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown') {
      event.preventDefault()
      show(event.currentTarget, 'first')
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      show(event.currentTarget, 'last')
    }
  }

  const handleToggle = (event: SyntheticEvent<HTMLElement> & {newState?: string}) => {
    if (event.newState === 'open') onOpen?.()
    else onClose?.()
  }

  const handleMenuClick = (event: MouseEvent<HTMLElement>) => {
    if (!(event.target instanceof Element)) return
    const item = event.target.closest(MENU_ITEM)
    if (!item || item.matches(SUBMENU_TRIGGER) || item.matches(DISABLED_ITEM)) return
    hide()
  }

  const triggerProps = {
    'aria-expanded': fallbackOpen || undefined,
    'aria-haspopup': 'menu',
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
      {supportsPopover ? (
        <UIMenu.Content
          aria-labelledby={id}
          className={clsx(
            popover?.tone ? toneClassName(popover.tone) : toneClassName('default'),
            popover?.constrainSize && constrainedSize,
            popover?.matchReferenceWidth && matchesReferenceWidth,
            popover?.className,
          )}
          onClick={handleMenuClick}
          onToggle={handleToggle}
          placement={popover?.placement}
          ref={menuRef}
        >
          <MenuContentContext.Provider value>{menu}</MenuContentContext.Provider>
        </UIMenu.Content>
      ) : (
        fallbackOpen && (
          <div aria-labelledby={id} id={menuId} onClick={handleMenuClick} ref={menuRef} role="menu">
            <MenuContentContext.Provider value>{menu}</MenuContentContext.Provider>
          </div>
        )
      )}
    </UIMenu>
  )
}
