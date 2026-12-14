import {type KeyboardEvent} from 'react'

const MENU = '[role="menu"]'
const ROW = '[role^="menuitem"]'

/**
 * The rows of one menu list that arrow keys can land on: its own rows, not those of a submenu
 * nested in it (a submenu that is closed has rows that cannot take focus), skipping rows a filter
 * hides. A disabled row stays: it is `aria-disabled` and takes focus, as the menu pattern wants.
 *
 * @internal
 */
export function eligibleMenuRows(menu: Element): HTMLElement[] {
  return Array.from(menu.querySelectorAll<HTMLElement>(ROW)).filter(
    (row) =>
      row.closest(MENU) === menu &&
      !row.matches(':disabled') &&
      !(row.closest('[hidden]') && menu.contains(row.closest('[hidden]'))),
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
