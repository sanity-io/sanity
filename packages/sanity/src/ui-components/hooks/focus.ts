/** @internal */
export function isHTMLElement(node: unknown): node is HTMLElement {
  return node instanceof HTMLElement
}

function attemptFocus(element: HTMLElement): boolean {
  if (element.tabIndex < 0 && !element.hasAttribute('tabindex')) return false
  if (element.matches(':disabled')) return false
  element.focus()
  return document.activeElement === element
}

/**
 * Focuses the first focusable descendant of `element`, depth first. Returns whether one took focus.
 *
 * @internal
 */
export function focusFirstDescendant(element: HTMLElement): boolean {
  for (const child of element.children) {
    if (isHTMLElement(child) && (attemptFocus(child) || focusFirstDescendant(child))) return true
  }
  return false
}

/**
 * Focuses the last focusable descendant of `element`, depth first. Returns whether one took focus.
 *
 * @internal
 */
export function focusLastDescendant(element: HTMLElement): boolean {
  for (const child of Array.from(element.children).toReversed()) {
    if (isHTMLElement(child) && (attemptFocus(child) || focusLastDescendant(child))) return true
  }
  return false
}
