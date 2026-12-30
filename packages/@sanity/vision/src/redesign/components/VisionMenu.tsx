import {
  cloneElement,
  type ComponentProps,
  type ComponentType,
  createContext,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
  type ToggleEvent,
  use,
  useId,
  useRef,
  useState,
} from 'react'
import {Icon, Menu, type Placement, Popover, type PopoverContentProps} from 'ui5'

import {cx} from '../util/cx'
import * as styles from './redesign.module.css'
import * as themeStyles from './themeTokens.module.css'
import {VisionTooltip} from './VisionTooltip'

/**
 * Every kind of menu item. `Menu` moves focus only between `menuitem`s, so a menu of
 * `menuitemradio`s, like a view picker, moves its own.
 */
const MENU_ITEMS = '[role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"]'

function menuItems(popover: HTMLElement): HTMLElement[] {
  return Array.from(popover.querySelectorAll<HTMLElement>(MENU_ITEMS))
}

/** The item ArrowDown, ArrowUp, Home or End moves focus to from `active` */
function nextItem(items: HTMLElement[], active: Element | null, key: string): HTMLElement | null {
  const index = items.indexOf(active as HTMLElement)
  if (key === 'ArrowDown') return items[(index + 1) % items.length] ?? null
  if (key === 'ArrowUp') return items[index <= 0 ? items.length - 1 : index - 1] ?? null
  if (key === 'Home') return items[0] ?? null
  if (key === 'End') return items.at(-1) ?? null
  return null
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

interface VisionMenuContextValue {
  buttonId: string
  placement: Placement
  onBeforeToggle: (event: ToggleEvent<HTMLDivElement>) => void
}

const VisionMenuContext = createContext<VisionMenuContextValue | null>(null)

export interface VisionMenuButtonProps {
  /** The trigger. It must render a `<button>`: the menu attaches its `popovertarget` to it. */
  button: ReactElement<Record<string, unknown>>
  /** A `VisionMenu` with the items. It is labelled by the trigger. */
  menu: ReactElement
  /** Names the trigger in a tooltip */
  tooltip?: string
  placement?: Placement
  onOpen?: () => void
  onClose?: () => void
}

/**
 * A button that opens a Sanity UI 5 `Menu` of `VisionMenuItem`s. `Menu` opens it on press, and
 * on Enter, Space, ArrowDown or ArrowUp with focus on the first or last item. The arrow keys,
 * Home and End move between the items, Tab closes it, and Escape and a click outside close it.
 */
export function VisionMenuButton(props: VisionMenuButtonProps) {
  const {button, menu, tooltip, placement = 'bottom-end', onOpen, onClose} = props
  const id = useId()
  const buttonId = (button.props.id as string | undefined) ?? `${id}-button`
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

  // After `Menu`'s own key handler, which opens the menu and focuses its first or last
  // `menuitem`. A menu of other items is left with focus on the button.
  const handleTriggerKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    ;(button.props.onKeyDown as ((event: KeyboardEvent<HTMLElement>) => void) | undefined)?.(event)
    if (!['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(event.key)) return
    const popover = document.getElementById(id)
    if (!popover?.matches(':popover-open') || popover.contains(document.activeElement)) return
    const items = menuItems(popover)
    ;(event.key === 'ArrowUp' ? items.at(-1) : items[0])?.focus()
  }

  const trigger = cloneElement(button, {
    // Only while open: `Menu` mounts the menu on the first opening, so before it the id would
    // name nothing. Set either way, so a caller's own `aria-controls` never shows.
    'aria-controls': open ? id : undefined,
    'id': buttonId,
    'onBlur': (event: FocusEvent<HTMLElement>) => {
      ;(button.props.onBlur as ((event: FocusEvent<HTMLElement>) => void) | undefined)?.(event)
      setTooltipHeldBack(false)
    },
    'onKeyDown': handleTriggerKeyDown,
    'onPointerEnter': (event: PointerEvent<HTMLElement>) => {
      ;(button.props.onPointerEnter as ((event: PointerEvent<HTMLElement>) => void) | undefined)?.(
        event,
      )
      setTooltipHeldBack(false)
    },
  })

  return (
    <Menu id={id}>
      <Menu.Trigger>
        {tooltip ? (
          <VisionTooltip content={tooltip} disabled={open || tooltipHeldBack} placement="top">
            {trigger}
          </VisionTooltip>
        ) : (
          trigger
        )}
      </Menu.Trigger>
      <VisionMenuContext.Provider value={{buttonId, placement, onBeforeToggle: handleBeforeToggle}}>
        {menu}
      </VisionMenuContext.Provider>
    </Menu>
  )
}

export type VisionMenuProps = Omit<
  PopoverContentProps,
  'aria-label' | 'aria-labelledby' | 'fullBleed' | 'placement' | 'role'
> & {
  /** Names the menu. Without it, the menu is labelled by its button. */
  'aria-label'?: string
}

/** The items of a `VisionMenuButton`'s menu */
export function VisionMenu(props: VisionMenuProps) {
  const {'aria-label': ariaLabel, className, onBeforeToggle, onKeyDown, ...rest} = props
  const context = use(VisionMenuContext)
  const focusedBeforeKey = useRef<Element | null>(null)
  if (!context) throw new Error('VisionMenu must be the `menu` of a VisionMenuButton')

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event)
    // `Menu` has already moved focus if the key landed on a `menuitem`
    const next =
      document.activeElement === focusedBeforeKey.current
        ? nextItem(menuItems(event.currentTarget), document.activeElement, event.key)
        : null
    if (next) {
      event.preventDefault()
      next.focus()
      return
    }
    if (event.key !== 'Escape') return
    // Closed here, and the key stopped, so a dialog that holds the button stays open. Stopping
    // it keeps it from the polyfill's listener on `document` too, which would otherwise close it.
    const popover = event.currentTarget
    const trigger = menuTrigger(popover)
    popover.hidePopover()
    // The popover only restores focus when it recorded the opener. Put it back on the button
    // either way.
    trigger?.focus()
    event.stopPropagation()
  }

  const label = ariaLabel
    ? ({'aria-label': ariaLabel} as const)
    : ({'aria-labelledby': context.buttonId} as const)

  return (
    <Menu.Content
      {...rest}
      {...label}
      className={cx(
        themeStyles.themeTokens,
        styles.popoverScroll,
        styles.visionMenuPopover,
        className,
      )}
      onBeforeToggle={(event) => {
        context.onBeforeToggle(event)
        onBeforeToggle?.(event)
      }}
      onKeyDown={handleKeyDown}
      onKeyDownCapture={(event) => {
        focusedBeforeKey.current = document.activeElement
        rest.onKeyDownCapture?.(event)
      }}
      placement={context.placement}
    />
  )
}

export interface VisionMenuItemProps extends Omit<
  ComponentProps<typeof Menu.Button>,
  'end' | 'start' | 'text' | 'onClick' | 'role'
> {
  text: string
  /** `menuitemradio` or `menuitemcheckbox` for an option that `aria-checked` marks as chosen */
  role?: 'menuitem' | 'menuitemradio' | 'menuitemcheckbox'
  icon?: ComponentType
  /** Shown before the text in place of `icon`, for a node that is not an icon, like an avatar */
  start?: ReactNode
  /** An icon at the end of the item, like the checkmark of the chosen option */
  iconRight?: ComponentType
  /** Why the item is disabled, shown in a tooltip on the item */
  disabledReason?: string
  /** `critical` for an item that destroys something */
  tone?: 'critical'
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void
}

/**
 * An item of a Vision menu. Choosing it closes the menu before its `onClick` runs. A disabled
 * item stays focusable, with `aria-disabled`: `Menu` moves focus with `focus()`, which a disabled
 * button ignores, so the arrow keys would stop at it.
 */
export function VisionMenuItem(props: VisionMenuItemProps) {
  const {
    className,
    disabled,
    disabledReason,
    icon,
    iconRight,
    onClick,
    role,
    start,
    text,
    tone,
    ...rest
  } = props

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (disabled) return
    // Closed first: closing gives focus back to the trigger, and the action may move it on (to a
    // dialog it opens)
    closeMenuOf(event.currentTarget)
    onClick?.(event)
  }

  const item = (
    <Menu.Button
      aria-disabled={disabled || undefined}
      className={cx(
        tone === 'critical' && styles.visionMenuItemCritical,
        disabled && styles.visionMenuItemInert,
        className,
      )}
      // oxlint-disable-next-line @sanity/i18n/no-attribute-string-literals -- list density, not user-facing copy
      density="regular"
      end={iconRight && <Icon icon={iconRight} size={1} />}
      onClick={handleClick}
      start={start ?? (icon && <Icon icon={icon} size={1} />)}
      text={text}
      {...rest}
      // `Menu.Button` always renders `role="menuitem"`. React leaves an attribute it rendered
      // unchanged alone, so the role set here stays.
      ref={
        role && role !== 'menuitem'
          ? (node: HTMLElement | null) => node?.setAttribute('role', role)
          : undefined
      }
    />
  )

  return disabled && disabledReason !== undefined ? (
    // A ui5 tooltip anchors to the id of the popover it sits in, which every item would share, so
    // each one gets a popover context of its own
    <Popover>
      {/* In the document body, so the menu holds nothing but its items */}
      <VisionTooltip content={disabledReason} placement="left" portal>
        {item}
      </VisionTooltip>
    </Popover>
  ) : (
    item
  )
}

/** A divider between groups of items */
export function VisionMenuDivider() {
  return <Menu.Divider className={styles.visionMenuDivider} />
}
