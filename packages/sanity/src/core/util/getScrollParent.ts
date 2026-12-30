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

/** The nearest scroll container whose content overflows it, so it clips what scrolls out of view */
export function getClippingScrollParent(element: Element | null): HTMLElement | null {
  const scrollParent = getScrollParent(element)
  if (scrollParent && scrollParent.scrollHeight <= scrollParent.clientHeight) {
    return getClippingScrollParent(scrollParent)
  }
  return scrollParent
}
