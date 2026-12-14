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
import {type MenuItemsValue} from './context'
import {menuStyles} from './menuStyles'

/** @public */
export interface MenuProps extends Omit<
  HTMLProps<HTMLDivElement>,
  'as' | 'height' | 'list' | 'role' | 'tabIndex' | 'ref'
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
}

/**
 * A text field in the header keeps the keys it edits with. The menu would take them for typeahead
 * (typing "a" moves the focus to the item that starts with "a") and for item shortcuts, and the
 * field would never see the character. Arrow keys up and down, Enter, Tab and Escape still reach
 * the menu, which closes on Escape and moves on the arrows.
 */
function keepTextKeys(event: KeyboardEvent<HTMLElement>) {
  const target = event.target
  if (!(target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement)) return
  const {altKey, ctrlKey, key, metaKey} = event
  const editsText =
    ((key.length === 1 || key === 'Dead') && !ctrlKey && !metaKey && !altKey) ||
    key === 'Backspace' ||
    key === 'Delete' ||
    key === 'Home' ||
    key === 'End' ||
    key === 'ArrowLeft' ||
    key === 'ArrowRight'
  if (editsText) event.stopPropagation()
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
    footer,
    gap = 1,
    header,
    list,
    onItemClick,
    padding = 1,
    shouldFocus: _shouldFocus,
    style,
    xstyle,
    ...rest
  } = props
  const host = use(KitMenuHostContext)
  const items = useMemo<MenuItemsValue>(() => ({onItemClick}), [onItemClick])
  const popover = host?.popover
  const sectioned = Boolean(header || footer || list)
  const {align, side} = parsePlacement(popover?.placement)
  const container = usePopupContainer(popover?.portal)

  const content = (
    <KitMenuItemsContext value={items}>
      <MenuContent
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
        container={container}
        data-ui="Menu"
        finalFocus={host?.disableRestoreFocus ? 'none' : undefined}
        side={side}
        sideOffset={4}
      >
        {(state) => (
          <Layer xstyle={menuStyles.contents} open={state.open}>
            {sectioned ? (
              <>
                {header ? (
                  <div data-ui="MenuHeader" onKeyDown={keepTextKeys} {...sx(menuStyles.pinned)}>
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

  return (
    <UiMenu dismissible={false} modal={false} open>
      {content}
    </UiMenu>
  )
}
