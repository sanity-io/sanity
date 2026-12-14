import {
  DropdownMenu,
  DropdownMenuDivider,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  type DropdownMenuTriggerProps,
} from '@astryxdesign/core/DropdownMenu'
import {Icon} from '@astryxdesign/core/Icon'
import {
  cloneElement,
  type ComponentType,
  type FocusEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
  useState,
} from 'react'

import {type Placement, toAstryxPlacement} from '../../ui/placement'
import {VisionTooltip} from './VisionTooltip'

/** The narrowest a menu is, so a menu of short labels is not a sliver */
const MENU_MIN_WIDTH = 160

type Handler = (...args: never[]) => void

function chain(first: unknown, second: unknown): Handler | undefined {
  const handlers = [first, second].filter((handler) => typeof handler === 'function')
  if (handlers.length < 2) return handlers[0] as Handler | undefined
  return ((...args: never[]) => {
    for (const handler of handlers) (handler as Handler)(...args)
  }) as Handler
}

function assignRef(ref: unknown, node: HTMLElement | null) {
  if (typeof ref === 'function') ref(node)
  else if (ref && typeof ref === 'object') (ref as {current: HTMLElement | null}).current = node
}

/** The props the menu hands its trigger, merged with the ones the trigger already has */
function mergeTriggerProps(
  buttonProps: Record<string, unknown>,
  triggerProps: DropdownMenuTriggerProps,
  extra: Record<string, unknown>,
): Record<string, unknown> {
  const merged: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(triggerProps)) {
    if (key === 'ref') continue
    merged[key] = /^on[A-Z]/.test(key) ? chain(buttonProps[key], value) : value
  }
  for (const [key, value] of Object.entries(extra)) merged[key] = chain(buttonProps[key], value)
  // A trigger that has an id keeps it: labels and scripts point at it
  if (typeof buttonProps.id === 'string') merged.id = buttonProps.id
  const buttonRef = buttonProps.ref
  merged.ref = (node: HTMLElement | null) => {
    assignRef(buttonRef, node)
    triggerProps.ref(node)
  }
  return merged
}

export interface VisionMenuButtonProps {
  /** The trigger. It must render a `<button>`, and takes the props the menu hands it. */
  button: ReactElement<Record<string, unknown> & {ref?: Ref<HTMLElement>}>
  /** A `VisionMenu` with the items. It is labelled by the trigger. */
  menu: ReactElement<VisionMenuProps>
  /** Names the trigger in a tooltip */
  tooltip?: string
  placement?: Placement
  onOpen?: () => void
  onClose?: () => void
}

/**
 * A button that opens a menu of `VisionMenuItem`s. The menu opens on press, and on Enter, Space,
 * ArrowDown or ArrowUp; the arrow keys, Home and End move between the items, Tab closes it, and
 * Escape and a click outside close it.
 */
export function VisionMenuButton(props: VisionMenuButtonProps) {
  const {button, menu, tooltip, placement = 'bottom-end', onOpen, onClose} = props
  const [open, setOpen] = useState(false)
  // Closing a menu gives focus back to its trigger, and a tooltip opening there would sit over
  // whatever is next to the trigger. It stays off until focus leaves the trigger or the pointer
  // enters it, which is the next time someone asks for it.
  const [tooltipHeldBack, setTooltipHeldBack] = useState(false)
  const {placement: side, alignment} = toAstryxPlacement(placement)
  const {children} = menu.props
  // Names the menu where the id of the trigger does not, as a trigger with an id of its own keeps it
  const ariaLabel = menu.props['aria-label'] ?? (button.props['aria-label'] as string | undefined)

  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen)
    setTooltipHeldBack(!isOpen)
    if (isOpen) onOpen?.()
    else onClose?.()
  }

  return (
    <DropdownMenu
      alignment={alignment}
      aria-label={ariaLabel}
      menuWidth={MENU_MIN_WIDTH}
      onOpenChange={handleOpenChange}
      placement={side}
      renderTrigger={(triggerProps) => {
        const trigger = cloneElement(
          button,
          mergeTriggerProps(button.props, triggerProps, {
            onBlur: (_event: FocusEvent<HTMLElement>) => setTooltipHeldBack(false),
            onPointerEnter: (_event: PointerEvent<HTMLElement>) => setTooltipHeldBack(false),
          }),
        )
        return tooltip ? (
          <VisionTooltip content={tooltip} disabled={open || tooltipHeldBack} placement="top">
            {trigger}
          </VisionTooltip>
        ) : (
          trigger
        )
      }}
    >
      {children}
    </DropdownMenu>
  )
}

export interface VisionMenuProps {
  /** Names the menu. Without it, the menu is labelled by its button. */
  'aria-label'?: string
  'data-testid'?: string
  'children'?: ReactNode
}

/** The items of a `VisionMenuButton`'s menu. It renders nothing itself: the button's menu does. */
export function VisionMenu(props: VisionMenuProps) {
  return props.children
}

export interface VisionMenuItemProps {
  'text': string
  'icon'?: ComponentType
  /** An icon at the end of the item, like the checkmark of the chosen option */
  'iconRight'?: ComponentType
  /** Why the item is disabled, shown in a tooltip on the item */
  'disabledReason'?: string
  'disabled'?: boolean
  /** `critical` for an item that destroys something */
  'tone'?: 'critical'
  'data-testid'?: string
  'onClick'?: (event: MouseEvent) => void
  /** More under the label, such as why the item is disabled */
  'children'?: ReactNode
}

/**
 * An item of a Vision menu. Choosing it closes the menu before its `onClick` runs. A disabled
 * item stays focusable and says why in a tooltip, when it has a reason.
 */
export function VisionMenuItem(props: VisionMenuItemProps) {
  const {
    children,
    disabled,
    disabledReason,
    icon,
    iconRight,
    onClick,
    text,
    tone,
    'data-testid': testId,
  } = props

  const item = (
    <DropdownMenuItem
      data-testid={testId}
      endContent={iconRight ? <Icon icon={iconRight} size="sm" /> : undefined}
      icon={icon ? <Icon icon={icon} size="sm" /> : undefined}
      isDisabled={disabled}
      description={children}
      label={text}
      onClick={onClick}
      variant={tone === 'critical' ? 'destructive' : 'default'}
    />
  )

  return disabled && disabledReason !== undefined ? (
    <VisionTooltip content={disabledReason} placement="left">
      {item}
    </VisionTooltip>
  ) : (
    item
  )
}

export interface VisionMenuRadioGroupProps<Value extends string> {
  /** Names the group */
  label: string
  value: Value
  onChange: (value: Value) => void
  children: ReactNode
}

/** A group of `VisionMenuRadioItem`s, the chosen one marked */
export function VisionMenuRadioGroup<Value extends string>(
  props: VisionMenuRadioGroupProps<Value>,
) {
  const {label, value, onChange, children} = props
  return (
    <DropdownMenuRadioGroup
      label={label}
      onChange={(next) => onChange(next as Value)}
      value={value}
    >
      {children}
    </DropdownMenuRadioGroup>
  )
}

export interface VisionMenuRadioItemProps {
  'value': string
  'text': string
  'icon'?: ComponentType
  'data-testid'?: string
}

/** An option of a `VisionMenuRadioGroup` */
export function VisionMenuRadioItem(props: VisionMenuRadioItemProps) {
  const {icon, text, value, 'data-testid': testId} = props
  return (
    <DropdownMenuRadioItem
      data-testid={testId}
      icon={icon ? <Icon icon={icon} size="sm" /> : undefined}
      label={text}
      value={value}
    />
  )
}

/** A divider between groups of items */
export function VisionMenuDivider() {
  return <DropdownMenuDivider />
}
