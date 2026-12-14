import {render} from '@testing-library/react'
import {describe, expect, it, vi} from 'vitest'

import {mergeRefs, stateStyles} from '../helpers'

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
    const {className, style} = stateStyles<{open: boolean}>(() => [], 'caller', {color: 'red'})
    expect(className({open: true})).toBe('caller')
    expect(style({open: true})).toEqual({color: 'red'})
  })
})

describe('mergeRefs', () => {
  it('detaches object refs and callback refs without a cleanup when the element unmounts', () => {
    const objectRef: {current: HTMLInputElement | null} = {current: null}
    const calls: Array<HTMLInputElement | null> = []
    const callbackRef = (node: HTMLInputElement | null) => {
      calls.push(node)
    }
    const {unmount} = render(<input ref={mergeRefs(objectRef, callbackRef)} />)
    expect(objectRef.current).toBeInstanceOf(HTMLInputElement)

    unmount()

    expect(objectRef.current).toBeNull()
    expect(calls.at(-1)).toBeNull()
  })

  it('runs the cleanup a callback ref returns instead of calling it with null', () => {
    const cleanup = vi.fn()
    const callbackRef = vi.fn(() => cleanup)
    const {unmount} = render(<input ref={mergeRefs(callbackRef)} />)

    unmount()

    expect(cleanup).toHaveBeenCalledTimes(1)
    expect(callbackRef).not.toHaveBeenCalledWith(null)
  })
})
