/**
 * Whether a control is disabled for the user: natively (`disabled`), or as an ARIA-disabled control
 * that stays focusable (`aria-disabled="true"`), which is how Astryx buttons disable themselves.
 */
export function isDisabled(element: Element): boolean {
  return element.matches(':disabled') || element.getAttribute('aria-disabled') === 'true'
}
