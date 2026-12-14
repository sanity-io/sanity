import {
  toBeDisabled as jestDomToBeDisabled,
  toBeEnabled as jestDomToBeEnabled,
} from '@testing-library/jest-dom/matchers'
import {type MatcherResult, type MatcherState} from 'vitest'

// Astryx controls (`Button`, `Tab`, ...) mark themselves disabled with `aria-disabled="true"` and
// keep their tab stop, where the `@sanity/ui` 4 controls set the native `disabled` attribute.
// jest-dom reads only the native attribute, so these matchers also count `aria-disabled="true"`
// on the element itself, which is how assistive technology reads it too.
function hasAriaDisabled(element: unknown): boolean {
  return element instanceof Element && element.getAttribute('aria-disabled') === 'true'
}

export function toBeDisabled(this: MatcherState, element: HTMLElement | SVGElement): MatcherResult {
  const result = jestDomToBeDisabled.call(this, element)
  if (result.pass || !hasAriaDisabled(element)) return result
  return {
    pass: true,
    message: () =>
      `Received element is disabled with aria-disabled="true", expected it to be enabled`,
  }
}

export function toBeEnabled(this: MatcherState, element: HTMLElement | SVGElement): MatcherResult {
  const result = jestDomToBeEnabled.call(this, element)
  if (!result.pass || !hasAriaDisabled(element)) return result
  return {
    pass: false,
    message: () =>
      `Received element is disabled with aria-disabled="true", expected it to be enabled`,
  }
}
