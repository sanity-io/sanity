import {type StyleXStyles} from '@stylexjs/stylex'
import {Menu as UiMenu, MenuContent} from '@ui-sdk/react/menu'
import {
  type CSSProperties,
  type HTMLProps,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
  use,
  useMemo,
} from 'react'
import {KitMenuHostContext, KitMenuItemsContext} from 'sanity/_singletons'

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
import {sx, type StyleXArg} from '../sx'
import {type MenuItemsValue, type MenuPopoverOptions} from './context'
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
  const {altKey, ctrlKey, key, metaKey} = event
  const editsText =
    ((key.length === 1 || key === 'Dead') && !ctrlKey && !metaKey && !altKey) || CARET_KEYS.has(key)
  if (editsText) event.stopPropagation()
}

/** @internal */
export interface MenuProps extends Omit<
  HTMLProps<HTMLDivElement>,
  'as' | 'height' | 'list' | 'popover' | 'role' | 'tabIndex' | 'ref'
> {
  /** StyleX styles from the caller, applied last. */
  xstyle?: StyleXStyles
  children?: ReactNode
  gap?: Responsive<number>
  /**
   * Pinned above the list, so a filter field stays in view while the list scrolls. With a
   * `header`, a `footer`, or a `list`, the items sit in a list region of their
   * own, `[data-ui="MenuList"]`, and that region scrolls when the popup is too short for them.
   * Otherwise the popup itself scrolls.
   */
  header?: ReactNode
  /** Pinned below the list, like the actions under a long list of choices. */
  footer?: ReactNode
  /** The list region that scrolls the items. It mounts each time the menu opens. */
  list?: {
    ref?: Ref<HTMLDivElement>
    /** StyleX styles for the list, such as a `maxHeight`. */
    xstyle?: StyleXArg
    /** Inline styles for the list, for values measured at run time such as `scrollPaddingTop`. */
    style?: CSSProperties
  }
  /** Runs when an item is clicked, before the menu closes. */
  onItemClick?: () => void
  padding?: Responsive<number>
  /** v4's `shouldFocus`: the UI SDK moves focus into the menu itself, so it is ignored. */
  shouldFocus?: 'first' | 'last' | null
  /**
   * For a menu that no `MenuButton` opens, such as a context menu a caller opens at a point:
   * whether it is open. Escape, an outside press and choosing an item ask to close it through
   * `onOpenChange`. Without `open`, a menu outside a `MenuButton` renders open in place.
   */
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /**
   * Where a menu without a `MenuButton` opens: an element, or a point `{x, y}` in the viewport.
   * Read on every check, so the menu follows a moving element.
   */
  anchor?: Element | {x: number; y: number} | null
  /** The popup options a `MenuButton`'s `popover` takes, for a menu without a `MenuButton`. */
  popover?: MenuPopoverOptions
}

/**
 * The popup of a menu. Inside a `MenuButton` it is that button's popup. On its own it renders open
 * in place, which only suits tests and stories. The focus props of v4's `Menu` (`shouldFocus`,
 * `onEscape`, `onClickOutside`, `registerElement`, `originElement`) have no equivalent: the UI SDK
 * moves focus into the menu and closes it itself.
 * @internal
 */
export function Menu(props: MenuProps) {
  const {
    children,
    className,
    footer,
    gap = 1,
    header,
    list,
    onItemClick,
    onOpenChange,
    open,
    padding = 1,
    shouldFocus: _shouldFocus,
    style,
    xstyle,
    anchor,
    popover: ownPopover,
    ...rest
  } = props
  const host = use(KitMenuHostContext)
  const items = useMemo<MenuItemsValue>(() => ({onItemClick}), [onItemClick])
  const popover = host ? host.popover : ownPopover
  const sectioned = Boolean(header || footer || list)
  const {align, side} = parsePlacement(popover?.placement)
  const container = usePopupContainer(popover?.portal)

  const content = (
    <KitMenuItemsContext value={items}>
      <MenuContent
        data-ui="Menu"
        {...rest}
        {...sx(
          [
            shared.popupSurface,
            shared.surfaceVars,
            shared.popupMotion,
            menuStyles.content,
            sectioned && menuStyles.sectioned,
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
        anchor={host ? undefined : anchor}
        container={container}
        finalFocus={host?.disableRestoreFocus ? 'none' : undefined}
        side={side}
        sideOffset={4}
      >
        {(state) => (
          <Layer xstyle={menuStyles.contents} onKeyDown={keepTextFieldKeys} open={state.open}>
            {sectioned ? (
              <>
                {header ? (
                  <div data-ui="MenuHeader" {...sx(menuStyles.pinned)}>
                    {header}
                  </div>
                ) : null}
                <div
                  data-ui="MenuList"
                  ref={list?.ref}
                  {...sx([menuStyles.list, gapStyles(gap), list?.xstyle], undefined, list?.style)}
                >
                  {children}
                </div>
                {footer ? (
                  <div data-ui="MenuFooter" {...sx(menuStyles.pinned)}>
                    {footer}
                  </div>
                ) : null}
              </>
            ) : (
              children
            )}
          </Layer>
        )}
      </MenuContent>
    </KitMenuItemsContext>
  )

  if (host) return content

  const controlled = open !== undefined
  return (
    <UiMenu
      dismissible={controlled}
      modal={false}
      onOpenChange={onOpenChange ? (nextOpen) => onOpenChange(nextOpen) : undefined}
      open={controlled ? open : true}
    >
      {content}
    </UiMenu>
  )
}
