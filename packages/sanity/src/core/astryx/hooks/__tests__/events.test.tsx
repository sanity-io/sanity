import {render, renderHook, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {useState} from 'react'
import {describe, expect, test, vi} from 'vitest'

import {useClickOutsideEvent} from '../useClickOutsideEvent'
import {useGlobalKeyDown} from '../useGlobalKeyDown'

/** Presses the primary mouse button on an element without releasing it, which fires `mousedown`. */
async function mouseDown(element: Element) {
  await userEvent.pointer({keys: '[MouseLeft>]', target: element})
}

describe('useGlobalKeyDown', () => {
  test('calls the handler for keydown on the window', async () => {
    const handler = vi.fn()
    renderHook(() => useGlobalKeyDown(handler))

    await userEvent.keyboard('{Escape}')

    expect(handler).toHaveBeenCalledTimes(1)
    expect(handler.mock.calls[0][0]).toMatchObject({key: 'Escape'})
  })

  test('uses the latest handler without resubscribing', async () => {
    const addListener = vi.spyOn(window, 'addEventListener')
    const first = vi.fn()
    const second = vi.fn()
    const {rerender} = renderHook(({handler}) => useGlobalKeyDown(handler), {
      initialProps: {handler: first},
    })
    const keydownSubscriptions = () =>
      addListener.mock.calls.filter(([type]) => type === 'keydown').length
    const subscriptions = keydownSubscriptions()

    rerender({handler: second})
    await userEvent.keyboard('a')

    expect(keydownSubscriptions()).toBe(subscriptions)
    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledTimes(1)
    addListener.mockRestore()
  })

  test('stops listening when unmounted', async () => {
    const handler = vi.fn()
    const {unmount} = renderHook(() => useGlobalKeyDown(handler))
    unmount()

    await userEvent.keyboard('a')

    expect(handler).not.toHaveBeenCalled()
  })

  test('passes the options to addEventListener', () => {
    const addListener = vi.spyOn(window, 'addEventListener')
    const options = {capture: true}
    renderHook(() => useGlobalKeyDown(vi.fn(), options))

    expect(addListener).toHaveBeenCalledWith('keydown', expect.any(Function), options)
    addListener.mockRestore()
  })
})

describe('useClickOutsideEvent', () => {
  function Harness(props: {
    listener: ((event: MouseEvent) => void) | false | undefined
    boundary?: () => HTMLElement | null
  }) {
    const [inside, setInside] = useState<HTMLElement | null>(null)
    const [other, setOther] = useState<HTMLElement | null>(null)
    useClickOutsideEvent(props.listener, () => [inside, [other, null]], props.boundary)
    return (
      <div>
        <div data-testid="inside" ref={setInside}>
          <button type="button" data-testid="inside-child" />
        </div>
        <div data-testid="other-inside" ref={setOther} />
        <div data-testid="outside" />
      </div>
    )
  }

  test('calls the listener for a mousedown outside the elements', async () => {
    const listener = vi.fn()
    render(<Harness listener={listener} />)

    await mouseDown(screen.getByTestId('outside'))

    expect(listener).toHaveBeenCalledTimes(1)
  })

  test('ignores a mousedown on an element, a descendant, or a nested array entry', async () => {
    const listener = vi.fn()
    render(<Harness listener={listener} />)

    await mouseDown(screen.getByTestId('inside'))
    await mouseDown(screen.getByTestId('inside-child'))
    await mouseDown(screen.getByTestId('other-inside'))

    expect(listener).not.toHaveBeenCalled()
  })

  test('ignores a mousedown outside the boundary', async () => {
    const listener = vi.fn()
    render(<Harness listener={listener} boundary={() => screen.getByTestId('inside')} />)

    await mouseDown(screen.getByTestId('outside'))

    expect(listener).not.toHaveBeenCalled()
  })

  test('does not listen while the listener is false or undefined', () => {
    const addListener = vi.spyOn(document, 'addEventListener')
    const {rerender} = render(<Harness listener={false} />)
    rerender(<Harness listener={undefined} />)

    expect(addListener.mock.calls.filter(([type]) => type === 'mousedown')).toHaveLength(0)
    addListener.mockRestore()
  })

  test('starts and stops listening as the listener comes and goes', async () => {
    const listener = vi.fn()
    const {rerender} = render(<Harness listener={false} />)

    await mouseDown(screen.getByTestId('outside'))
    expect(listener).not.toHaveBeenCalled()

    rerender(<Harness listener={listener} />)
    await mouseDown(screen.getByTestId('outside'))
    expect(listener).toHaveBeenCalledTimes(1)

    rerender(<Harness listener={false} />)
    await mouseDown(screen.getByTestId('outside'))
    expect(listener).toHaveBeenCalledTimes(1)
  })

  test('calls the latest listener without resubscribing', async () => {
    const first = vi.fn()
    const second = vi.fn()
    const {rerender} = render(<Harness listener={first} />)
    rerender(<Harness listener={second} />)

    await mouseDown(screen.getByTestId('outside'))

    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledTimes(1)
  })

  test('without elements every mousedown counts as outside', async () => {
    const listener = vi.fn()
    renderHook(() => useClickOutsideEvent(listener))

    await mouseDown(document.body)

    expect(listener).toHaveBeenCalledTimes(1)
  })
})
