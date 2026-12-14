import {describe, expect, it, vi} from 'vitest'

import {stateStyles} from '../helpers'

describe('stateStyles', () => {
  it('computes the styles once for the className and the style of one state', () => {
    const compute = vi.fn(() => [])
    const {className, style} = stateStyles<{open: boolean}>(compute)

    className({open: false})
    style({open: false})
    expect(compute).toHaveBeenCalledTimes(1)

    className({open: true})
    style({open: true})
    expect(compute).toHaveBeenCalledTimes(2)
  })

  it('merges the caller className and style with the computed ones', () => {
    const {className, style} = stateStyles<{open: boolean}>(
      () => [],
      (state) => (state.open ? 'open' : 'closed'),
      {color: 'red'},
    )
    expect(className({open: true})).toBe('open')
    expect(style({open: true})).toEqual({color: 'red'})
  })
})
