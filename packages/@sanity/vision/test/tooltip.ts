/** The tooltip that names or describes a trigger, which stays mounted while closed */
export function tooltipOf(trigger: Element): HTMLElement | null {
  const id = trigger.getAttribute('aria-describedby') ?? trigger.getAttribute('aria-labelledby')
  const tooltip = id ? document.getElementById(id) : null
  return tooltip?.getAttribute('role') === 'tooltip' ? tooltip : null
}

/** The text of an element, leaving out the closed tooltips mounted inside it */
export function textWithoutTooltips(element: Element): string {
  const clone = element.cloneNode(true) as Element
  for (const tooltip of clone.querySelectorAll('[role="tooltip"]')) tooltip.remove()
  return clone.textContent ?? ''
}

/** Whether an element is shown: closed popovers and tooltips stay mounted, hidden by the user-agent stylesheet */
export function isShown(element: Element): boolean {
  for (let node: Element | null = element; node; node = node.parentElement) {
    if (getComputedStyle(node).display === 'none') return false
  }
  return true
}
