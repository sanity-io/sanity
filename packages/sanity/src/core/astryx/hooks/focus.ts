function isFocusable(element: HTMLElement): boolean {
  if (
    element.tabIndex > 0 ||
    (element.tabIndex === 0 && element.getAttribute('tabindex') !== null)
  ) {
    return true
  }
  if (element instanceof HTMLAnchorElement) return Boolean(element.href) && element.rel !== 'ignore'
  if (element instanceof HTMLInputElement) {
    return element.type !== 'hidden' && element.type !== 'file' && !element.disabled
  }
  if (
    element instanceof HTMLButtonElement ||
    element instanceof HTMLSelectElement ||
    element instanceof HTMLTextAreaElement
  ) {
    return !element.disabled
  }
  return false
}

function attemptFocus(element: HTMLElement): boolean {
  if (!isFocusable(element)) return false
  try {
    element.focus()
  } catch {
    // Focusing can throw for elements that are being removed
  }
  return document.activeElement === element
}

/**
 * Focuses the first focusable descendant of `element`, depth first. Returns whether something took
 * focus.
 *
 * @internal
 */
export function focusFirstDescendant(element: HTMLElement): boolean {
  for (const child of element.childNodes) {
    if (child instanceof HTMLElement && (attemptFocus(child) || focusFirstDescendant(child))) {
      return true
    }
  }
  return false
}

/**
 * Focuses the last focusable descendant of `element`, depth first from the end. Returns whether
 * something took focus.
 *
 * @internal
 */
export function focusLastDescendant(element: HTMLElement): boolean {
  for (let index = element.childNodes.length - 1; index >= 0; index--) {
    const child = element.childNodes[index]
    if (child instanceof HTMLElement && (attemptFocus(child) || focusLastDescendant(child))) {
      return true
    }
  }
  return false
}
