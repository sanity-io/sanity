/** The ui5 tooltip a trigger opens: the one its `interestfor` names, which stays mounted while closed */
export function tooltipOf(trigger: Element): HTMLElement | null {
  const id = trigger.getAttribute('interestfor')
  if (!id || trigger.getAttribute('aria-describedby') !== id) return null
  return document.getElementById(id)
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
