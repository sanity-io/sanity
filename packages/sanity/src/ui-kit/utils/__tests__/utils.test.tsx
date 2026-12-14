import resolved from '@repo/eval-sanity-theme/resolved.json'
import {act, fireEvent, render, screen} from '@testing-library/react'
import {afterEach, beforeEach, describe, expect, test, vi} from 'vitest'

import {
  ElementQuery,
  ErrorBoundary,
  focusFirstDescendant,
  focusLastDescendant,
  isHTMLElement,
  _raf2,
  rem,
  VirtualList,
} from '..'
import {MEDIA, SPACE} from '../scales'

describe('scales', () => {
  test('mirror the media and space scales of the theme', () => {
    const light = resolved.light as Record<string, string>

    expect(MEDIA.map((value) => `${value}px`)).toEqual(
      MEDIA.map((_, index) => light[`media.${index}`]),
    )
    expect(SPACE.map((value) => `${value}px`)).toEqual(
      SPACE.map((_, index) => light[`space.${index}`]),
    )
  })
})

describe('rem', () => {
  test('converts px to rem, and 0 stays a plain 0', () => {
    expect(rem(0)).toBe(0)
    expect(rem(16)).toBe('1rem')
    expect(rem(12)).toBe('0.75rem')
  })
})

describe('isHTMLElement', () => {
  test('is true for elements only', () => {
    expect(isHTMLElement(document.createElement('div'))).toBe(true)
    expect(isHTMLElement(document.createTextNode('text'))).toBe(false)
    expect(isHTMLElement(null)).toBe(false)
    expect(isHTMLElement({nodeType: 1})).toBe(false)
  })
})

describe('focusFirstDescendant and focusLastDescendant', () => {
  function Tree() {
    return (
      <div data-testid="root">
        <span>
          <input data-testid="hidden" type="hidden" />
          <button data-testid="disabled" disabled type="button" />
          <a data-testid="anchor-without-href">x</a>
        </span>
        <div>
          <input data-testid="first" />
          <div>
            <button data-testid="nested" type="button" />
          </div>
        </div>
        <textarea data-testid="last" />
        <div data-testid="tabindex" tabIndex={0} />
      </div>
    )
  }

  test('focus the first and the last focusable descendant, in document order', () => {
    render(<Tree />)
    const root = screen.getByTestId('root')

    expect(focusFirstDescendant(root)).toBe(true)
    expect(screen.getByTestId('first')).toHaveFocus()

    expect(focusLastDescendant(root)).toBe(true)
    expect(screen.getByTestId('tabindex')).toHaveFocus()
  })

  test('return false, and move no focus, when nothing in the subtree can take it', () => {
    render(
      <div data-testid="root">
        <input type="hidden" />
        <button disabled type="button" />
        <div>text</div>
      </div>,
    )
    const root = screen.getByTestId('root')

    expect(focusFirstDescendant(root)).toBe(false)
    expect(focusLastDescendant(root)).toBe(false)
    expect(document.body).toHaveFocus()
  })
})

describe('_raf2', () => {
  beforeEach(() => {
    vi.useFakeTimers({toFake: ['requestAnimationFrame', 'cancelAnimationFrame']})
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  test('runs the callback two frames from now', () => {
    const fn = vi.fn()
    _raf2(fn)

    vi.advanceTimersToNextFrame()
    expect(fn).not.toHaveBeenCalled()
    vi.advanceTimersToNextFrame()
    expect(fn).toHaveBeenCalledTimes(1)
  })

  test('can be cancelled before and between the frames', () => {
    const early = vi.fn()
    const late = vi.fn()
    _raf2(early)()
    const dispose = _raf2(late)
    vi.advanceTimersToNextFrame()
    dispose()
    vi.advanceTimersToNextFrame()
    vi.advanceTimersToNextFrame()

    expect(early).not.toHaveBeenCalled()
    expect(late).not.toHaveBeenCalled()
  })
})

describe('ErrorBoundary', () => {
  function Throws(): never {
    throw new Error('Cannot read properties of undefined')
  }

  test('renders its children while nothing throws', () => {
    render(
      <ErrorBoundary onCatch={vi.fn()}>
        <p>fine</p>
      </ErrorBoundary>,
    )

    expect(screen.getByText('fine')).toBeInTheDocument()
  })

  test('reports a render error to onCatch and renders its message instead of the children', () => {
    const onCatch = vi.fn()
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})

    render(
      <ErrorBoundary onCatch={onCatch}>
        <Throws />
      </ErrorBoundary>,
    )

    const fallback = document.querySelector('[data-ui="ErrorBoundary"]')
    expect(fallback).toHaveTextContent('Cannot read properties of undefined')
    expect(fallback?.tagName).toBe('PRE')
    expect(onCatch).toHaveBeenCalledTimes(1)
    expect(onCatch.mock.calls[0][0].error).toBeInstanceOf(Error)
    expect(onCatch.mock.calls[0][0].info.componentStack).toEqual(expect.any(String))
    consoleError.mockRestore()
  })
})

describe('ElementQuery', () => {
  type Callback = (entries: unknown[]) => void
  let callbacks: Callback[]

  beforeEach(() => {
    callbacks = []
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: Callback) {
          callbacks.push(callback)
        }
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    )
  })
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  const resize = (width: number) =>
    act(() => callbacks.at(-1)?.([{borderBoxSize: [{inlineSize: width}]}]))

  test('lists the breakpoints the element has reached and is below, in data attributes', () => {
    render(<ElementQuery data-testid="query" />)
    const element = screen.getByTestId('query')

    resize(100)
    expect(element).toHaveAttribute('data-eq-max', '0 1 2 3 4 5')
    expect(element).not.toHaveAttribute('data-eq-min')

    resize(700)
    expect(element).toHaveAttribute('data-eq-min', '0 1')
    expect(element).toHaveAttribute('data-eq-max', '2 3 4 5')

    resize(3000)
    expect(element).toHaveAttribute('data-eq-min', '0 1 2 3 4 5')
    expect(element).not.toHaveAttribute('data-eq-max')
  })

  test('takes its own breakpoints, a className and a ref', () => {
    const refs: (HTMLDivElement | null)[] = []
    render(
      <ElementQuery
        className="custom"
        data-testid="query"
        media={[100, 200]}
        ref={(node) => {
          refs.push(node)
        }}
      />,
    )
    const element = screen.getByTestId('query')

    resize(150)

    expect(element).toHaveAttribute('data-eq-min', '0')
    expect(element).toHaveAttribute('data-eq-max', '1')
    expect(element).toHaveClass('custom')
    expect(element).toHaveAttribute('data-ui', 'ElementQuery')
    expect(refs).toContain(element)
  })
})

describe('VirtualList', () => {
  const ITEM_HEIGHT = 20
  const items = Array.from({length: 100}, (_, index) => ({id: `item-${index}`}))
  let offsetHeight: PropertyDescriptor | undefined

  beforeEach(() => {
    offsetHeight = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetHeight')
    Object.defineProperty(HTMLElement.prototype, 'offsetHeight', {
      configurable: true,
      get: () => ITEM_HEIGHT,
    })
    vi.stubGlobal('innerHeight', 100)
    vi.stubGlobal('scrollY', 0)
  })
  afterEach(() => {
    if (offsetHeight) Object.defineProperty(HTMLElement.prototype, 'offsetHeight', offsetHeight)
    vi.unstubAllGlobals()
  })

  const renderItem = (item: {id: string}) => <span data-testid="item">{item.id}</span>

  test('renders only the items around the viewport and sizes itself for all of them', async () => {
    const onChange = vi.fn()
    render(
      <VirtualList
        data-testid="list"
        getItemKey={(item) => item.id}
        items={items}
        onChange={onChange}
        renderItem={renderItem}
      />,
    )

    const rendered = await screen.findAllByTestId('item')
    expect(rendered.length).toBeGreaterThan(1)
    expect(rendered.length).toBeLessThan(items.length)
    expect(rendered[0]).toHaveTextContent('item-0')
    expect(screen.getByTestId('list').firstElementChild).toHaveStyle({
      height: `${items.length * ITEM_HEIGHT}px`,
    })
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({fromIndex: 0, itemHeight: ITEM_HEIGHT, gap: 0}),
    )
  })

  test('moves the rendered window with the scroll position', async () => {
    render(<VirtualList items={items} renderItem={renderItem} />)
    await screen.findAllByTestId('item')

    vi.stubGlobal('scrollY', 1000)
    fireEvent.scroll(window)

    const texts = screen.getAllByTestId('item').map((node) => node.textContent)
    expect(texts).not.toContain('item-0')
    expect(texts).toContain('item-50')
  })

  test('renders nothing without items or without renderItem, and a ref gives the root', () => {
    const refs: (HTMLDivElement | null)[] = []
    const {rerender} = render(
      <VirtualList
        items={[]}
        ref={(node) => {
          refs.push(node)
        }}
        renderItem={renderItem}
      />,
    )
    expect(screen.queryAllByTestId('item')).toHaveLength(0)
    expect(refs.at(-1)).toHaveAttribute('data-ui', 'VirtualList')

    rerender(<VirtualList items={items} />)
    expect(screen.queryAllByTestId('item')).toHaveLength(0)
  })
})
