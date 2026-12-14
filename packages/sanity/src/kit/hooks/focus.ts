/** Whether `node` is an `HTMLElement`, in any window. */
export function isHTMLElement(node: unknown): node is HTMLElement {
  return (
    typeof node === 'object' &&
    node !== null &&
    (node as Node).nodeType === 1 &&
    typeof (node as HTMLElement).tagName === 'string'
  )
}

export function isHTMLAnchorElement(element: unknown): element is HTMLAnchorElement {
  return isHTMLElement(element) && element.nodeName === 'A'
}

export function isHTMLInputElement(element: unknown): element is HTMLInputElement {
  return isHTMLElement(element) && element.nodeName === 'INPUT'
}

export function isHTMLButtonElement(element: unknown): element is HTMLButtonElement {
  return isHTMLElement(element) && element.nodeName === 'BUTTON'
}

export function isHTMLSelectElement(element: unknown): element is HTMLSelectElement {
  return isHTMLElement(element) && element.nodeName === 'SELECT'
}

export function isHTMLTextAreaElement(element: unknown): element is HTMLTextAreaElement {
  return isHTMLElement(element) && element.nodeName === 'TEXTAREA'
}

/** Whether `element` can take focus. */
export function isFocusable(element: HTMLElement): boolean {
  if (
    element.tabIndex > 0 ||
    (element.tabIndex === 0 && element.getAttribute('tabindex') !== null)
  ) {
    return true
  }
  if ('disabled' in element && element.disabled) return false
  if (isHTMLAnchorElement(element)) return Boolean(element.href) && element.rel !== 'ignore'
  if (isHTMLInputElement(element)) return element.type !== 'hidden' && element.type !== 'file'
  return (
    isHTMLButtonElement(element) || isHTMLSelectElement(element) || isHTMLTextAreaElement(element)
  )
}

/** Focuses `element` if it can take focus. Returns whether it has focus afterwards. */
export function attemptFocus(element: HTMLElement): boolean {
  if (!isFocusable(element)) return false
  try {
    element.focus()
  } catch {
    // An element can refuse focus
  }
  return document.activeElement === element
}

/** Focuses the first focusable element in `element`, in document order. Returns whether one took focus. */
export function focusFirstDescendant(element: HTMLElement): boolean {
  for (const child of Array.from(element.childNodes)) {
    if (isHTMLElement(child) && (attemptFocus(child) || focusFirstDescendant(child))) return true
  }
  return false
}

/** Focuses the last focusable element in `element`, in document order. Returns whether one took focus. */
export function focusLastDescendant(element: HTMLElement): boolean {
  for (const child of Array.from(element.childNodes).reverse()) {
    if (isHTMLElement(child) && (attemptFocus(child) || focusLastDescendant(child))) return true
  }
  return false
}
