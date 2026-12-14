/**
 * Studio menus are plain DOM: a `Menu` is `[data-ui="Menu"]`, its rows are `[data-ui="MenuItem"]`
 * and a row that opens a submenu is `[data-ui="MenuGroup"]`. Keyboard movement, hover focus and
 * click delegation all read the DOM, so a row needs no registration with its menu and a menu can
 * hold rows through any number of wrapper components.
 */
export const MENU_SELECTOR = '[data-ui="Menu"]'
export const MENU_ROW_SELECTOR = '[data-ui="MenuItem"], [data-ui="MenuGroup"]'

export function isDisabledRow(row: Element): boolean {
  return (
    row.hasAttribute('disabled') ||
    row.getAttribute('aria-disabled') === 'true' ||
    row.getAttribute('data-disabled') === 'true'
  )
}

/** The rows that belong to `menu` itself, not to a submenu inside it. */
export function menuRows(menu: Element, options: {includeDisabled?: boolean} = {}): HTMLElement[] {
  return [...menu.querySelectorAll<HTMLElement>(MENU_ROW_SELECTOR)].filter(
    (row) =>
      row.closest(MENU_SELECTOR) === menu &&
      (options.includeDisabled || !isDisabledRow(row)) &&
      !row.closest('[hidden]'),
  )
}

/** Whether a key press comes from a field that edits text, where Home and End move the caret. */
export function isEditable(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  return (
    target.isContentEditable ||
    target instanceof HTMLTextAreaElement ||
    (target instanceof HTMLInputElement &&
      !['button', 'checkbox', 'radio', 'submit', 'reset'].includes(target.type))
  )
}
