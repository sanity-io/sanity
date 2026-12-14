import {MenuItem as UiMenuItem} from '@ui-sdk/react/menu'
import {
  type ComponentProps,
  type ComponentPropsWithRef,
  type ElementType,
  type ReactNode,
  use,
} from 'react'
import {KitMenuItemsContext} from 'sanity/_singletons'

import {renderIcon, stateStyles} from '../interactive/helpers'
import {
  fieldIconStyles,
  fontSizeStyles,
  gapStyles,
  radiusStyles,
  type Radius,
} from '../interactive/responsive'
import {shared} from '../interactive/styles'
import {
  selectableDisabledStyle,
  selectableItemStyle,
  selectablePressedStyle,
  selectableSelectedStyle,
  type SelectableTone,
} from '../interactive/tone'
import {Hotkeys} from '../primitives/Kbd'
import {layoutStyles, type LayoutProps} from '../primitives/layout'
import {type Responsive} from '../primitives/responsive'
import {Text} from '../primitives/Text'
import {type KitOwnProps} from '../primitives/types'
import {sx} from '../sx'
import {menuStyles} from './menuStyles'

type PaddingProps = Pick<
  LayoutProps,
  | 'padding'
  | 'paddingX'
  | 'paddingY'
  | 'paddingTop'
  | 'paddingRight'
  | 'paddingBottom'
  | 'paddingLeft'
>

/** The props of `MenuItem` that are its own, whatever element `as` renders. */
export interface MenuItemOwnProps extends KitOwnProps, PaddingProps {
  /** The UI SDK item props that have no v4 counterpart, passed through. */
  closeOnSelect?: ComponentProps<typeof UiMenuItem>['closeOnSelect']
  destructive?: ComponentProps<typeof UiMenuItem>['destructive']
  /** The text typeahead matches, when `children` aren't plain text. */
  label?: ComponentProps<typeof UiMenuItem>['label']
  fontSize?: Responsive<number>
  gap?: Responsive<number>
  hotkeys?: string[]
  icon?: ElementType | ReactNode
  iconRight?: ElementType | ReactNode
  pressed?: boolean
  radius?: Responsive<Radius>
  selected?: boolean
  text?: ReactNode
  /** v4's `neutral` is `default`. */
  tone?: SelectableTone | 'neutral'
}

type OwnKeys = keyof MenuItemOwnProps | 'as' | 'children' | 'onSelect' | 'value'

/**
 * Same props as v4's `MenuItem`: its own props, then the props of the element `as` renders, so
 * `<MenuItem as="a" href="/" />` type checks and `ref` is that element.
 * @internal
 */
export type MenuItemProps<E extends ElementType = 'button'> = MenuItemOwnProps &
  Omit<ComponentPropsWithRef<E>, OwnKeys> & {
    as?: E
    children?: ReactNode
  }

/**
 * Same props as v4's `MenuItem`. Choosing it runs its `onClick` and then closes the menu, like a
 * UI SDK `MenuItem`. `children` are custom row content: they render after the `icon` and `text`
 * row, inside the same padding. The row has `data-selected` while `selected` and `data-pressed`
 * while `pressed` (v4's `as` other than a button), and the UI SDK's `data-highlighted` while the
 * keyboard or pointer is on it.
 * @internal
 */
export function MenuItem<E extends ElementType = 'button'>(props: MenuItemProps<E>) {
  const {
    as: As,
    children,
    className,
    disabled,
    fontSize = 1,
    gap = 3,
    hotkeys,
    icon,
    iconRight,
    onClick,
    padding = 3,
    paddingBottom,
    paddingLeft,
    paddingRight,
    paddingTop,
    paddingX,
    paddingY,
    pressed,
    radius = 2,
    role,
    selected,
    style,
    text,
    tone: toneProp = 'default',
    xstyle,
    ...rest
  } = props as MenuItemProps<ElementType> & {className?: string; style?: React.CSSProperties}
  const tone = toneProp === 'neutral' ? 'default' : toneProp
  const items = use(KitMenuItemsContext)

  // As in v4, a row is pressed when it is a link or other element that is `pressed`, or a button
  // that says so with `aria-pressed`
  const isPressed = Boolean(
    (pressed && As && As !== 'button') ||
    (rest as {'aria-pressed'?: unknown})['aria-pressed'] === true,
  )

  const itemStyles = stateStyles<{highlighted: boolean; disabled: boolean}>(
    (state) => [
      menuStyles.item,
      shared.text,
      menuStyles.itemSurface,
      selectableItemStyle(tone),
      isPressed && selectablePressedStyle(tone),
      (selected || state.highlighted) && !state.disabled && selectableSelectedStyle(tone),
      state.disabled && [menuStyles.itemDisabled, selectableDisabledStyle(tone)],
      layoutStyles({
        padding,
        paddingBottom,
        paddingLeft,
        paddingRight,
        paddingTop,
        paddingX,
        paddingY,
      }),
      radiusStyles(radius),
      fontSizeStyles(fontSize),
      gapStyles(gap),
      xstyle,
    ],
    className,
    style,
  )

  return (
    <UiMenuItem
      data-ui="MenuItem"
      {...rest}
      {...itemStyles}
      data-pressed={pressed && As && As !== 'button' ? '' : undefined}
      data-selected={selected ? '' : undefined}
      disabled={disabled}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) items?.onItemClick?.()
      }}
      render={role ? renderWithRole(As, role) : As ? <As /> : undefined}
    >
      {icon ? (
        <span {...sx([menuStyles.icon, fieldIconStyles(fontSize)])}>{renderIcon(icon)}</span>
      ) : null}
      {text === undefined ? null : (
        <Text size={fontSize} textOverflow="ellipsis" xstyle={menuStyles.text}>
          {text}
        </Text>
      )}
      {hotkeys?.length ? (
        <Hotkeys fontSize={fontSizeBelow(fontSize)} keys={hotkeys} xstyle={menuStyles.hotkeys} />
      ) : null}
      {iconRight ? (
        <span {...sx([menuStyles.icon, fieldIconStyles(fontSize)])}>{renderIcon(iconRight)}</span>
      ) : null}
      {children}
    </UiMenuItem>
  )
}

/**
 * The UI SDK item sets its own `role` after the props it is given, so a caller's role (v4 call
 * sites give `menuitemradio` to the rows of a single choice) goes on the rendered element.
 */
function renderWithRole(As: ElementType | undefined, role: string) {
  return function RenderWithRole(elementProps: Record<string, unknown>) {
    const Element = As ?? 'div'
    return <Element {...elementProps} role={role} />
  }
}

function fontSizeBelow(fontSize: Responsive<number>): Responsive<number> {
  return Array.isArray(fontSize)
    ? fontSize.map((size) => (size === null || size === undefined ? size : Math.max(size - 1, 0)))
    : Math.max((fontSize as number) - 1, 0)
}
