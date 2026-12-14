import {render, screen} from '@testing-library/react'
import {useEffect, useState} from 'react'
import {describe, expect, test} from 'vitest'

import {
  BoundaryElementProvider,
  Portal,
  PortalProvider,
  useBoundaryElement,
  usePortal,
  type PortalContextValue,
} from '..'

function PortalProbe(props: {onValue: (value: PortalContextValue) => void}) {
  props.onValue(usePortal())
  return null
}

describe('Portal', () => {
  test('renders into the element of the PortalProvider', () => {
    function Host() {
      const [element, setElement] = useState<HTMLElement | null>(null)
      return (
        <>
          <div data-testid="target" ref={setElement} />
          <PortalProvider element={element}>
            <Portal>
              <span data-testid="content" />
            </Portal>
          </PortalProvider>
        </>
      )
    }
    render(<Host />)
    expect(screen.getByTestId('target').contains(screen.getByTestId('content'))).toBe(true)
  })

  test('falls back to document.body without an element', () => {
    render(
      <PortalProvider>
        <Portal>
          <span data-testid="content" />
        </Portal>
      </PortalProvider>,
    )
    expect(document.body.contains(screen.getByTestId('content'))).toBe(true)
  })

  test('renders into the named element for __unstable_name, and the default one as a fallback', () => {
    const named = document.createElement('div')
    const fallback = document.createElement('div')
    document.body.append(named, fallback)

    render(
      <PortalProvider __unstable_elements={{named, default: fallback}} element={null}>
        <Portal __unstable_name="named">
          <span data-testid="in-named" />
        </Portal>
        <Portal __unstable_name="missing">
          <span data-testid="in-default" />
        </Portal>
      </PortalProvider>,
    )

    expect(named.contains(screen.getByTestId('in-named'))).toBe(true)
    expect(fallback.contains(screen.getByTestId('in-default'))).toBe(true)
    named.remove()
    fallback.remove()
  })

  test('works without a provider, in a shared element on document.body', () => {
    let value: PortalContextValue | undefined
    render(
      <>
        <PortalProbe onValue={(next) => (value = next)} />
        <Portal>
          <span data-testid="content" />
        </Portal>
      </>,
    )
    expect(value?.version).toBe(0)
    expect(value?.element?.hasAttribute('data-portal')).toBe(true)
    expect(value?.element?.contains(screen.getByTestId('content'))).toBe(true)
  })

  test('provides its boundary element', () => {
    let value: PortalContextValue | undefined
    const boundary = document.createElement('div')
    render(
      <PortalProvider boundaryElement={boundary} element={document.body}>
        <PortalProbe onValue={(next) => (value = next)} />
      </PortalProvider>,
    )
    expect(value?.boundaryElement).toBe(boundary)
  })
})

describe('BoundaryElementProvider', () => {
  test('provides its element, and no element without a provider', () => {
    const seen: (HTMLElement | null)[] = []
    function Probe() {
      const {element, version} = useBoundaryElement()
      useEffect(() => {
        seen.push(element)
        expect(version).toBe(0)
      })
      return null
    }
    const boundary = document.createElement('div')
    const {rerender} = render(<Probe />)
    rerender(
      <BoundaryElementProvider element={boundary}>
        <Probe />
      </BoundaryElementProvider>,
    )
    expect(seen).toContain(null)
    expect(seen).toContain(boundary)
  })
})
