import {
  cloneElement,
  type ComponentProps,
  type ComponentType,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactElement,
  type ToggleEvent,
  useId,
  useRef,
  useState,
} from 'react'
import {Box, Divider, Icon, List, Popover, type Placement} from 'ui5'

import {useOnPopoverOpen} from '../hooks/useOnPopoverOpen'
import {cx} from '../util/cx'
import * as styles from './redesign.module.css'
import * as themeStyles from './themeTokens.module.css'
import {VisionTooltip} from './VisionTooltip'

/** The items of a menu that keyboard focus moves between */
function menuItems(menu: HTMLElement): HTMLElement[] {
  return Array.from(menu.querySelectorAll<HTMLElement>('[data-ui="ListItemButton"]:not(:disabled)'))
}

/** Focuses the first or last item, and says whether there was one */
function focusItem(menu: HTMLElement, which: 'first' | 'last'): boolean {
  const items = menuItems(menu)
  const item = which === 'first' ? items[0] : items.at(-1)
  item?.focus()
  return item !== undefined
}

/** Closes the menu an element is in, which gives focus back to the button that opened it */
function closeMenuOf(element: HTMLElement) {
  element.closest<HTMLElement>('[popover]')?.hidePopover?.()
}

/** The button that opens a menu's popover */
function menuTrigger(popover: HTMLElement): HTMLElement | null {
  if (!popover.id) return null
  return document.querySelector<HTMLElement>(`[popovertarget="${CSS.escape(popover.id)}"]`)
}

/** Whether Tab can land on an element: visible, and not inside inert, hidden or closed-popover content */
function isTabStop(element: HTMLElement): boolean {
  if (element.tabIndex < 0 || element.matches(':disabled')) return false
  // `inert` and `hidden` hide a whole subtree. A hidden `<Activity>` sets `display: none` on each
  // node, and a closed popover stays mounted. Tab must not move into any of them.
  if (element.closest('[inert], [hidden]')) return false
  const popover = element.closest<HTMLElement>('[popover]')
  if (popover && !popover.matches(':popover-open')) return false
  for (let node: HTMLElement | null = element; node; node = node.parentElement) {
    if (node.style.display === 'none' || getComputedStyle(node).display === 'none') return false
  }
  return true
}

/**
 * The next or previous control in tab order from `from`. Menu items are `tabIndex={-1}`, so they
 * are not stops, and Tab moves past the menu to the next visible control.
 */
function tabStopFrom(from: HTMLElement, direction: 1 | -1): HTMLElement | null {
  const stops = Array.from(
    document.querySelectorAll<HTMLElement>('a[href], button, input, select, textarea, [tabindex]'),
  ).filter(isTabStop)
  const index = stops.indexOf(from)
  return index === -1 ? null : (stops[index + direction] ?? null)
}

export interface VisionMenuButtonProps {
  /** The trigger. It must render a `<button>`: the popover attaches its `popovertarget` to it. */
  button: ReactElement<Record<string, unknown>>
  /** A `VisionMenu` with the items. It is labelled by the trigger. */
  menu: ReactElement<Record<string, unknown>>
  /** Names the trigger in a tooltip */
  tooltip?: string
  placement?: Placement
  onOpen?: () => void
  onClose?: () => void
}

/**
 * A button that opens a menu: a `Popover` with a `VisionMenu` in it, which is how Sanity UI 5
 * builds menus until it ships `Menu`. The trigger opens it on press, and on ArrowDown or ArrowUp
 * with focus on the first or last item. Tab and Shift+Tab close it and move to the next or
 * previous control. Escape and a click outside close it.
 */
export function VisionMenuButton(props: VisionMenuButtonProps) {
  const {button, menu, tooltip, placement = 'bottom-end', onOpen, onClose} = props
  const id = useId()
  const buttonId = (button.props.id as string | undefined) ?? `${id}-button`
  const menuId = `${id}-menu`
  const [open, setOpen] = useState(false)
  // Closing a menu gives focus back to its trigger, and a tooltip opening there would sit over
  // whatever is next to the trigger. It stays off until focus leaves the trigger or the pointer
  // enters it, which is the next time someone asks for it.
  const [tooltipHeldBack, setTooltipHeldBack] = useState(false)

  const handleBeforeToggle = (event: ToggleEvent<HTMLDivElement>) => {
    const opening = event.newState === 'open'
    if (opening) {
      // A hover-click leaves interest on the trigger, so its tooltip would stay open over the menu
      const tooltipId = document.getElementById(buttonId)?.getAttribute('interestfor')
      const tooltipElement = tooltipId ? document.getElementById(tooltipId) : null
      if (tooltipElement?.matches(':popover-open')) tooltipElement.hidePopover()
    }
    setOpen(opening)
    setTooltipHeldBack(!opening)
    if (opening) onOpen?.()
    else onClose?.()
  }

  const handleTriggerKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
    const popover = document.getElementById(id)
    if (!popover || open) return
    event.preventDefault()
    // The menu reads it when it shows, once `Popover` has revealed the items
    popover.dataset.initialFocus = event.key === 'ArrowDown' ? 'first' : 'last'
    popover.showPopover()
  }

  const trigger = (
    <Popover
      anchorName={id}
      className={cx(themeStyles.themeTokens, styles.popoverScroll, styles.visionMenuPopover)}
      content={cloneElement(menu, {'aria-labelledby': buttonId, 'id': menuId})}
      fullBleed
      id={id}
      onBeforeToggle={handleBeforeToggle}
      placement={placement}
    >
      {cloneElement(button, {
        // Only while open: `Popover` mounts the menu on the first opening, so before it the id
        // would name nothing. Set either way, so a caller's own `aria-controls` never shows.
        'aria-controls': open ? menuId : undefined,
        'aria-expanded': open,
        'aria-haspopup': 'menu',
        'id': buttonId,
        'onBlur': (event: FocusEvent<HTMLElement>) => {
          ;(button.props.onBlur as ((event: FocusEvent<HTMLElement>) => void) | undefined)?.(event)
          setTooltipHeldBack(false)
        },
        'onKeyDown': handleTriggerKeyDown,
        'onPointerEnter': (event: PointerEvent<HTMLElement>) => {
          ;(
            button.props.onPointerEnter as ((event: PointerEvent<HTMLElement>) => void) | undefined
          )?.(event)
          setTooltipHeldBack(false)
        },
      })}
    </Popover>
  )

  return tooltip ? (
    <VisionTooltip
      anchorName={id}
      content={tooltip}
      disabled={open || tooltipHeldBack}
      placement="top"
    >
      {trigger}
    </VisionTooltip>
  ) : (
    trigger
  )
}

/**
 * The list of a Vision menu. It takes focus when the menu opens, so ArrowDown and ArrowUp reach
 * the first and last item, and Home and End move between them like Sanity UI 3's `Menu`. Tab
 * closes it.
 */
export function VisionMenu({className, ...props}: ComponentProps<typeof List>) {
  const ref = useRef<HTMLUListElement>(null)

  useOnPopoverOpen(ref, () => {
    const menu = ref.current
    if (!menu) return
    const popover = menu.closest<HTMLElement>('[popover]')
    const initialFocus = popover?.dataset.initialFocus
    if (popover) delete popover.dataset.initialFocus
    const focused =
      (initialFocus === 'first' || initialFocus === 'last') && focusItem(menu, initialFocus)
    if (!focused) menu.focus({preventScroll: true})
  })

  const handleKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    // Close it here. The key is stopped on this list, inside the popover, so it never reaches the
    // popover or the polyfill's listener on `document`, and the popover would otherwise stay open.
    if (event.key === 'Escape') {
      const popover = event.currentTarget.closest<HTMLElement>('[popover]')
      const trigger = popover ? menuTrigger(popover) : null
      popover?.hidePopover()
      // The popover only restores focus when it recorded the opener. Put it back on the button
      // either way, then stop the key so a dialog that holds the button stays open.
      trigger?.focus()
      event.stopPropagation()
      return
    }
    if (event.key === 'Tab') {
      const popover = event.currentTarget.closest<HTMLElement>('[popover]')
      if (!popover) return
      const trigger = menuTrigger(popover)
      // Chosen while the menu is open: its items are out of the tab order, so the next stop is the
      // next visible control. Closing first would let the popover put focus back on the button.
      const next = trigger ? tabStopFrom(trigger, event.shiftKey ? -1 : 1) : null
      event.preventDefault()
      popover.hidePopover()
      ;(next ?? trigger)?.focus()
      return
    }
    const menu = event.currentTarget
    const items = menuItems(menu)
    if (items.length === 0) return
    const index = items.indexOf(document.activeElement as HTMLElement)
    const next =
      event.key === 'ArrowDown'
        ? items[(index + 1) % items.length]
        : event.key === 'ArrowUp'
          ? items[index <= 0 ? items.length - 1 : index - 1]
          : event.key === 'Home'
            ? items[0]
            : event.key === 'End'
              ? items.at(-1)
              : undefined
    if (!next) return
    event.preventDefault()
    next.focus()
  }

  return (
    // Spread first, so a caller cannot replace the role, the ref, the tab index or the arrow keys
    <List
      {...props}
      className={cx(styles.visionMenu, className)}
      gap={0}
      onKeyDown={handleKeyDown}
      ref={ref}
      role="menu"
      tabIndex={-1}
    />
  )
}

export interface VisionMenuItemProps extends Omit<
  ComponentProps<typeof List.ItemButton>,
  'end' | 'start' | 'text' | 'onClick'
> {
  text: string
  icon?: ComponentType
  /** An icon at the end of the item, like the checkmark of the chosen option */
  iconRight?: ComponentType
  /**
   * Why the item is disabled. The item then stays focusable, with `aria-disabled`, so it can
   * show the reason in a tooltip; a disabled button gets neither focus nor pointer events.
   */
  disabledReason?: string
  /** `critical` for an item that destroys something */
  tone?: 'critical'
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void
}

/** An item of a Vision menu. Choosing it closes the menu before its `onClick` runs. */
export function VisionMenuItem(props: VisionMenuItemProps) {
  const {className, disabled, disabledReason, icon, iconRight, onClick, text, tone, ...rest} = props
  const inert = disabled && disabledReason !== undefined

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (inert) return
    // Closed first: closing gives focus back to the trigger, and the action may move it on (to a
    // dialog it opens)
    closeMenuOf(event.currentTarget)
    onClick?.(event)
  }

  const item = (
    <List.ItemButton
      aria-disabled={inert || undefined}
      className={cx(
        tone === 'critical' && styles.visionMenuItemCritical,
        inert && styles.visionMenuItemInert,
        className,
      )}
      // oxlint-disable-next-line @sanity/i18n/no-attribute-string-literals -- list density, not user-facing copy
      density="regular"
      disabled={disabled && !inert}
      end={iconRight && <Icon icon={iconRight} size={1} />}
      onClick={handleClick}
      role="menuitem"
      start={icon && <Icon icon={icon} size={1} />}
      text={text}
      // After `role`, so a caller can set `role="menuitemradio"` for a checked option
      {...rest}
      // Out of the tab order, so Tab closes the menu instead of walking the items
      tabIndex={-1}
    />
  )

  return (
    <List.Item role="none">
      {inert ? (
        <VisionTooltip content={disabledReason} placement="left">
          {item}
        </VisionTooltip>
      ) : (
        item
      )}
    </List.Item>
  )
}

/** A divider between groups of items */
export function VisionMenuDivider() {
  return (
    <List.Item role="separator">
      <Box paddingY={1}>
        <Divider />
      </Box>
    </List.Item>
  )
}
