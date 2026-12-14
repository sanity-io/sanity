import {type KeyboardEvent} from 'react'

const MENU = '[role="menu"]'
/** An element with a menu item role that the arrow keys pass over (`data-menu-navigation="skip"`). */
const ROW = '[role^="menuitem"]:not([data-menu-navigation="skip"])'

/** A row a filter or a hidden section takes out of the menu: `display: none` or `hidden`. */
function isShown(row: HTMLElement, menu: Element): boolean {
  // `hidden` may lose to a class that sets `display`, so it counts on its own
  const hidden = row.closest('[hidden]')
  if (hidden && menu.contains(hidden)) return false
  // A test DOM has no layout to ask
  return typeof row.checkVisibility === 'function' ? row.checkVisibility() : true
}

/**
 * The rows of one menu list that arrow keys can land on: its own rows, not those of a submenu
 * nested in it (a submenu that is closed has rows that cannot take focus), skipping rows a filter
 * hides. A disabled row stays: it is `aria-disabled` and takes focus, as the menu pattern wants.
 *
 * @internal
 */
export function eligibleMenuRows(menu: Element): HTMLElement[] {
  return Array.from(menu.querySelectorAll<HTMLElement>(ROW)).filter(
    (row) => row.closest(MENU) === menu && !row.matches(':disabled') && isShown(row, menu),
  )
}

/**
 * Arrow keys, Home and End move focus between the eligible rows of the menu list the key was
 * pressed in. `@sanity/ui` 5 moves between every row below the popover, which strands the focus
 * on a row of a closed submenu. Use as `onKeyDownCapture` of a menu's content: it takes over the
 * keys, so nothing below (a submenu's handler) or above acts on them as well.
 *
 * @internal
 */
export function handleMenuNavigationKeys(event: KeyboardEvent<HTMLElement>): void {
  if (event.altKey || event.ctrlKey || event.metaKey) return
  if (!['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return
  if (!(event.target instanceof Element)) return
  const menu = event.target.closest(MENU)
  if (!menu) return
  // Typing in a field of the menu (a search box) keeps its own cursor keys
  if (
    event.target.matches('input, textarea, select') &&
    (event.key === 'Home' || event.key === 'End')
  ) {
    event.stopPropagation()
    return
  }
  const rows = eligibleMenuRows(menu)
  if (rows.length === 0) return
  const index = rows.findIndex(
    (row) => row === document.activeElement || row.contains(document.activeElement),
  )
  let next: HTMLElement | undefined
  if (event.key === 'ArrowDown') next = rows[index === -1 ? 0 : (index + 1) % rows.length]
  else if (event.key === 'ArrowUp') {
    next = rows[index === -1 ? rows.length - 1 : (index - 1 + rows.length) % rows.length]
  } else if (event.key === 'Home') next = rows[0]
  else next = rows[rows.length - 1]
  event.preventDefault()
  event.stopPropagation()
  next?.focus()
}
