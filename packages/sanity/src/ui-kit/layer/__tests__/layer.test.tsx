import {act, render, screen} from '@testing-library/react'
import {type ReactNode, useState} from 'react'
import {describe, expect, test, vi} from 'vitest'

import {Layer, LayerProvider, useLayer, type LayerContextValue} from '..'
import {mockViewport} from './viewport'

function Probe(props: {id: string; onValue?: (value: LayerContextValue) => void}) {
  const layer = useLayer()
  props.onValue?.(layer)
  return (
    <output
      data-testid={props.id}
      data-level={layer.level}
      data-size={layer.size}
      data-top={String(layer.isTopLayer)}
      data-z={layer.zIndex}
    />
  )
}

function readZ(id: string): number {
  return Number(screen.getByTestId(id).dataset.z)
}

describe('LayerProvider', () => {
  test('adds each layer`s offset to the z-index of the layer it renders in', () => {
    render(
      <LayerProvider zOffset={10}>
        <Probe id="outer" />
        <LayerProvider zOffset={5}>
          <Probe id="inner" />
          <LayerProvider zOffset={1}>
            <Probe id="innermost" />
          </LayerProvider>
        </LayerProvider>
      </LayerProvider>,
    )

    expect(readZ('outer')).toBe(10)
    expect(readZ('inner')).toBe(15)
    expect(readZ('innermost')).toBe(16)
    expect(screen.getByTestId('innermost').dataset.level).toBe('3')
  })

  test('has no offset by default', () => {
    render(
      <LayerProvider>
        <Probe id="root" />
      </LayerProvider>,
    )
    expect(readZ('root')).toBe(0)
  })

  test('picks the zOffset for the media breakpoint the viewport has reached', () => {
    const resize = mockViewport(300)
    render(
      <LayerProvider zOffset={[1, 2, 3]}>
        <Probe id="layer" />
      </LayerProvider>,
    )
    // Below the first breakpoint
    expect(readZ('layer')).toBe(1)

    act(() => resize(360))
    expect(readZ('layer')).toBe(2)

    act(() => resize(900))
    expect(readZ('layer')).toBe(3)

    // Past the last entry the last one keeps applying
    act(() => resize(2400))
    expect(readZ('layer')).toBe(3)
  })

  test('is the top layer until a layer is stacked on it, and again once that layer is gone', () => {
    function Stack() {
      const [open, setOpen] = useState(false)
      return (
        <LayerProvider zOffset={1}>
          <Probe id="parent" />
          <button onClick={() => setOpen((value) => !value)} type="button">
            toggle
          </button>
          {open ? (
            <LayerProvider zOffset={1}>
              <Probe id="child" />
            </LayerProvider>
          ) : null}
        </LayerProvider>
      )
    }
    render(<Stack />)
    expect(screen.getByTestId('parent').dataset.top).toBe('true')

    act(() => screen.getByRole('button').click())
    expect(screen.getByTestId('parent').dataset.top).toBe('false')
    expect(screen.getByTestId('parent').dataset.size).toBe('1')
    expect(screen.getByTestId('child').dataset.top).toBe('true')

    act(() => screen.getByRole('button').click())
    expect(screen.getByTestId('parent').dataset.top).toBe('true')
    expect(screen.getByTestId('parent').dataset.size).toBe('0')
  })

  test('counts a layer for every ancestor, not only its parent', () => {
    function Deep(props: {children?: ReactNode}) {
      return (
        <LayerProvider zOffset={1}>
          <Probe id="root" />
          <LayerProvider zOffset={1}>
            <Probe id="middle" />
            {props.children}
          </LayerProvider>
        </LayerProvider>
      )
    }
    const {rerender} = render(<Deep />)
    expect(screen.getByTestId('root').dataset.size).toBe('1')
    expect(screen.getByTestId('middle').dataset.top).toBe('true')

    rerender(
      <Deep>
        <LayerProvider zOffset={1}>
          <Probe id="leaf" />
        </LayerProvider>
      </Deep>,
    )
    expect(screen.getByTestId('root').dataset.size).toBe('2')
    expect(screen.getByTestId('middle').dataset.size).toBe('1')
    expect(screen.getByTestId('middle').dataset.top).toBe('false')
    expect(screen.getByTestId('leaf').dataset.top).toBe('true')
  })

  test('registerChild counts children without a level too, and unregisters them', () => {
    let layer: LayerContextValue | undefined
    render(
      <LayerProvider zOffset={1}>
        <Probe id="layer" onValue={(value) => (layer = value)} />
      </LayerProvider>,
    )

    let dispose: (() => void) | undefined
    act(() => {
      dispose = layer?.registerChild()
    })
    expect(screen.getByTestId('layer').dataset.size).toBe('1')
    expect(screen.getByTestId('layer').dataset.top).toBe('false')

    act(() => dispose?.())
    expect(screen.getByTestId('layer').dataset.size).toBe('0')
  })
})

describe('useLayer', () => {
  test('throws without a LayerProvider', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<Probe id="orphan" />)).toThrow('useLayer(): missing context value')
    error.mockRestore()
  })
})

describe('Layer', () => {
  test('renders an element with its z-index and merges className and style', () => {
    render(
      <LayerProvider zOffset={100}>
        <Layer className="custom" data-testid="layer" style={{color: 'red'}} zOffset={5}>
          content
        </Layer>
      </LayerProvider>,
    )

    const element = screen.getByTestId('layer')
    expect(element.dataset.ui).toBe('Layer')
    expect(element.classList.contains('custom')).toBe(true)
    expect(element.style.zIndex).toBe('105')
    expect(element.style.color).toBe('red')
  })

  test('stacks 1 above its parent by default and renders the `as` element', () => {
    render(
      <LayerProvider zOffset={10}>
        <Layer as="section" data-testid="layer" />
      </LayerProvider>,
    )
    const element = screen.getByTestId('layer')
    expect(element.tagName).toBe('SECTION')
    expect(element.style.zIndex).toBe('11')
  })

  test('calls onActivate when it becomes the top layer again, with the element that had focus', () => {
    const onActivate = vi.fn()
    function Host() {
      const [open, setOpen] = useState(false)
      return (
        <Layer data-testid="layer" onActivate={onActivate}>
          <input aria-label="field" />
          <button onClick={() => setOpen((value) => !value)} type="button">
            toggle
          </button>
          {open ? <Layer data-testid="child" /> : null}
        </Layer>
      )
    }
    render(<Host />)

    act(() => screen.getByLabelText('field').focus())
    act(() => screen.getByRole('button').click())
    expect(onActivate).not.toHaveBeenCalled()

    act(() => screen.getByRole('button').click())
    expect(onActivate).toHaveBeenCalledTimes(1)
    expect(onActivate).toHaveBeenCalledWith({activeElement: screen.getByLabelText('field')})
  })
  test('an inactive layer has a z-index but does not stop the layer above it from being the top layer', () => {
    function Host(props: {active: boolean}) {
      return (
        <LayerProvider zOffset={10}>
          <Probe id="parent" />
          <LayerProvider active={props.active} zOffset={5}>
            <Probe id="child" />
          </LayerProvider>
        </LayerProvider>
      )
    }
    const {rerender} = render(<Host active={false} />)

    expect(readZ('child')).toBe(15)
    expect(screen.getByTestId('parent').dataset.top).toBe('true')

    rerender(<Host active />)
    expect(screen.getByTestId('parent').dataset.top).toBe('false')

    rerender(<Host active={false} />)
    expect(screen.getByTestId('parent').dataset.top).toBe('true')
  })
})
