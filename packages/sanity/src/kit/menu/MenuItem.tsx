import {type StyleXStyles} from '@stylexjs/stylex'
import {MenuItem as UiMenuItem} from '@ui-sdk/react/menu'
import {
  type ComponentProps,
  type ElementType,
  type MouseEventHandler,
  type ReactNode,
  use,
} from 'react'

import {renderIcon, stateStyles} from '../interactive/helpers'
import {
  fontSizeStyles,
  gapStyles,
  paddingStyles,
  type Radius,
  radiusStyles,
  type Responsive,
} from '../interactive/responsive'
import {shared} from '../interactive/styles'
import {
  bleedDisabledStyle,
  bleedHighlightedStyle,
  bleedItemStyle,
  bleedSelectedStyle,
  type SelectableTone,
} from '../interactive/tone'
import {sx} from '../sx'
import {MenuItemsContext} from './context'
import {menuStyles} from './menuStyles'

/** @public */
export interface MenuItemProps extends Omit<
  ComponentProps<typeof UiMenuItem>,
  'onClick' | 'onSelect' | 'value'
> {
  /** StyleX styles from the caller, applied last. */
  xstyle?: StyleXStyles
  /** Renders the item as another element or component, like `as="a"` for a link. */
  as?: ElementType
  /** Custom content for the item. It replaces what `icon`, `text`, `hotkeys` and `iconRight` render. */
  children?: ReactNode
  fontSize?: Responsive<number>
  gap?: Responsive<number>
  hotkeys?: string[]
  icon?: ElementType | ReactNode
  iconRight?: ElementType | ReactNode
  onClick?: MouseEventHandler<HTMLElement>
  padding?: Responsive<number>
  pressed?: boolean
  radius?: Responsive<Radius>
  selected?: boolean
  text?: ReactNode
  tone?: SelectableTone | 'neutral'
  // Whatever else v4's `as`-typed `MenuItem` takes goes to the rendered element, like `href`.
  href?: string
  target?: string
  rel?: string
}

/**
 * Same props as v4's `MenuItem`. Choosing it runs its `onClick` and then closes the menu, like a
 * UI SDK `MenuItem`.
 */
export function MenuItem(props: MenuItemProps) {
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
    pressed,
    radius = 2,
    selected,
    style,
    text,
    tone: toneProp = 'default',
    xstyle,
    ...rest
  } = props
  const tone = toneProp === 'neutral' ? 'default' : toneProp
  const items = use(MenuItemsContext)

  const itemStyles = stateStyles<{highlighted: boolean; disabled: boolean}>(
    (state) => [
      menuStyles.item,
      shared.text,
      bleedItemStyle(tone),
      (selected || pressed) && bleedSelectedStyle(tone),
      state.highlighted && !state.disabled && bleedHighlightedStyle(tone),
      state.disabled && [menuStyles.itemDisabled, bleedDisabledStyle(tone)],
      paddingStyles(padding),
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
      {...rest}
      {...itemStyles}
      data-selected={selected || undefined}
      data-ui="MenuItem"
      disabled={disabled}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) items?.onItemClick?.()
      }}
      render={As ? <As /> : undefined}
    >
      {children === undefined ? (
        <>
          {icon ? <span {...sx(menuStyles.icon)}>{renderIcon(icon)}</span> : null}
          {text === undefined ? null : <span {...sx(menuStyles.text)}>{text}</span>}
          {hotkeys?.length ? (
            <span {...sx(menuStyles.hotkeys)}>
              {hotkeys.map((hotkey) => (
                <kbd key={hotkey} {...sx(menuStyles.kbd)}>
                  {hotkey}
                </kbd>
              ))}
            </span>
          ) : null}
          {iconRight ? <span {...sx(menuStyles.icon)}>{renderIcon(iconRight)}</span> : null}
        </>
      ) : (
        children
      )}
    </UiMenuItem>
  )
}
