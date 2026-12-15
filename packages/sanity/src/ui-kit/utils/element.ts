/** @internal */
export function isHTMLElement(node: unknown): node is HTMLElement {
  return node instanceof Node && node.nodeType === Node.ELEMENT_NODE
}

function isNamedElement<T extends HTMLElement>(element: unknown, nodeName: string): element is T {
  return isHTMLElement(element) && element.nodeName === nodeName
}

/** @internal */
export function isHTMLAnchorElement(element: unknown): element is HTMLAnchorElement {
  return isNamedElement<HTMLAnchorElement>(element, 'A')
}

/** @internal */
export function isHTMLButtonElement(element: unknown): element is HTMLButtonElement {
  return isNamedElement<HTMLButtonElement>(element, 'BUTTON')
}

/** @internal */
export function isHTMLInputElement(element: unknown): element is HTMLInputElement {
  return isNamedElement<HTMLInputElement>(element, 'INPUT')
}

/** @internal */
export function isHTMLSelectElement(element: unknown): element is HTMLSelectElement {
  return isNamedElement<HTMLSelectElement>(element, 'SELECT')
}

/** @internal */
export function isHTMLTextAreaElement(element: unknown): element is HTMLTextAreaElement {
  return isNamedElement<HTMLTextAreaElement>(element, 'TEXTAREA')
}
