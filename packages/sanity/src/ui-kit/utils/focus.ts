import {
  isHTMLAnchorElement,
  isHTMLButtonElement,
  isHTMLElement,
  isHTMLInputElement,
  isHTMLSelectElement,
  isHTMLTextAreaElement,
} from './element'

/** @internal */
export function isFocusable(element: HTMLElement): boolean {
  if (
    element.tabIndex > 0 ||
    (element.tabIndex === 0 && element.getAttribute('tabIndex') !== null)
  ) {
    return true
  }
  if (isHTMLAnchorElement(element)) return Boolean(element.href) && element.rel !== 'ignore'
  if (isHTMLInputElement(element)) {
    return element.type !== 'hidden' && element.type !== 'file' && !element.disabled
  }
  if (
    isHTMLButtonElement(element) ||
    isHTMLSelectElement(element) ||
    isHTMLTextAreaElement(element)
  ) {
    return !element.disabled
  }
  return false
}

/** @internal */
export function attemptFocus(element: HTMLElement): boolean {
  if (!isFocusable(element)) return false
  try {
    element.focus()
  } catch {
    // The element refused focus; the check below reports it
  }
  return document.activeElement === element
}

/**
 * Focuses the first focusable descendant in document order, and returns whether one took focus.
 * @internal
 */
export function focusFirstDescendant(element: HTMLElement): boolean {
  for (let i = 0; i < element.childNodes.length; i++) {
    const child = element.childNodes[i]
    if (isHTMLElement(child) && (attemptFocus(child) || focusFirstDescendant(child))) return true
  }
  return false
}

/**
 * Focuses the last focusable descendant in document order, and returns whether one took focus.
 * @internal
 */
export function focusLastDescendant(element: HTMLElement): boolean {
  for (let i = element.childNodes.length - 1; i >= 0; i--) {
    const child = element.childNodes[i]
    if (isHTMLElement(child) && (attemptFocus(child) || focusLastDescendant(child))) return true
  }
  return false
}
