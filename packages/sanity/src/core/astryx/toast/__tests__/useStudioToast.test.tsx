import {act, render, renderHook, screen} from '@testing-library/react'
import {describe, expect, test, vi} from 'vitest'

import {useStudioToast} from '../useStudioToast'

/** The text inside the visible toasts, leaving out the screen reader announcement of the same text. */
function inToasts(text: string) {
  return screen.queryAllByText(text, {selector: '[data-toast-id] *'})
}

describe('useStudioToast', () => {
  test('returns the same object on every render, so it can sit in dependency arrays', () => {
    const {result, rerender} = renderHook(() => useStudioToast())
    const first = result.current

    rerender()

    expect(result.current).toBe(first)
    expect(result.current.push).toBe(first.push)
  })

  test('push returns the given id, or a generated one', () => {
    const {result} = renderHook(() => useStudioToast())
    let given = ''
    let generated = ''
    let another = ''

    act(() => {
      given = result.current.push({id: 'my-toast', title: 'one', duration: Infinity})
      generated = result.current.push({title: 'two', duration: Infinity})
      another = result.current.push({title: 'three', duration: Infinity})
    })

    expect(given).toBe('my-toast')
    expect(generated).not.toBe('')
    expect(generated).not.toBe(another)
  })

  test('shows the title and description of the toast', async () => {
    vi.useFakeTimers()
    const {result} = renderHook(() => useStudioToast())

    await act(async () => {
      result.current.push({
        id: 'visible',
        status: 'success',
        title: 'Document published',
        description: 'Everyone can see it now',
        duration: Infinity,
      })
    })

    expect(inToasts('Document published')).toHaveLength(1)
    expect(inToasts('Everyone can see it now')).toHaveLength(1)
    vi.useRealTimers()
  })

  test('a push with the id of a visible toast updates it in place', async () => {
    const {result} = renderHook(() => useStudioToast())

    await act(async () => {
      result.current.push({id: 'progress', title: 'Uploading', duration: Infinity})
    })
    expect(inToasts('Uploading')).toHaveLength(1)

    await act(async () => {
      result.current.push({id: 'progress', title: 'Upload complete', duration: Infinity})
    })

    expect(inToasts('Uploading')).toHaveLength(0)
    expect(inToasts('Upload complete')).toHaveLength(1)
  })

  test('a duration of 0.01 removes the toast with that id', async () => {
    const {result} = renderHook(() => useStudioToast())

    await act(async () => {
      result.current.push({id: 'going', title: 'Going away', duration: Infinity})
    })
    expect(inToasts('Going away')).toHaveLength(1)

    let returned = ''
    await act(async () => {
      returned = result.current.push({id: 'going', duration: 0.01})
    })

    expect(returned).toBe('going')
    // jsdom plays no transitions, so finish the exit one that collapses the toast's row
    const row = inToasts('Going away')[0]?.closest('[data-toast-id]')
    await act(async () => {
      row?.dispatchEvent(
        Object.assign(new Event('transitionend', {bubbles: true}), {
          propertyName: 'grid-template-rows',
        }),
      )
    })
    expect(inToasts('Going away')).toHaveLength(0)
  })

  test('a duration of 0.01 for a toast that is not shown does nothing', () => {
    const {result} = renderHook(() => useStudioToast())

    expect(() =>
      act(() => void result.current.push({id: 'never-shown', duration: 0.01})),
    ).not.toThrow()
  })

  test('works from inside a component tree', async () => {
    function PushOnClick() {
      const toast = useStudioToast()
      return (
        <button
          type="button"
          onClick={() =>
            toast.push({status: 'error', title: 'Something failed', duration: Infinity})
          }
        >
          fail
        </button>
      )
    }
    render(<PushOnClick />)

    await act(async () => {
      screen.getByText('fail').click()
    })

    expect(inToasts('Something failed')).toHaveLength(1)
  })
})
