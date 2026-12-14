import {act, render, renderHook, screen} from '@testing-library/react'
import {afterAll, beforeAll, describe, expect, test, vi} from 'vitest'

import {ElementQuery, useElementRect, useElementSize} from '../..'

type Callback = (entries: ResizeObserverEntry[]) => void

class FakeResizeObserver {
  static instances: FakeResizeObserver[] = []
  readonly observed = new Set<Element>()
  constructor(readonly callback: Callback) {
    FakeResizeObserver.instances.push(this)
  }
  observe(element: Element) {
    this.observed.add(element)
  }
  unobserve(element: Element) {
    this.observed.delete(element)
  }
  disconnect() {
    this.observed.clear()
  }
}

/** Reports a new size for `element` to the observer that watches it. */
function resize(element: Element, width: number, height: number) {
  const observer = FakeResizeObserver.instances.find((candidate) => candidate.observed.has(element))
  if (!observer) throw new Error('Nobody observes this element')
  const borderBox: ResizeObserverSize = {inlineSize: width, blockSize: height}
  const contentBox: ResizeObserverSize = {inlineSize: width - 4, blockSize: height - 4}
  const entry: ResizeObserverEntry = {
    target: element,
    contentRect: new DOMRectReadOnly(2, 3, width - 4, height - 4),
    borderBoxSize: [borderBox],
    contentBoxSize: [contentBox],
    devicePixelContentBoxSize: [contentBox],
  }
  act(() => observer.callback([entry]))
}

beforeAll(() => {
  vi.stubGlobal('ResizeObserver', FakeResizeObserver)
})

afterAll(() => {
  vi.unstubAllGlobals()
})

describe('useElementSize', () => {
  test('is null until the element has been measured, then its border and content size', () => {
    const element = document.createElement('div')
    const {result} = renderHook(() => useElementSize(element))
    expect(result.current).toBeNull()
    resize(element, 300, 100)
    expect(result.current?.border).toMatchObject({width: 300, height: 100})
    expect(result.current?.content).toMatchObject({width: 296, height: 96})
    resize(element, 150, 80)
    expect(result.current?.border.width).toBe(150)
  })

  test('is null without an element, and stops observing when it unmounts', () => {
    expect(renderHook(() => useElementSize(null)).result.current).toBeNull()
    const element = document.createElement('div')
    const {unmount} = renderHook(() => useElementSize(element))
    const observer = FakeResizeObserver.instances.find((candidate) =>
      candidate.observed.has(element),
    )
    expect(observer).toBeDefined()
    unmount()
    expect(observer?.observed.has(element)).toBe(false)
  })

  test('shares one observer between hooks, and a size does not leak to the next element', () => {
    const a = document.createElement('div')
    const b = document.createElement('div')
    const first = renderHook(({element}) => useElementSize(element), {initialProps: {element: a}})
    const second = renderHook(() => useElementRect(a))
    resize(a, 40, 20)
    expect(first.result.current?.border.width).toBe(40)
    expect(second.result.current).toMatchObject({width: 40, height: 20})
    first.rerender({element: b})
    expect(first.result.current).toBeNull()
  })
})

describe('ElementQuery', () => {
  test('lists the widths the element is at least as wide as, and narrower than', () => {
    render(<ElementQuery data-testid="query" />)
    const element = screen.getByTestId('query')
    expect(element).toHaveAttribute('data-ui', 'ElementQuery')
    resize(element, 700, 50)
    expect(element).toHaveAttribute('data-eq-min', '0 1')
    expect(element).toHaveAttribute('data-eq-max', '2 3 4 5')
    resize(element, 200, 50)
    expect(element).toHaveAttribute('data-eq-min', '')
    expect(element).toHaveAttribute('data-eq-max', '0 1 2 3 4 5')
  })

  test('takes its own widths and forwards its ref', () => {
    let node: HTMLDivElement | null = null
    render(
      <ElementQuery
        data-testid="query"
        media={[100, 500]}
        ref={(element) => {
          node = element
        }}
      />,
    )
    const element = screen.getByTestId('query')
    expect(node).toBe(element)
    resize(element, 300, 50)
    expect(element).toHaveAttribute('data-eq-min', '0')
    expect(element).toHaveAttribute('data-eq-max', '1')
  })
})
