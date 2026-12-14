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
  popupWidthStyles,
  type Radius,
  radiusStyles,
  type Responsive,
} from '../interactive/responsive'
import {shared} from '../interactive/styles'
import {
  selectableDisabledStyle,
  selectableItemStyle,
  selectableSelectedStyle,
  type SelectableTone,
} from '../interactive/tone'
import {Layer} from '../overlays/Layer'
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

/**
 * An item that opens a submenu of its children. The submenu takes the popup options of a
 * `MenuButton` (`popover`: placement, width, radius and scheme) and, like a `Menu`, counts as an
 * open layer while it is showing, so an Escape or an outside press in a dialog dismisses the
 * submenu before the dialog. `popover.portal` has no effect here: the UI SDK keeps a submenu inside
 * its parent popup, which follows the `portal` of its `MenuButton`.
 */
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
      menuStyles.itemSurface,
      selectableItemStyle(tone),
      state.open && !state.disabled && selectableSelectedStyle(tone),
      state.disabled && [menuStyles.itemDisabled, selectableDisabledStyle(tone)],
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
        data-ui="MenuGroup"
        {...(rest as object)}
        {...triggerStyles}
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
          popover?.scheme === 'dark' && menuStyles.dark,
          popover?.scheme === 'light' && menuStyles.light,
          popover?.matchReferenceWidth && menuStyles.matchWidth,
          popupWidthStyles(popover?.width ?? 'auto'),
          popover?.radius !== undefined && radiusStyles(popover.radius),
          paddingStyles(menu?.padding ?? 1),
          gapStyles(menu?.gap ?? 1),
        ])}
        align={align}
        side={side}
      >
        {(state) => (
          <Layer open={state.open} xstyle={menuStyles.contents}>
            {children}
          </Layer>
        )}
      </MenuSubContent>
    </MenuSub>
  )
}
