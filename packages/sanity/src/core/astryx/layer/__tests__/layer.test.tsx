import {act, render, renderHook, screen} from '@testing-library/react'
import {type ReactNode, useState} from 'react'
import {afterEach, describe, expect, test, vi} from 'vitest'

import {installFakeMatchMedia} from '../../hooks/__tests__/fakeBrowserApis'
import {BoundaryElementProvider} from '../BoundaryElementProvider'
import {Layer} from '../Layer'
import {LayerProvider} from '../LayerProvider'
import {Portal} from '../Portal'
import {PortalProvider} from '../PortalProvider'
import {useBoundaryElement} from '../useBoundaryElement'
import {useLayer} from '../useLayer'
import {usePortal} from '../usePortal'

afterEach(() => {
  vi.unstubAllGlobals()
})

function LayerReader({name}: {name: string}) {
  const {zIndex, isTopLayer, level, size} = useLayer()
  return <output data-testid={name}>{JSON.stringify({zIndex, isTopLayer, level, size})}</output>
}

function readLayer(name: string) {
  return JSON.parse(screen.getByTestId(name).textContent ?? '{}')
}

describe('LayerProvider and useLayer', () => {
  test('throws a helpful error outside a LayerProvider', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => renderHook(() => useLayer())).toThrow(/wrapped in a <LayerProvider>/)
    error.mockRestore()
  })

  test('the root layer sits at its own offset and is the top layer', () => {
    render(
      <LayerProvider>
        <LayerReader name="root" />
      </LayerProvider>,
    )

    expect(readLayer('root')).toEqual({zIndex: 0, isTopLayer: true, level: 1, size: 0})
  })

  test('nested layers add their offsets to their parent', () => {
    render(
      <LayerProvider zOffset={10}>
        <LayerProvider zOffset={5}>
          <LayerProvider zOffset={1}>
            <LayerReader name="inner" />
          </LayerProvider>
        </LayerProvider>
      </LayerProvider>,
    )

    expect(readLayer('inner')).toMatchObject({zIndex: 16, level: 3})
  })

  test('a layer is no longer the top layer while a layer is open inside it', () => {
    function Harness() {
      const [open, setOpen] = useState(false)
      return (
        <LayerProvider>
          <LayerReader name="parent" />
          <button type="button" onClick={() => setOpen((value) => !value)}>
            toggle
          </button>
          {open ? (
            <LayerProvider zOffset={1}>
              <LayerReader name="child" />
            </LayerProvider>
          ) : null}
        </LayerProvider>
      )
    }
    render(<Harness />)
    expect(readLayer('parent')).toMatchObject({isTopLayer: true, size: 0})

    act(() => screen.getByText('toggle').click())
    expect(readLayer('parent')).toMatchObject({isTopLayer: false, size: 1})
    expect(readLayer('child')).toMatchObject({isTopLayer: true, zIndex: 1})

    act(() => screen.getByText('toggle').click())
    expect(readLayer('parent')).toMatchObject({isTopLayer: true, size: 0})
  })

  test('a layer deep down keeps every ancestor from being the top layer', () => {
    function Harness({open}: {open: boolean}) {
      return (
        <LayerProvider>
          <LayerReader name="root" />
          <LayerProvider>
            <LayerReader name="middle" />
            {open ? (
              <LayerProvider>
                <LayerReader name="leaf" />
              </LayerProvider>
            ) : null}
          </LayerProvider>
        </LayerProvider>
      )
    }
    const {rerender} = render(<Harness open={false} />)
    expect(readLayer('root').isTopLayer).toBe(false)
    expect(readLayer('middle').isTopLayer).toBe(true)

    rerender(<Harness open />)
    expect(readLayer('root').isTopLayer).toBe(false)
    expect(readLayer('middle').isTopLayer).toBe(false)
    expect(readLayer('leaf').isTopLayer).toBe(true)
  })

  test('a responsive zOffset follows the breakpoint', () => {
    const media = installFakeMatchMedia({viewportWidth: 300})
    render(
      <LayerProvider zOffset={[1, 20, 300]}>
        <LayerReader name="root" />
      </LayerProvider>,
    )
    expect(readLayer('root').zIndex).toBe(1)

    act(() => media.setViewportWidth(700))
    expect(readLayer('root').zIndex).toBe(300)
  })
})

describe('Layer', () => {
  test('renders a div whose z-index comes from its layer', () => {
    render(
      <LayerProvider zOffset={10}>
        <Layer data-testid="layer" zOffset={3}>
          content
        </Layer>
      </LayerProvider>,
    )

    const element = screen.getByTestId('layer')
    expect(element.tagName).toBe('DIV')
    expect(element).toHaveAttribute('data-ui', 'Layer')
    expect(element.style.zIndex).toBe('13')
    expect(element).toHaveTextContent('content')
  })

  test('adds one to the z-index of the parent by default', () => {
    render(
      <LayerProvider>
        <Layer data-testid="layer" />
      </LayerProvider>,
    )

    expect(screen.getByTestId('layer').style.zIndex).toBe('1')
  })

  test('renders the element in `as` and forwards the ref', () => {
    const captured: {element: HTMLElement | null} = {element: null}
    render(
      <LayerProvider>
        <Layer
          as="section"
          ref={(node: HTMLDivElement | null) => {
            captured.element = node
          }}
        />
      </LayerProvider>,
    )

    expect(captured.element?.tagName).toBe('SECTION')
  })

  test('is the top layer for its children until another layer opens in it', () => {
    function Harness({nested}: {nested: boolean}) {
      return (
        <LayerProvider>
          <Layer>
            <LayerReader name="in-layer" />
            {nested ? <Layer /> : null}
          </Layer>
        </LayerProvider>
      )
    }
    const {rerender} = render(<Harness nested={false} />)
    expect(readLayer('in-layer')).toMatchObject({isTopLayer: true, level: 2})

    rerender(<Harness nested />)
    expect(readLayer('in-layer').isTopLayer).toBe(false)
  })

  test('calls onActivate with the last focused element when it becomes the top layer again', () => {
    const onActivate = vi.fn()
    function Harness({nested}: {nested: boolean}) {
      return (
        <LayerProvider>
          <Layer onActivate={onActivate}>
            <button type="button">inside</button>
            {nested ? <Layer /> : null}
          </Layer>
        </LayerProvider>
      )
    }
    const {rerender} = render(<Harness nested={false} />)
    const button = screen.getByText('inside')
    act(() => button.focus())

    rerender(<Harness nested />)
    expect(onActivate).not.toHaveBeenCalled()

    rerender(<Harness nested={false} />)
    expect(onActivate).toHaveBeenCalledTimes(1)
    expect(onActivate).toHaveBeenCalledWith({activeElement: button})
  })
})

describe('PortalProvider, usePortal and Portal', () => {
  test('portals render into the element of the provider', () => {
    const target = document.createElement('div')
    document.body.appendChild(target)

    render(
      <PortalProvider element={target}>
        <Portal>
          <span data-testid="portaled">hello</span>
        </Portal>
      </PortalProvider>,
    )

    expect(target).toContainElement(screen.getByTestId('portaled'))
    target.remove()
  })

  test('a provider without an element uses document.body', () => {
    const {result} = renderHook(() => usePortal(), {
      wrapper: ({children}: {children: ReactNode}) => <PortalProvider>{children}</PortalProvider>,
    })

    expect(result.current.element).toBe(document.body)
  })

  test('without a provider portals render into a data-portal element on the body', () => {
    render(
      <Portal>
        <span data-testid="portaled" />
      </Portal>,
    )

    const parent = screen.getByTestId('portaled').parentElement
    expect(parent).toHaveAttribute('data-portal')
    expect(parent?.parentElement).toBe(document.body)
  })

  test('exposes the named elements and renders a named portal into its element', () => {
    const left = document.createElement('div')
    const right = document.createElement('div')
    document.body.append(left, right)

    const {result} = renderHook(() => usePortal().elements, {
      wrapper: ({children}: {children: ReactNode}) => (
        <PortalProvider element={left} __unstable_elements={{left, right}}>
          {children}
          <Portal __unstable_name="right">
            <span data-testid="named" />
          </Portal>
          <Portal>
            <span data-testid="unnamed" />
          </Portal>
        </PortalProvider>
      ),
    })

    expect(result.current).toEqual({left, right})
    expect(right).toContainElement(screen.getByTestId('named'))
    expect(left).toContainElement(screen.getByTestId('unnamed'))
    left.remove()
    right.remove()
  })

  test('a named portal with no such element falls back to the default one', () => {
    const fallback = document.createElement('div')
    document.body.appendChild(fallback)

    render(
      <PortalProvider element={null} __unstable_elements={{default: fallback}}>
        <Portal __unstable_name="missing">
          <span data-testid="portaled" />
        </Portal>
      </PortalProvider>,
    )

    expect(fallback).toContainElement(screen.getByTestId('portaled'))
    fallback.remove()
  })
})

describe('BoundaryElementProvider and useBoundaryElement', () => {
  test('is null outside a provider', () => {
    const {result} = renderHook(() => useBoundaryElement())

    expect(result.current.element).toBeNull()
  })

  test('the nearest provider wins', () => {
    const outer = document.createElement('div')
    const inner = document.createElement('div')
    const {result} = renderHook(() => useBoundaryElement(), {
      wrapper: ({children}: {children: ReactNode}) => (
        <BoundaryElementProvider element={outer}>
          <BoundaryElementProvider element={inner}>{children}</BoundaryElementProvider>
        </BoundaryElementProvider>
      ),
    })

    expect(result.current.element).toBe(inner)
  })

  test('a provider can reset the boundary to the viewport', () => {
    const outer = document.createElement('div')
    const {result} = renderHook(() => useBoundaryElement(), {
      wrapper: ({children}: {children: ReactNode}) => (
        <BoundaryElementProvider element={outer}>
          <BoundaryElementProvider element={null}>{children}</BoundaryElementProvider>
        </BoundaryElementProvider>
      ),
    })

    expect(result.current.element).toBeNull()
  })
})
