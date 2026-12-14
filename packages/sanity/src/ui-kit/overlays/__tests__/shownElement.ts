/**
 * The element a selector matches, or `null` while it is not in the DOM or is not painted. Closed
 * overlays keep their content mounted, under a hidden `Activity`, so "gone" means "not shown".
 */
export function shownElement(selector: string): HTMLElement | null {
  const element = document.querySelector<HTMLElement>(selector)
  return element?.checkVisibility() ? element : null
}
