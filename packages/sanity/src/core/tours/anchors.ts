/**
 * The attribute that marks an element a tour step can point at.
 *
 * @internal
 */
export const TOUR_ANCHOR_ATTRIBUTE = 'data-tour-anchor'

/**
 * Finds the first element marked with `data-tour-anchor="<anchor>"` that is on screen: it has a
 * size and is not hidden. Returns `null` when there is none.
 *
 * @internal
 */
export function findTourAnchor(
  anchor: string,
  root: ParentNode | null = typeof document === 'undefined' ? null : document,
): HTMLElement | null {
  if (!root) return null
  const candidates = root.querySelectorAll<HTMLElement>(
    `[${TOUR_ANCHOR_ATTRIBUTE}="${CSS.escape(anchor)}"]`,
  )
  for (const element of candidates) {
    if (isOnScreen(element)) return element
  }
  return null
}

function isOnScreen(element: HTMLElement): boolean {
  if (element.closest('[hidden]')) return false
  const rect = element.getBoundingClientRect()
  return rect.width > 0 && rect.height > 0
}
