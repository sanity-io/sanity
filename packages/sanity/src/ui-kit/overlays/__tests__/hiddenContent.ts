import {screen, waitFor} from '@testing-library/react'

/**
 * Whether the element is hidden the way a hidden `Activity` hides it: `display: none` on the
 * outermost element of the hidden content. jsdom loads no stylesheet, so this is the only way
 * content is hidden in a test.
 */
export function isHidden(element: Element): boolean {
  for (let current: Element | null = element; current; current = current.parentElement) {
    if ((current as HTMLElement).style.display === 'none') return true
  }
  return false
}

/** The element with the test id, or `null` while it is not in the DOM or is hidden */
export function queryOpen(testId: string): HTMLElement | null {
  const element = screen.queryByTestId(testId)
  return element && !isHidden(element) ? element : null
}

/** Waits for the element with the test id to be in the DOM and not hidden */
export async function findOpen(testId: string, timeout = 1000): Promise<HTMLElement> {
  return waitFor(
    () => {
      const element = queryOpen(testId)
      if (!element) throw new Error(`"${testId}" is not open`)
      return element
    },
    {timeout},
  )
}
