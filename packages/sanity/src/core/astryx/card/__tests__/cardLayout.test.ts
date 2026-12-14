import {describe, expect, test} from 'vitest'

import {resolveCardLayout} from '../cardLayout'
import {resolveBreakpoints} from '../responsive'

describe('resolveBreakpoints', () => {
  test('is empty when nothing is set', () => {
    expect(resolveBreakpoints(undefined, undefined)).toEqual([])
  })

  test('wraps a single value', () => {
    expect(resolveBreakpoints(3)).toEqual([3])
  })

  test('the last source that is set wins at every breakpoint', () => {
    expect(resolveBreakpoints([1, 2, 3], 5)).toEqual([5])
    expect(resolveBreakpoints(4, [1, 2], undefined)).toEqual([1, 2])
  })

  test('ignores entries past the last breakpoint', () => {
    expect(resolveBreakpoints([0, 1, 2, 3, 4, 5, 6, 7, 8])).toHaveLength(7)
  })
})

describe('resolveCardLayout', () => {
  test('without props there are no styles and no inline variables', () => {
    const layout = resolveCardLayout({})

    expect(layout.styles.every((style) => style === null)).toBe(true)
    expect(layout.vars).toBeUndefined()
  })

  test('single values resolve to static styles without inline variables', () => {
    const layout = resolveCardLayout({padding: 3, radius: 2, shadow: 1})

    expect(layout.styles.filter(Boolean)).toHaveLength(6)
    expect(layout.vars).toBeUndefined()
  })

  test('an array of equal values is as static as a single value', () => {
    expect(resolveCardLayout({padding: [2, 2, 2]}).vars).toBeUndefined()
  })

  test('shadow 0 and out of range indexes draw nothing', () => {
    const layout = resolveCardLayout({shadow: 0, radius: 40})

    expect(layout.styles.every((style) => style === null)).toBe(true)
    expect(layout.vars).toBeUndefined()
  })

  test('only the sides that are set get a style', () => {
    const [top, right, bottom, left] = resolveCardLayout({paddingTop: 2}).styles

    expect(top).not.toBeNull()
    expect(right).toBeNull()
    expect(bottom).toBeNull()
    expect(left).toBeNull()
  })

  test('paddingX and paddingY are the same as setting their two sides', () => {
    const axes = resolveCardLayout({paddingX: 3, paddingY: 1}).styles
    const sides = resolveCardLayout({
      paddingTop: 1,
      paddingBottom: 1,
      paddingLeft: 3,
      paddingRight: 3,
    }).styles

    expect(axes).toEqual(sides)
    expect(axes.slice(0, 4).every(Boolean)).toBe(true)
  })

  test('single sides win over the axis, and the axis over padding', () => {
    const base = resolveCardLayout({padding: 1}).styles
    const withAxis = resolveCardLayout({padding: 1, paddingY: 4}).styles
    const withSide = resolveCardLayout({padding: 1, paddingY: 4, paddingTop: 6}).styles

    expect(withAxis[0]).not.toBe(base[0])
    expect(withAxis[1]).toBe(base[1])
    expect(withSide[0]).not.toBe(withAxis[0])
    expect(withSide[2]).toBe(withAxis[2])
  })

  test('responsive padding sets one variable per breakpoint, repeating the last value', () => {
    const {vars} = resolveCardLayout({paddingTop: [1, 3, 5]})

    expect(vars).toEqual({
      '--studio-card-pt-0': 'var(--sanity-space-1)',
      '--studio-card-pt-1': 'var(--sanity-space-3)',
      '--studio-card-pt-2': 'var(--sanity-space-5)',
      '--studio-card-pt-3': 'var(--sanity-space-5)',
      '--studio-card-pt-4': 'var(--sanity-space-5)',
      '--studio-card-pt-5': 'var(--sanity-space-5)',
      '--studio-card-pt-6': 'var(--sanity-space-5)',
    })
  })

  test('responsive padding on every side sets the variables of all four', () => {
    const {vars} = resolveCardLayout({padding: [1, 2]})

    expect(
      Object.keys(vars ?? {}).filter((key) => key.startsWith('--studio-card-pt-')),
    ).toHaveLength(7)
    expect(
      Object.keys(vars ?? {}).filter((key) => key.startsWith('--studio-card-pr-')),
    ).toHaveLength(7)
    expect(
      Object.keys(vars ?? {}).filter((key) => key.startsWith('--studio-card-pb-')),
    ).toHaveLength(7)
    expect(
      Object.keys(vars ?? {}).filter((key) => key.startsWith('--studio-card-pl-')),
    ).toHaveLength(7)
  })

  test('responsive radius and shadow read the radius and elevation tokens', () => {
    const {vars} = resolveCardLayout({radius: [1, 3], shadow: [0, 2]})

    expect(vars).toMatchObject({
      '--studio-card-radius-0': 'var(--sanity-radius-1)',
      '--studio-card-radius-1': 'var(--sanity-radius-3)',
      '--studio-card-shadow-0': '0 0 #0000',
      '--studio-card-shadow-1': 'var(--sanity-elevation-2)',
    })
  })
})
