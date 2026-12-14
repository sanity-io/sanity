import {describe, expect, test} from 'vitest'

import {resolvePlacement} from '../fallbackPlacement'

const boundary = {top: 0, left: 0, right: 1000, bottom: 800}
const popup = {width: 300, height: 200}

describe('resolvePlacement', () => {
  test('keeps the placement when it fits', () => {
    const reference = {top: 300, left: 100, right: 180, bottom: 330}
    expect(
      resolvePlacement({
        boundary,
        fallbackPlacements: ['bottom-end'],
        placement: 'right-start',
        popup,
        reference,
      }),
    ).toBe('right-start')
  })

  test('takes the first fallback that fits, not the opposite side', () => {
    // No room to the right of the reference, plenty to its left and below it
    const reference = {top: 300, left: 900, right: 980, bottom: 330}
    expect(
      resolvePlacement({
        boundary,
        fallbackPlacements: ['bottom-end'],
        placement: 'right-start',
        popup,
        reference,
      }),
    ).toBe('bottom-end')
  })

  test('tries the fallbacks in order', () => {
    const reference = {top: 300, left: 900, right: 980, bottom: 330}
    expect(
      resolvePlacement({
        boundary,
        fallbackPlacements: ['bottom-start', 'left-start', 'top'],
        placement: 'right-start',
        popup,
        reference,
      }),
    ).toBe('left-start')
  })

  test('a placement that sticks out along its side does not fit', () => {
    // `bottom-start` would reach past the right edge (900 + 300 > 1000), `bottom-end` does not
    const reference = {top: 100, left: 900, right: 980, bottom: 130}
    expect(
      resolvePlacement({
        boundary,
        fallbackPlacements: ['bottom-end'],
        placement: 'bottom-start',
        popup,
        reference,
      }),
    ).toBe('bottom-end')
  })

  test('without a fit, the placement that sticks out the least wins', () => {
    const tall = {width: 300, height: 900}
    const reference = {top: 100, left: 900, right: 980, bottom: 130}
    expect(
      resolvePlacement({
        boundary,
        fallbackPlacements: ['left-start', 'top'],
        placement: 'bottom',
        popup: tall,
        reference,
      }),
    ).toBe('left-start')
  })

  test('respects the padding and the gap to the reference', () => {
    // The popup ends at 590 + 4 + 202 = 796, the last pixel the 4px padding leaves of 800
    const reference = {top: 400, left: 100, right: 180, bottom: 590}
    const options = {boundary, fallbackPlacements: ['top' as const], placement: 'bottom' as const}
    expect(resolvePlacement({...options, popup: {width: 100, height: 202}, reference})).toBe(
      'bottom',
    )
    expect(resolvePlacement({...options, popup: {width: 100, height: 203}, reference})).toBe('top')
  })
})
