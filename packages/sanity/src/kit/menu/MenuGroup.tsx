import {ChevronRightIcon} from '@sanity/icons/ChevronRight'
import {type StyleXStyles} from '@stylexjs/stylex'
import {MenuContent, MenuSub, MenuSubContent, MenuSubTrigger} from '@ui-sdk/react/menu'
import {type ElementType, type HTMLProps, type ReactNode} from 'react'

import {renderIcon, stateStyles} from '../interactive/helpers'
import {parsePlacement} from '../interactive/placement'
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
  type SelectableTone,
} from '../interactive/tone'
import {sx} from '../sx'
import {type MenuPopoverOptions} from './context'
import {type MenuProps} from './Menu'
import {menuStyles} from './menuStyles'

/** @public */
export interface MenuGroupProps extends Omit<
  HTMLProps<HTMLButtonElement>,
  'as' | 'ref' | 'children' | 'type' | 'size' | 'popover'
> {
  /** StyleX styles from the caller, applied last. */
  xstyle?: StyleXStyles
  children?: ReactNode
  fontSize?: Responsive<number>
  gap?: Responsive<number>
  icon?: ElementType | ReactNode
  menu?: Omit<MenuProps, 'onItemClick' | 'children'>
  padding?: Responsive<number>
  popover?: MenuPopoverOptions
  radius?: Responsive<Radius>
  text: ReactNode
  tone?: SelectableTone | 'neutral'
}

/** An item that opens a submenu of its children. */
export function MenuGroup(props: MenuGroupProps) {
  const {
    children,
    className,
    disabled,
    fontSize = 1,
    gap = 3,
    icon,
    menu,
    padding = 3,
    popover,
    radius = 2,
    style,
    text,
    tone: toneProp = 'default',
    xstyle,
    ...rest
  } = props
  const tone = toneProp === 'neutral' ? 'default' : toneProp
  const {align, side} = parsePlacement(popover?.placement ?? 'right-start')

  const triggerStyles = stateStyles<{open: boolean; disabled: boolean}>(
    (state) => [
      menuStyles.item,
      shared.text,
      bleedItemStyle(tone),
      state.open && !state.disabled && bleedHighlightedStyle(tone),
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
    <MenuSub>
      <MenuSubTrigger
        {...(rest as object)}
        {...triggerStyles}
        data-ui="MenuGroup"
        disabled={disabled}
      >
        {icon ? <span {...sx(menuStyles.icon)}>{renderIcon(icon)}</span> : null}
        <span {...sx(menuStyles.text)}>{text}</span>
        <span {...sx(menuStyles.icon)}>
          <ChevronRightIcon />
        </span>
      </MenuSubTrigger>
      <MenuSubContent
        {...sx([
          shared.popupSurface,
          shared.surfaceVars,
          shared.popupMotion,
          menuStyles.content,
          paddingStyles(menu?.padding ?? 1),
          gapStyles(menu?.gap ?? 1),
        ])}
        align={align}
        side={side}
      >
        {children}
      </MenuSubContent>
    </MenuSub>
  )
}
