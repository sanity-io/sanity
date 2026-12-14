/** The description Astryx mounts for an enabled tooltip, which the trigger points at while it is closed */
export function tooltipOf(trigger: Element): HTMLElement | null {
  const id = trigger.getAttribute('aria-describedby')
  return id ? document.getElementById(id) : null
}

/** The text of an element, leaving out the tooltips mounted inside it */
export function textWithoutTooltips(element: Element): string {
  const clone = element.cloneNode(true) as Element
  for (const tooltip of clone.querySelectorAll(
    '[role="tooltip"], [data-astryx-tooltip-description]',
  )) {
    tooltip.remove()
  }
  return clone.textContent ?? ''
}

/** Whether an element is shown: closed popovers and tooltips stay mounted, hidden by the user-agent stylesheet */
export function isShown(element: Element): boolean {
  for (let node: Element | null = element; node; node = node.parentElement) {
    if (getComputedStyle(node).display === 'none') return false
  }
  return true
}

/**
 * The texts of the tooltips that are enabled. Astryx mounts the content of each as a description
 * of its trigger: a hidden one until the tooltip first opens, and inside the tooltip after that.
 */
export function tooltipTexts(): string[] {
  return [...document.querySelectorAll('[data-astryx-tooltip-description], [role="tooltip"]')]
    .map((description) => description.textContent ?? '')
    .filter(Boolean)
}
