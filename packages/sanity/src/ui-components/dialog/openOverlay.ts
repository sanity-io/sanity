const OPEN_OVERLAYS = ':popover-open:not([popover="hint"])'
const NATIVE_DISMISSED_OVERLAYS = ':is([popover="auto"], [popover=""])'

function query(root: ParentNode, selector: string): Element[] {
  try {
    return Array.from(root.querySelectorAll(selector))
  } catch {
    // An environment without `:popover-open` (jsdom) has no native popover to be open
    return []
  }
}

/**
 * The open overlays inside `root` that own Escape before the element around them: a menu, a
 * picker's results or a controlled popover. A tooltip (`popover="hint"`) is a description, not an
 * overlay, and never takes Escape.
 *
 * @internal
 */
export function findOpenOverlays(root: ParentNode): Element[] {
  return query(root, OPEN_OVERLAYS)
}

/**
 * Whether the browser itself closes the topmost of `overlays` on Escape: an `auto` popover does,
 * a `manual` one never does, so its owner has to.
 *
 * @internal
 */
export function dismissedByBrowser(overlays: Element[]): boolean {
  return overlays.some((overlay) => overlay.matches(NATIVE_DISMISSED_OVERLAYS))
}
