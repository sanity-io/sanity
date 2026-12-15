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

  describe('when no placement fits on both axes', () => {
    // A 400x400 boundary, a 60x30 trigger at (10, 260) and a 240x350 popup, as in Floating UI's
    // `flip` of `@sanity/ui` v4: below and above the trigger the popup is short of room along its own
    // side (above it by 98px), left of it too, and right of it it only sticks out along the side,
    // which `shift` fixes
    const small = {top: 0, left: 0, right: 400, bottom: 400}
    const trigger = {top: 260, left: 10, right: 70, bottom: 290}
    const big = {width: 240, height: 350}

    test('takes the placement that fits along its own side over the one that sticks out the least', () => {
      expect(
        resolvePlacement({
          boundary: small,
          fallbackPlacements: ['top-start', 'left-start', 'right-start'],
          placement: 'bottom-start',
          popup: big,
          reference: trigger,
        }),
      ).toBe('right-start')
    })

    test('among those, takes the one that sticks out the least where it extends to', () => {
      // Both fit along their own side; `right-start` sticks out 214px past the bottom, `right-end` 64px
      // past the top
      expect(
        resolvePlacement({
          boundary: small,
          fallbackPlacements: ['right-end', 'right-start'],
          placement: 'left-start',
          popup: big,
          reference: trigger,
        }),
      ).toBe('right-end')
    })

    test('falls back to the least overflow in total when nothing fits along its own side', () => {
      expect(
        resolvePlacement({
          boundary: {top: 0, left: 0, right: 400, bottom: 400},
          fallbackPlacements: ['top-start'],
          placement: 'bottom-start',
          popup: {width: 240, height: 700},
          reference: trigger,
        }),
      ).toBe('top-start')
    })
  })
})
