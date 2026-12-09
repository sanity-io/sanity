import {describe, expect, it} from 'vitest'

import {getTourCardPosition} from '../cardPosition'

const viewport = {width: 1200, height: 800}

describe('getTourCardPosition', () => {
  it('places the card below the element when there is room', () => {
    expect(getTourCardPosition({top: 50, left: 100, width: 80, height: 30}, viewport, 320)).toEqual(
      {left: 100, top: 92},
    )
  })

  it('places the card above the element near the bottom of the screen', () => {
    expect(
      getTourCardPosition({top: 700, left: 100, width: 80, height: 30}, viewport, 320),
    ).toEqual({left: 100, bottom: 112})
  })

  it('keeps the card inside the screen horizontally', () => {
    expect(
      getTourCardPosition({top: 50, left: 1150, width: 40, height: 30}, viewport, 320).left,
    ).toBe(868)
    expect(
      getTourCardPosition({top: 50, left: -20, width: 40, height: 30}, viewport, 320).left,
    ).toBe(12)
  })
})
