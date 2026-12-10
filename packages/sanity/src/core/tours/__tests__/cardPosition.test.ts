import {describe, expect, it} from 'vitest'

import {getGuidePanelPlacement, getGuidePanelRect, getTourCardPosition} from '../cardPosition'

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

describe('getGuidePanelPlacement', () => {
  const panel = {width: 340, height: 300}
  const navbarBottom = 50
  const place = (avoid: Parameters<typeof getGuidePanelPlacement>[0]) =>
    getGuidePanelPlacement(avoid, panel, viewport, navbarBottom)

  // Elements in each corner of the 1200 x 800 screen
  const bottomRight = {top: 760, left: 1000, width: 90, height: 25}
  const bottomLeft = {top: 760, left: 40, width: 90, height: 25}
  const topRight = {top: 80, left: 1000, width: 90, height: 25}

  it('docks bottom right when nothing is in the way', () => {
    expect(place([])).toBe('bottom-right')
    expect(place([{top: 20, left: 600, width: 100, height: 30}])).toBe('bottom-right')
  })

  it('docks bottom left when the element sits in the bottom-right corner', () => {
    // Like Publish or Manage versions in the document footer
    expect(place([bottomRight])).toBe('bottom-left')
  })

  it('moves to a top corner when both bottom corners are taken', () => {
    expect(place([bottomRight, bottomLeft])).toBe('top-right')
    expect(place([bottomRight, bottomLeft, topRight])).toBe('top-left')
  })

  it('keeps clear of an open menu as well as the element', () => {
    // A tall menu down the right edge, like the perspective menu
    const menu = {top: 44, left: 900, width: 310, height: 700}
    expect(place([menu])).toBe('bottom-left')
  })

  it('covers the least when every corner covers something', () => {
    const big = {top: 0, left: 0, width: 1200, height: 800}
    const smallBottomLeft = {top: 700, left: 0, width: 20, height: 20}
    expect(place([big, smallBottomLeft])).toBe('bottom-right')
  })

  it('places the top corners below the navbar', () => {
    expect(getGuidePanelRect('top-left', panel, viewport, navbarBottom)).toEqual({
      left: 16,
      top: 66,
      width: 340,
      height: 300,
    })
  })
})
