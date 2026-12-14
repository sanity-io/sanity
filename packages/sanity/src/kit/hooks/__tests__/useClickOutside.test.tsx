import {render, renderHook, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {useState} from 'react'
import {describe, expect, test, vi} from 'vitest'

import {
  BoundaryElementProvider,
  useBoundaryElement,
  useClickOutsideEvent,
  useGlobalKeyDown,
} from '../..'

function Harness(props: {listener: ((event: MouseEvent) => void) | false; boundary?: boolean}) {
  const {listener, boundary} = props
  const [root, setRoot] = useState<HTMLElement | null>(null)
  const [inside, setInside] = useState<HTMLElement | null>(null)
  const [other, setOther] = useState<HTMLElement | null>(null)
  useClickOutsideEvent(listener, () => [inside, [other]], boundary ? () => root : undefined)
  return (
    <div data-testid="boundary" ref={setRoot}>
      <div data-testid="inside" ref={setInside}>
        <button data-testid="child">child</button>
      </div>
      <div data-testid="other" ref={setOther} />
      <div data-testid="outside" />
    </div>
  )
}

describe('useClickOutsideEvent', () => {
  test('calls the listener for a mouse press outside every element, and not inside any', async () => {
    const listener = vi.fn()
    render(<Harness listener={listener} />)
    await userEvent.click(screen.getByTestId('child'))
    await userEvent.click(screen.getByTestId('inside'))
    await userEvent.click(screen.getByTestId('other'))
    expect(listener).not.toHaveBeenCalled()
    await userEvent.click(screen.getByTestId('outside'))
    expect(listener).toHaveBeenCalledTimes(1)
    await userEvent.click(document.body)
    expect(listener).toHaveBeenCalledTimes(2)
  })

  test('is off for `false`, and on again with a listener', async () => {
    const listener = vi.fn()
    const {rerender} = render(<Harness listener={false} />)
    await userEvent.click(screen.getByTestId('outside'))
    expect(listener).not.toHaveBeenCalled()
    rerender(<Harness listener={listener} />)
    await userEvent.click(screen.getByTestId('outside'))
    expect(listener).toHaveBeenCalledTimes(1)
  })

  test('only counts presses inside the boundary element, when there is one', async () => {
    const listener = vi.fn()
    render(<Harness listener={listener} boundary />)
    await userEvent.click(document.body)
    expect(listener).not.toHaveBeenCalled()
    await userEvent.click(screen.getByTestId('outside'))
    expect(listener).toHaveBeenCalledTimes(1)
  })

  test('uses the newest listener without listening again, and stops on unmount', async () => {
    const first = vi.fn()
    const second = vi.fn()
    const {rerender, unmount} = render(<Harness listener={first} />)
    rerender(<Harness listener={second} />)
    await userEvent.click(screen.getByTestId('outside'))
    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledTimes(1)
    unmount()
    await userEvent.click(document.body)
    expect(second).toHaveBeenCalledTimes(1)
  })
})

describe('useGlobalKeyDown', () => {
  test('calls the handler for every key pressed in the window, with the latest handler', async () => {
    const first = vi.fn()
    const second = vi.fn()
    const {rerender, unmount} = renderHook(({handler}) => useGlobalKeyDown(handler), {
      initialProps: {handler: first},
    })
    await userEvent.keyboard('a')
    expect(first).toHaveBeenCalledTimes(1)
    rerender({handler: second})
    await userEvent.keyboard('{Escape}')
    expect(first).toHaveBeenCalledTimes(1)
    expect(second.mock.calls[0]?.[0]).toMatchObject({key: 'Escape'})
    unmount()
    await userEvent.keyboard('b')
    expect(second).toHaveBeenCalledTimes(1)
  })
})

describe('BoundaryElementProvider', () => {
  test('gives the element to the hook below it, and null without a provider', () => {
    expect(renderHook(() => useBoundaryElement()).result.current).toEqual({
      version: 0,
      element: null,
    })
    const element = document.createElement('section')
    const {result} = renderHook(() => useBoundaryElement(), {
      wrapper: ({children}) => (
        <BoundaryElementProvider element={element}>{children}</BoundaryElementProvider>
      ),
    })
    expect(result.current.element).toBe(element)
  })
})
