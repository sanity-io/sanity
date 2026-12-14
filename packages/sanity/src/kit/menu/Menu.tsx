import {type StyleXStyles} from '@stylexjs/stylex'
import {Menu as UiMenu, MenuContent} from '@ui-sdk/react/menu'
import {type HTMLProps, type KeyboardEvent, type ReactNode, use, useMemo} from 'react'

import {parsePlacement} from '../interactive/placement'
import {
  gapStyles,
  paddingStyles,
  popupWidthStyles,
  radiusStyles,
  type Responsive,
} from '../interactive/responsive'
import {shared} from '../interactive/styles'
import {Layer} from '../overlays/Layer'
import {usePopupContainer} from '../overlays/Portal'
import {sx} from '../sx'
import {MenuHostContext, MenuItemsContext, type MenuItemsValue} from './context'
import {menuStyles} from './menuStyles'

const TEXT_FIELD_SELECTOR = 'input, textarea, [contenteditable]:not([contenteditable="false"])'
const CARET_KEYS = new Set(['ArrowLeft', 'ArrowRight', 'Backspace', 'Delete', 'End', 'Home'])

/**
 * The UI SDK menu looks for an item by name as the user types, and swallows the keys. A text field
 * in the menu, like the search of a long list, has to keep the keys that edit its text, so they
 * stop here and never reach the menu. The arrow keys up and down, Enter, Tab and Escape still do.
 */
function keepTextFieldKeys(event: KeyboardEvent<HTMLElement>) {
  const target = event.target
  if (!(target instanceof Element) || !target.matches(TEXT_FIELD_SELECTOR)) return
  const editsText =
    (event.key.length === 1 && !event.ctrlKey && !event.metaKey) || CARET_KEYS.has(event.key)
  if (editsText) event.stopPropagation()
}

/** @public */
export interface MenuProps extends Omit<
  HTMLProps<HTMLDivElement>,
  'as' | 'height' | 'role' | 'tabIndex' | 'ref'
> {
  /** StyleX styles from the caller, applied last. */
  xstyle?: StyleXStyles
  children?: ReactNode
  gap?: Responsive<number>
  /** Runs when an item is clicked, before the menu closes. */
  onItemClick?: () => void
  padding?: Responsive<number>
  /** v4's `shouldFocus`: the UI SDK moves focus into the menu itself, so it is ignored. */
  shouldFocus?: 'first' | 'last' | null
}

/**
 * The popup of a menu. Inside a `MenuButton` it is that button's popup. On its own it renders open
 * in place, which only suits tests and stories. The focus props of v4's `Menu` (`shouldFocus`,
 * `onEscape`, `onClickOutside`, `registerElement`, `originElement`) have no equivalent: the UI SDK
 * moves focus into the menu and closes it itself.
 */
export function Menu(props: MenuProps) {
  const {
    children,
    className,
    gap = 1,
    onItemClick,
    padding = 1,
    shouldFocus: _shouldFocus,
    style,
    xstyle,
    ...rest
  } = props
  const host = use(MenuHostContext)
  const items = useMemo<MenuItemsValue>(() => ({onItemClick}), [onItemClick])
  const popover = host?.popover
  const {align, side} = parsePlacement(popover?.placement)
  const container = usePopupContainer(popover?.portal)

  const content = (
    <MenuItemsContext value={items}>
      <MenuContent
        {...rest}
        {...sx(
          [
            shared.popupSurface,
            shared.surfaceVars,
            shared.popupMotion,
            menuStyles.content,
            popover?.scheme === 'dark' && menuStyles.dark,
            popover?.scheme === 'light' && menuStyles.light,
            popover?.matchReferenceWidth && menuStyles.matchWidth,
            popupWidthStyles(popover?.width ?? 'auto'),
            popover?.radius !== undefined && radiusStyles(popover.radius),
            paddingStyles(padding),
            gapStyles(gap),
            xstyle,
          ],
          className,
          style,
        )}
        align={align}
        container={container}
        data-ui="Menu"
        finalFocus={host?.disableRestoreFocus ? 'none' : undefined}
        side={side}
        sideOffset={4}
      >
        {(state) => (
          <Layer {...sx(menuStyles.contents)} onKeyDown={keepTextFieldKeys} open={state.open}>
            {children}
          </Layer>
        )}
      </MenuContent>
    </MenuItemsContext>
  )

  if (host) return content

  return (
    <UiMenu dismissible={false} modal={false} open>
      {content}
    </UiMenu>
  )
}
