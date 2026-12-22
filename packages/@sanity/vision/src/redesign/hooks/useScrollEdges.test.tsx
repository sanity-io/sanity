import {act, cleanup, fireEvent, render, screen} from '@testing-library/react'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'

import {useScrollEdges} from './useScrollEdges'

class ResizeObserverMock implements ResizeObserver {
  static instances: ResizeObserverMock[] = []
  observed = new Set<Element>()

  constructor(private readonly callback: ResizeObserverCallback) {
    ResizeObserverMock.instances.push(this)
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

  trigger() {
    this.callback([], this)
  }
}

function Strip({mounted = true}: {mounted?: boolean}) {
  const {start, end, setScroller} = useScrollEdges()
  return (
    <div>
      <output data-end={end} data-start={start} data-testid="edges" />
      {mounted ? (
        <div data-testid="strip" ref={setScroller}>
          <button type="button">One</button>
        </div>
      ) : null}
    </div>
  )
}

/** jsdom lays nothing out, so the scroll geometry is set on the element itself */
function setGeometry(
  element: HTMLElement,
  geometry: {left: number; width: number; client: number},
) {
  Object.defineProperty(element, 'scrollLeft', {configurable: true, value: geometry.left})
  Object.defineProperty(element, 'scrollWidth', {configurable: true, value: geometry.width})
  Object.defineProperty(element, 'clientWidth', {configurable: true, value: geometry.client})
}

const edges = () => {
  const {start, end} = screen.getByTestId('edges').dataset
  return {start, end}
}

describe('useScrollEdges', () => {
  beforeEach(() => {
    ResizeObserverMock.instances = []
    vi.stubGlobal('ResizeObserver', ResizeObserverMock)
  })

  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  it('has no edges while the content fits', () => {
    render(<Strip />)
    expect(edges()).toEqual({start: 'false', end: 'false'})
  })

  it('reports content past the end, then past the start as the strip scrolls, then past neither', () => {
    render(<Strip />)
    const strip = screen.getByTestId('strip')

    setGeometry(strip, {left: 0, width: 225, client: 128})
    act(() => ResizeObserverMock.instances[0].trigger())
    expect(edges()).toEqual({start: 'false', end: 'true'})

    setGeometry(strip, {left: 40, width: 225, client: 128})
    fireEvent.scroll(strip)
    expect(edges()).toEqual({start: 'true', end: 'true'})

    setGeometry(strip, {left: 97, width: 225, client: 128})
    fireEvent.scroll(strip)
    expect(edges()).toEqual({start: 'true', end: 'false'})

    setGeometry(strip, {left: 0, width: 128, client: 128})
    act(() => ResizeObserverMock.instances[0].trigger())
    expect(edges()).toEqual({start: 'false', end: 'false'})
  })

  it('ignores a sub-pixel remainder', () => {
    render(<Strip />)
    const strip = screen.getByTestId('strip')

    setGeometry(strip, {left: 0.4, width: 128.6, client: 128})
    fireEvent.scroll(strip)
    expect(edges()).toEqual({start: 'false', end: 'false'})
  })

  it('measures again when a child is added', async () => {
    render(<Strip />)
    const strip = screen.getByTestId('strip')
    setGeometry(strip, {left: 0, width: 300, client: 128})

    await act(async () => {
      strip.append(document.createElement('button'))
      await new Promise((resolve) => setTimeout(resolve, 0))
    })

    expect(edges()).toEqual({start: 'false', end: 'true'})
    expect(ResizeObserverMock.instances[0].observed.size).toBe(3)
  })

  it('clears the edges when the scroller unmounts', () => {
    const {rerender} = render(<Strip />)
    setGeometry(screen.getByTestId('strip'), {left: 0, width: 225, client: 128})
    act(() => ResizeObserverMock.instances[0].trigger())
    expect(edges()).toEqual({start: 'false', end: 'true'})

    rerender(<Strip mounted={false} />)
    expect(edges()).toEqual({start: 'false', end: 'false'})
  })
})
