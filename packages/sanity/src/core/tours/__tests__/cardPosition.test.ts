import {describe, expect, it} from 'vitest'

import {getGuidePanelSide, getTourCardPosition} from '../cardPosition'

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

describe('getGuidePanelSide', () => {
  const panel = {width: 340, height: 400}

  it('docks bottom right when there is no element', () => {
    expect(getGuidePanelSide(null, panel, viewport)).toBe('right')
  })

  it('docks bottom right when the element is clear of that corner', () => {
    expect(getGuidePanelSide({top: 20, left: 900, width: 100, height: 30}, panel, viewport)).toBe(
      'right',
    )
  })

  it('docks bottom left when the element would be under the panel', () => {
    // A footer action in the bottom-right corner, like Publish or Manage versions
    expect(getGuidePanelSide({top: 760, left: 1000, width: 90, height: 25}, panel, viewport)).toBe(
      'left',
    )
  })
})
