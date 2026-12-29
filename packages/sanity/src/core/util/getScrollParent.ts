/** The nearest ancestor that scrolls vertically, such as a Portable Text editor's scroll container */
export function getScrollParent(element: Element | null): HTMLElement | null {
  let node = element?.parentElement ?? null
  while (node) {
    const {overflowY} = getComputedStyle(node)
    if (overflowY === 'auto' || overflowY === 'scroll') {
      return node
    }
    node = node.parentElement
  }
  return null
}
