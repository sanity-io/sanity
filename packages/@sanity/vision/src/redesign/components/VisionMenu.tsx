import {
  cloneElement,
  type ComponentType,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactElement,
  useId,
  useState,
} from 'react'
import {
  Menu,
  MenuButton,
  MenuDivider,
  MenuItem,
  type MenuItemProps,
  type MenuProps,
  type Placement,
} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy'

import {cx} from '../util/cx'
import * as styles from './redesign.module.css'
import {VisionTooltip} from './VisionTooltip'

export interface VisionMenuButtonProps {
  /** The trigger. It must render a `<button>`: the menu attaches its ARIA attributes and handlers to it. */
  button: ReactElement<Record<string, unknown>>
  /** A `VisionMenu` with the items. It is labelled by the trigger. */
  menu: ReactElement
  /** Names the trigger in a tooltip */
  tooltip?: string
  placement?: Placement
  onOpen?: () => void
  onClose?: () => void
}

interface MenuTriggerProps extends Record<string, unknown> {
  button: ReactElement<Record<string, unknown>>
  tooltip: string | undefined
  tooltipDisabled: boolean
  onTriggerBlur: () => void
  onTriggerPointerEnter: () => void
}

/**
 * What the menu's trigger renders: the caller's button with the props the menu sets on it, and
 * the tooltip around it. The tooltip is part of the trigger, so the menu and the tooltip share
 * one element and neither remounts it.
 */
function MenuTrigger(props: MenuTriggerProps) {
  const {button, tooltip, tooltipDisabled, onTriggerBlur, onTriggerPointerEnter, ...triggerProps} =
    props
  // A plain DOM button takes no `selected`: only a component renders the open state with it
  if (typeof button.type === 'string') delete triggerProps.selected
  const trigger = cloneElement(button, {
    ...triggerProps,
    onBlur: (event: FocusEvent<HTMLElement>) => {
      ;(triggerProps.onBlur as ((event: FocusEvent<HTMLElement>) => void) | undefined)?.(event)
      ;(button.props.onBlur as ((event: FocusEvent<HTMLElement>) => void) | undefined)?.(event)
      onTriggerBlur()
    },
    onPointerEnter: (event: PointerEvent<HTMLElement>) => {
      ;(triggerProps.onPointerEnter as ((event: PointerEvent<HTMLElement>) => void) | undefined)?.(
        event,
      )
      ;(button.props.onPointerEnter as ((event: PointerEvent<HTMLElement>) => void) | undefined)?.(
        event,
      )
      onTriggerPointerEnter()
    },
  })

  if (!tooltip) return trigger
  return (
    <VisionTooltip content={tooltip} disabled={tooltipDisabled} placement="top">
      {trigger}
    </VisionTooltip>
  )
}

/**
 * A button that opens a `VisionMenu` of `VisionMenuItem`s. The menu opens on press, and on Enter,
 * Space, ArrowDown or ArrowUp. The arrow keys, Home and End move between the items, Tab closes it,
 * and Escape and a click outside close it.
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

  return (
    <MenuButton
      button={
        <MenuTrigger
          button={button}
          onTriggerBlur={() => setTooltipHeldBack(false)}
          onTriggerPointerEnter={() => setTooltipHeldBack(false)}
          tooltip={tooltip}
          tooltipDisabled={open || tooltipHeldBack}
        />
      }
      id={buttonId}
      menu={menu}
      onClose={() => {
        setOpen(false)
        setTooltipHeldBack(true)
        onClose?.()
      }}
      onOpen={() => {
        setOpen(true)
        setTooltipHeldBack(false)
        onOpen?.()
      }}
      popover={{placement}}
    />
  )
}

export type VisionMenuProps = Omit<MenuProps, 'aria-labelledby' | 'gap' | 'shouldFocus'> & {
  /** Names the menu. Without it, the menu is labelled by its button. */
  'aria-label'?: string
}

/** The items of a `VisionMenuButton`'s menu */
export function VisionMenu(props: VisionMenuProps) {
  const {className, onKeyDown, ...rest} = props

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event)
    // The menu closes on Escape, and the key goes no further, so a dialog that holds the menu's
    // button stays open
    if (event.key === 'Escape') event.stopPropagation()
  }

  return (
    <Menu
      {...rest}
      className={cx(styles.popoverScroll, styles.visionMenuPopover, className)}
      gap={0}
      onKeyDown={handleKeyDown}
    />
  )
}

export interface VisionMenuItemProps extends Omit<
  MenuItemProps,
  'as' | 'hotkeys' | 'icon' | 'iconRight' | 'onClick' | 'role' | 'text' | 'tone'
> {
  text: string
  /** `menuitemradio` or `menuitemcheckbox` for an option that `aria-checked` marks as chosen */
  role?: 'menuitem' | 'menuitemradio' | 'menuitemcheckbox'
  icon?: ComponentType
  /** An icon at the end of the item, like the checkmark of the chosen option */
  iconRight?: ComponentType
  /** Why the item is disabled, shown in a tooltip on the item */
  disabledReason?: string
  /** `critical` for an item that destroys something */
  tone?: 'critical'
  onClick?: (event: MouseEvent<HTMLElement>) => void
}

/**
 * An item of a Vision menu. Choosing it closes the menu before its `onClick` runs. A disabled
 * item stays focusable, so the arrow keys move over it, and it explains itself in a tooltip when
 * it has a `disabledReason`.
 */
export function VisionMenuItem(props: VisionMenuItemProps) {
  const {className, disabled, disabledReason, icon, iconRight, onClick, role, text, tone, ...rest} =
    props

  const item = (
    <MenuItem
      className={className}
      disabled={disabled}
      fontSize={1}
      icon={icon}
      iconRight={iconRight}
      onClick={disabled ? undefined : onClick}
      padding={2}
      role={role}
      text={text}
      tone={tone}
      {...rest}
    />
  )

  return disabled && disabledReason !== undefined ? (
    // In the portal element, so the menu holds nothing but its items
    <VisionTooltip content={disabledReason} placement="left" portal>
      {item}
    </VisionTooltip>
  ) : (
    item
  )
}

/** A divider between groups of items */
export function VisionMenuDivider() {
  return <MenuDivider className={styles.visionMenuDivider} />
}
