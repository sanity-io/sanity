import {expect, type Page} from '@playwright/test'

interface ToastTextMatch {
  /** Elements with the text, screen-reader-only copies left out. */
  matches: number
  /** How many of those Playwright would consider visible. */
  visible: number
}

/**
 * Expects exactly one element with the toast's text, other than screen-reader-only copies, and
 * expects it to be visible.
 *
 * Some toasters also copy each toast's text into a live region that is hidden from sight but not
 * from Playwright: a 1px box clipped by `clip` or `clip-path`, which still has a bounding box and so
 * counts as visible. Those copies are left out, whatever library renders them. A toast that itself
 * sits in a `role="status"` or `aria-live` region still counts: only the clipping is looked at.
 */
export async function expectToastText(
  page: Page,
  text: string,
  options: {timeout?: number} = {},
): Promise<void> {
  await expect
    .poll(() => page.getByText(text).evaluateAll(countToastText), {
      message: `expected one visible toast with the text "${text}"`,
      timeout: options.timeout,
    })
    .toEqual({matches: 1, visible: 1} satisfies ToastTextMatch)
}

// Runs in the page, so it must stay self-contained
function countToastText(elements: Element[]): ToastTextMatch {
  const isScreenReaderOnly = (element: Element): boolean => {
    for (let node: Element | null = element; node; node = node.parentElement) {
      const style = getComputedStyle(node)
      // Legacy visually-hidden patterns still clip with `clip`, so it has to be read
      const clip = style.getPropertyValue('clip')
      const rect = node.getBoundingClientRect()
      const clips =
        style.overflow === 'hidden' ||
        style.overflowX === 'hidden' ||
        style.overflowY === 'hidden' ||
        clip !== 'auto' ||
        style.clipPath !== 'none'
      if ((rect.width <= 1 || rect.height <= 1) && clips) return true
      if (/inset\(\s*(50|100)%/.test(style.clipPath)) return true
      if (/^rect\(0(px)?,? 0(px)?,? 0(px)?,? 0(px)?\)$/.test(clip)) return true
    }
    return false
  }
  const onScreen = elements.filter((element) => !isScreenReaderOnly(element))
  const visible = onScreen.filter((element) => {
    const rect = element.getBoundingClientRect()
    return rect.width > 0 && rect.height > 0 && getComputedStyle(element).visibility !== 'hidden'
  })
  return {matches: onScreen.length, visible: visible.length}
}
