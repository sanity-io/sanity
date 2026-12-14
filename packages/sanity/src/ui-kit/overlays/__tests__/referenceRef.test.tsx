import {render, screen} from '@testing-library/react'
import {type ReactElement, type RefObject} from 'react'
import {describe, expect, test, vi} from 'vitest'

import {attachReferenceRef, createReferenceRef, getReferenceSlot} from '../referenceRef'

describe('the reference ref of a popup', () => {
  test('sets the element of the child and keeps the ref the child had', () => {
    const own: RefObject<HTMLElement | null> = {current: null}
    const set = vi.fn()
    const ref = createReferenceRef(own, set)

    render(<button ref={ref} type="button" />)
    const button = screen.getByRole('button')

    expect(set).toHaveBeenCalledWith(button)
    expect(own.current).toBe(button)
    expect(getReferenceSlot({ref})).toEqual({own, set})
  })

  test('is told apart from a ref that is not one', () => {
    expect(getReferenceSlot({ref: {current: null}})).toBeUndefined()
    expect(getReferenceSlot({ref: () => {}})).toBeUndefined()
    expect(getReferenceSlot({})).toBeUndefined()
  })

  test('attachReferenceRef gives the child the ref of the popup, as a tooltip that has not loaded does', () => {
    const set = vi.fn()
    const own: RefObject<HTMLButtonElement | null> = {current: null}
    const child: ReactElement = <button ref={own} type="button" />

    render(attachReferenceRef(child, {ref: createReferenceRef(undefined, set)}))
    const button = screen.getByRole('button')

    expect(set).toHaveBeenCalledWith(button)
    expect(own.current).toBe(button)
  })

  test('attachReferenceRef leaves the child alone without a reference ref', () => {
    const child: ReactElement = <button type="button" />
    expect(attachReferenceRef(child, {ref: {current: null}})).toBe(child)
    expect(attachReferenceRef(child, {})).toBe(child)
  })
})
