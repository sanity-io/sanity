import {type Locator, type Page} from '@playwright/test'

/**
 * The visible toasts. Astryx also mirrors every toast's text into a visually hidden live region
 * (`role="status"`) for screen readers, so `page.getByText(toastText)` finds two elements and fails
 * in strict mode. Scope the lookup to the toast region instead.
 */
export function getToasts(page: Page): Locator {
  return page.getByRole('region', {name: 'Notifications'})
}
