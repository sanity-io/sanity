import * as stylex from '@stylexjs/stylex'
import {clsx} from 'clsx'
import {
  type FocusEvent,
  type HTMLProps,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type RefAttributes,
  useEffect,
  useRef,
} from 'react'

import {
  isEditable,
  isDisabledRow,
  MENU_ROW_SELECTOR,
  MENU_SELECTOR,
  menuRows,
} from '../_shared/menuDom'
import {useClickOutsideEvent} from '../_shared/overlayEvents'
import {spacePx} from '../_shared/space'

const styles = stylex.create({
  root: {
    boxSizing: 'border-box',
    display: 'flex',
    flexDirection: 'column',
    outline: 'none',
  },
})

/** @internal */
export type MenuProps = {
  'aria-labelledby'?: string
  /** A `@sanity/ui` 4 spacing index: the space between the rows. */
  'gap'?: number
  /** Called with the mouse press that landed outside the menu and `originElement`. */
  'onClickOutside'?: (event: globalThis.MouseEvent) => void
  /** Called when Escape is pressed in the menu. */
  'onEscape'?: () => void
  /** Called when a row that is not a submenu row is clicked. */
  'onItemClick'?: () => void
  'onItemSelect'?: (index: number) => void
  /** The element that opened the menu, which a press outside the menu may land on. */
  'originElement'?: HTMLElement | null
  /** A `@sanity/ui` 4 spacing index: the space around the rows. */
  'padding'?: number
  /** Which row takes the focus when the menu mounts. The menu itself takes it for `null`. */
  'shouldFocus'?: 'first' | 'last' | null
  'onBlurCapture'?: (event: FocusEvent<HTMLDivElement>) => void
} & Omit<HTMLProps<HTMLDivElement>, 'as' | 'height' | 'role' | 'tabIndex' | 'onBlurCapture'> &
  RefAttributes<HTMLDivElement>

/**
 * Customized menu. Studio menus import it instead of building their own, so a change to every
 * studio menu has a single place to go. It keeps the 4px inset on every side that the
 * `@sanity/ui` menu had, the same as the submenu of a `MenuGroup`.
 *
 * It moves the focus between its rows with the arrow keys, Home and End, focuses the row the
 * pointer is over, and reports clicks on its rows through `onItemClick`.
 *
 * @internal
 */
export function Menu(props: MenuProps) {
  const {
    ref,
    className,
    gap = 1,
    onClickOutside,
    onClick,
    onEscape,
    onItemClick,
    onItemSelect,
    onKeyDown,
    onPointerOver,
    originElement,
    padding = 1,
    shouldFocus = 'first',
    style,
    ...rest
  } = props
  const menuRef = useRef<HTMLDivElement | null>(null)
  const {className: styleClassName, style: styleProps} = stylex.props(styles.root)

  useEffect(() => {
    const menu = menuRef.current
    if (!menu) return
    const rows = menuRows(menu)
    const row = shouldFocus === 'last' ? rows.at(-1) : shouldFocus === 'first' ? rows[0] : undefined
    ;(row ?? menu).focus({preventScroll: true})
  }, [shouldFocus])

  useClickOutsideEvent(onClickOutside ?? false, () => [menuRef.current, originElement])

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event)
    const menu = menuRef.current
    if (event.defaultPrevented || !menu) return
    // A key press in a submenu belongs to the submenu
    if ((event.target as Element).closest(MENU_SELECTOR) !== menu) return

    if (event.key === 'Escape' && onEscape) {
      event.preventDefault()
      event.stopPropagation()
      onEscape()
      return
    }

    const isArrow = event.key === 'ArrowDown' || event.key === 'ArrowUp'
    // Home and End steer the menu from a search field only as the synthetic keys of the search
    // field's own focus handling, never as the keys that move its caret
    const isEdge =
      (event.key === 'Home' || event.key === 'End') &&
      (!isEditable(event.target) || !event.nativeEvent.isTrusted)
    if (!isArrow && !isEdge) return

    const rows = menuRows(menu)
    if (rows.length === 0) return
    event.preventDefault()
    event.stopPropagation()

    const current = rows.findIndex((row) => row.contains(document.activeElement))
    let next: number
    if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = rows.length - 1
    else if (event.key === 'ArrowDown') next = current < 0 ? 0 : (current + 1) % rows.length
    else next = current < 0 ? rows.length - 1 : (current - 1 + rows.length) % rows.length

    rows[next]?.focus({preventScroll: false})
    onItemSelect?.(next)
  }

  const handlePointerOver = (event: PointerEvent<HTMLDivElement>) => {
    onPointerOver?.(event)
    const menu = menuRef.current
    const row = (event.target as Element).closest<HTMLElement>(MENU_ROW_SELECTOR)
    if (!menu || !row || row.closest(MENU_SELECTOR) !== menu || isDisabledRow(row)) return
    if (document.activeElement !== row) row.focus({preventScroll: true})
  }

  const handleClick = (event: MouseEvent<HTMLDivElement>) => {
    onClick?.(event)
    const menu = menuRef.current
    const row = (event.target as Element).closest<HTMLElement>('[data-ui="MenuItem"]')
    if (!menu || !row || row.closest(MENU_SELECTOR) !== menu || isDisabledRow(row)) return
    onItemClick?.()
  }

  return (
    <div
      {...rest}
      className={clsx(styleClassName, className)}
      data-ui="Menu"
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      onPointerOver={handlePointerOver}
      ref={(element) => {
        menuRef.current = element
        if (typeof ref === 'function') ref(element)
        else if (ref) ref.current = element
      }}
      role="menu"
      style={{...styleProps, gap: spacePx(gap), padding: spacePx(padding), ...style}}
      tabIndex={-1}
    />
  )
}
