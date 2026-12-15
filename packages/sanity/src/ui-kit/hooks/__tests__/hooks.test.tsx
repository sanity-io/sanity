import {act, render, renderHook, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {useRef, useState} from 'react'
import {afterEach, beforeEach, describe, expect, test, vi} from 'vitest'

import {
  useClickOutsideEvent,
  useElementSize,
  useGlobalKeyDown,
  useMediaIndex,
  usePrefersDark,
  usePrefersReducedMotion,
} from '..'
import {_resetMediaIndexStore, useMediaIndexWhen} from '../useMediaIndex'
import {installFakeMatchMedia} from './fakeMatchMedia'

describe('useClickOutsideEvent', () => {
  function Harness(props: {
    listener: ((event: MouseEvent) => void) | false | undefined
    withBoundary?: boolean
  }) {
    const [inside, setInside] = useState<HTMLElement | null>(null)
    const [sibling, setSibling] = useState<HTMLElement | null>(null)
    const boundary = useRef<HTMLDivElement>(null)
    useClickOutsideEvent(
      props.listener,
      () => [inside, [sibling, null]],
      props.withBoundary ? () => boundary.current : undefined,
    )
    return (
      <div>
        <div data-testid="boundary" ref={boundary}>
          <div data-testid="inside" ref={setInside}>
            <span data-testid="inside-child" />
          </div>
          <div data-testid="sibling" ref={setSibling} />
          <div data-testid="outside-in-boundary" />
        </div>
        <div data-testid="outside" />
      </div>
    )
  }

  test('calls the listener for a mousedown outside every element', async () => {
    const user = userEvent.setup()
    const listener = vi.fn()
    render(<Harness listener={listener} />)

    await user.click(screen.getByTestId('outside'))

    expect(listener).toHaveBeenCalledTimes(1)
  })

  test('ignores mousedowns on the elements and inside them, including nested arrays', async () => {
    const user = userEvent.setup()
    const listener = vi.fn()
    render(<Harness listener={listener} />)

    await user.click(screen.getByTestId('inside'))
    await user.click(screen.getByTestId('inside-child'))
    await user.click(screen.getByTestId('sibling'))

    expect(listener).not.toHaveBeenCalled()
  })

  test('only reacts inside the boundary element when there is one', async () => {
    const user = userEvent.setup()
    const listener = vi.fn()
    render(<Harness listener={listener} withBoundary />)

    await user.click(screen.getByTestId('outside'))
    expect(listener).not.toHaveBeenCalled()

    await user.click(screen.getByTestId('outside-in-boundary'))
    expect(listener).toHaveBeenCalledTimes(1)
  })

  test('is off for `false` and `undefined`, and on again with a listener', async () => {
    const user = userEvent.setup()
    const listener = vi.fn()
    const {rerender} = render(<Harness listener={false} />)

    await user.click(screen.getByTestId('outside'))
    rerender(<Harness listener={undefined} />)
    await user.click(screen.getByTestId('outside'))
    expect(listener).not.toHaveBeenCalled()

    rerender(<Harness listener={listener} />)
    await user.click(screen.getByTestId('outside'))
    expect(listener).toHaveBeenCalledTimes(1)
  })

  test('always calls the latest listener', async () => {
    const user = userEvent.setup()
    const first = vi.fn()
    const second = vi.fn()
    const {rerender} = render(<Harness listener={first} />)
    rerender(<Harness listener={second} />)

    await user.click(screen.getByTestId('outside'))

    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledTimes(1)
  })

  test('stops listening on unmount', async () => {
    const user = userEvent.setup()
    const listener = vi.fn()
    const {unmount} = render(<Harness listener={listener} />)
    unmount()

    await user.click(document.body)

    expect(listener).not.toHaveBeenCalled()
  })
})

describe('useGlobalKeyDown', () => {
  test('calls the handler for keydown events on the window, and stops on unmount', async () => {
    const user = userEvent.setup()
    const handler = vi.fn()
    const {unmount} = renderHook(() => useGlobalKeyDown(handler))

    await user.keyboard('a')
    expect(handler).toHaveBeenCalledTimes(1)
    expect(handler.mock.calls[0][0]).toMatchObject({key: 'a'})

    unmount()
    await user.keyboard('b')
    expect(handler).toHaveBeenCalledTimes(1)
  })

  test('calls the latest handler without re-adding the listener', async () => {
    const user = userEvent.setup()
    const add = vi.spyOn(window, 'addEventListener')
    const first = vi.fn()
    const second = vi.fn()
    const {rerender} = renderHook(({handler}) => useGlobalKeyDown(handler), {
      initialProps: {handler: first},
    })
    const addedForKeyDown = () => add.mock.calls.filter(([type]) => type === 'keydown').length
    const before = addedForKeyDown()

    rerender({handler: second})
    await user.keyboard('a')

    expect(addedForKeyDown()).toBe(before)
    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledTimes(1)
    add.mockRestore()
  })

  test('passes the options to addEventListener, so `capture` runs before the target', async () => {
    const user = userEvent.setup()
    const order: string[] = []
    const options = {capture: true}
    renderHook(() => useGlobalKeyDown(() => order.push('window'), options))
    const target = document.createElement('input')
    document.body.append(target)
    target.addEventListener('keydown', () => order.push('target'))

    target.focus()
    await user.keyboard('a')

    expect(order).toEqual(['window', 'target'])
    target.remove()
  })
})

describe('useMediaIndex', () => {
  beforeEach(() => {
    _resetMediaIndexStore()
  })

  test.each([
    [200, 0],
    [359, 0],
    [360, 1],
    [599, 1],
    [600, 2],
    [900, 3],
    [1200, 4],
    [1799, 4],
    [1800, 5],
    [2400, 6],
    [4000, 6],
  ])('is the theme breakpoint a %ipx wide viewport is in: %i', (width, expected) => {
    installFakeMatchMedia({width})

    const {result} = renderHook(() => useMediaIndex())

    expect(result.current).toBe(expected)
  })

  test('updates when the viewport crosses a breakpoint', () => {
    const media = installFakeMatchMedia({width: 700})
    const {result} = renderHook(() => useMediaIndex())
    expect(result.current).toBe(2)

    act(() => media.set({width: 1300}))
    expect(result.current).toBe(4)

    act(() => media.set({width: 300}))
    expect(result.current).toBe(0)
  })

  test('listens once per breakpoint query for the whole page, however many components read it', () => {
    const media = installFakeMatchMedia({width: 700})
    const hooks = Array.from({length: 10}, () => renderHook(() => useMediaIndex()))
    const queries = media.listenerCount()

    expect(queries).toBeGreaterThan(0)
    expect(queries).toBeLessThanOrEqual(7)

    act(() => media.set({width: 1300}))
    for (const {result} of hooks) expect(result.current).toBe(4)

    hooks.slice(1).forEach(({unmount}) => unmount())
    expect(media.listenerCount()).toBe(queries)
    act(() => media.set({width: 300}))
    expect(hooks[0].result.current).toBe(0)

    hooks[0].unmount()
    expect(media.listenerCount()).toBe(0)
  })

  test('listens for nothing while the caller does not need the changes', () => {
    const media = installFakeMatchMedia({width: 700})
    const {result, rerender} = renderHook(({subscribed}) => useMediaIndexWhen(subscribed), {
      initialProps: {subscribed: false},
    })

    expect(result.current).toBe(2)
    expect(media.listenerCount()).toBe(0)

    rerender({subscribed: true})
    expect(media.listenerCount()).toBeGreaterThan(0)
    act(() => media.set({width: 1300}))
    expect(result.current).toBe(4)
  })
})

describe('usePrefersDark and usePrefersReducedMotion', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  test('follow the preferences and their changes', () => {
    const media = installFakeMatchMedia({dark: false, reducedMotion: false})
    const {result} = renderHook(() => ({
      dark: usePrefersDark(),
      reduced: usePrefersReducedMotion(),
    }))
    expect(result.current).toEqual({dark: false, reduced: false})

    act(() => media.set({dark: true}))
    expect(result.current).toEqual({dark: true, reduced: false})

    act(() => media.set({reducedMotion: true}))
    expect(result.current).toEqual({dark: true, reduced: true})
  })
})

describe('useElementSize', () => {
  type Callback = (entries: unknown[]) => void
  let observers: {callback: Callback; observed: Element[]; disconnected: boolean}[]

  beforeEach(() => {
    observers = []
    vi.stubGlobal(
      'ResizeObserver',
      class {
        record: (typeof observers)[number]
        constructor(callback: Callback) {
          this.record = {callback, observed: [], disconnected: false}
          observers.push(this.record)
        }
        observe(element: Element) {
          this.record.observed.push(element)
        }
        unobserve() {}
        disconnect() {
          this.record.disconnected = true
        }
      },
    )
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  function entry(width: number, height: number) {
    return {
      contentRect: {width: width - 2, height: height - 2},
      borderBoxSize: [{inlineSize: width, blockSize: height}],
    }
  }

  test('is null without an element, then the content and border size of the element', () => {
    const element = document.createElement('div')
    const {result, rerender} = renderHook(({el}) => useElementSize(el), {
      initialProps: {el: null as HTMLElement | null},
    })
    expect(result.current).toBeNull()
    expect(observers).toHaveLength(0)

    rerender({el: element})
    expect(observers).toHaveLength(1)
    expect(observers[0].observed).toEqual([element])
    expect(result.current).toBeNull()

    act(() => observers[0].callback([entry(100, 50)]))
    expect(result.current).toMatchObject({
      border: {width: 100, height: 50},
      content: {width: 98, height: 48},
    })
  })

  test('shares one observer between hooks on the same element, until the last one unmounts', () => {
    const element = document.createElement('div')
    const first = renderHook(() => useElementSize(element))
    const second = renderHook(() => useElementSize(element))
    expect(observers).toHaveLength(1)

    act(() => observers[0].callback([entry(10, 20)]))
    expect(first.result.current?.border).toEqual({width: 10, height: 20})
    expect(second.result.current?.border).toEqual({width: 10, height: 20})

    first.unmount()
    expect(observers[0].disconnected).toBe(false)
    second.unmount()
    expect(observers[0].disconnected).toBe(true)
  })
})
