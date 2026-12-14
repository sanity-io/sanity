import {PortalProvider as LegacyPortalProvider, usePortal as useLegacyPortal} from '@sanity/ui'
import {render} from '@testing-library/react'
import {type ReactNode, useLayoutEffect} from 'react'
import {describe, expect, test} from 'vitest'

import {PortalProvider, usePortal} from '../../../../ui-kit'
import {BridgedPortalProvider} from '../../transitional/BridgedPortalProvider'
import {PortalBoundaryProvider} from '../PortalBoundaryProvider'
import {usePortalBoundary} from '../usePortalBoundary'

interface Probed {
  boundary: HTMLElement | null
  kitElement: HTMLElement | null
  kitNamed: HTMLElement | null | undefined
  legacyElement: HTMLElement | null
  legacyNamed: HTMLElement | null | undefined
}

function Probe(props: {onProbe: (probed: Probed) => void}) {
  const {onProbe} = props
  const boundary = usePortalBoundary()
  const kit = usePortal()
  const legacy = useLegacyPortal()
  useLayoutEffect(() => {
    onProbe({
      boundary,
      kitElement: kit.element,
      kitNamed: kit.elements?.editor,
      legacyElement: legacy.element,
      legacyNamed: legacy.elements?.editor,
    })
  })
  return null
}

/** Mounts `tree` and reports what a `Probe` in it read */
function probe(tree: (probe: ReactNode) => ReactNode): Probed {
  let probed: Probed | undefined
  render(<>{tree(<Probe onProbe={(value) => (probed = value)} />)}</>)
  if (!probed) throw new Error('the probe did not render')
  return probed
}

function makeElements() {
  return {
    boundary: document.createElement('div'),
    surface: document.createElement('div'),
    other: document.createElement('div'),
  }
}

describe('usePortalBoundary', () => {
  test('resolves the boundary a surface declares for the kit portal it provides', () => {
    const {boundary, surface} = makeElements()

    const probed = probe((child) => (
      <PortalBoundaryProvider element={boundary} portalElement={surface}>
        <PortalProvider element={surface}>{child}</PortalProvider>
      </PortalBoundaryProvider>
    ))

    expect(probed.boundary).toBe(boundary)
  })

  test('resolves the boundary of a v4 portal under the kit portal of the studio', () => {
    // The Portable Text editor still provides the `@sanity/ui` portal, and declares its boundary
    // against that target, while everything that reads it renders through the kit
    const {boundary, surface, other} = makeElements()

    const probed = probe((child) => (
      <PortalProvider element={other}>
        <LegacyPortalProvider element={surface}>
          <PortalBoundaryProvider element={boundary} portalElement={surface}>
            {child}
          </PortalBoundaryProvider>
        </LegacyPortalProvider>
      </PortalProvider>
    ))

    expect(probed.kitElement).toBe(other)
    expect(probed.legacyElement).toBe(surface)
    expect(probed.boundary).toBe(boundary)
  })

  test('resolves nothing once a portal of another surface takes the content', () => {
    const {boundary, surface, other} = makeElements()

    const probed = probe((child) => (
      <PortalBoundaryProvider element={boundary} portalElement={surface}>
        <BridgedPortalProvider element={other}>{child}</BridgedPortalProvider>
      </PortalBoundaryProvider>
    ))

    expect(probed.boundary).toBeNull()
  })

  test('resolves nothing without a declared surface, or before its portal has mounted', () => {
    const {boundary} = makeElements()

    expect(probe((child) => child).boundary).toBeNull()
    expect(
      probe((child) => (
        <PortalBoundaryProvider element={boundary} portalElement={null}>
          {child}
        </PortalBoundaryProvider>
      )).boundary,
    ).toBeNull()
  })
})

describe('BridgedPortalProvider', () => {
  test('gives the kit and the v4 trees below it the same portal and named targets', () => {
    const {surface, other} = makeElements()

    const probed = probe((child) => (
      <BridgedPortalProvider element={surface} elements={{editor: other}}>
        {child}
      </BridgedPortalProvider>
    ))

    expect(probed.kitElement).toBe(surface)
    expect(probed.legacyElement).toBe(surface)
    expect(probed.kitNamed).toBe(other)
    expect(probed.legacyNamed).toBe(other)
  })
})
