import {
  BoundaryElementProvider as LegacyBoundaryElementProvider,
  Portal as LegacyPortal,
} from '@sanity/ui'
import {render, renderHook, screen} from '@testing-library/react'
import {type ReactNode} from 'react'
import {describe, expect, test} from 'vitest'

import {BoundaryElementProvider, Dialog, useBoundaryElement} from '..'

// These check the bridge to `@sanity/ui` v4 (`legacyBridge.tsx`, `overlays/legacyPortal.tsx`) and go
// with it.
describe('legacy bridge', () => {
  test('a nested v4 boundary provider that sets null wins over an outer kit provider', () => {
    const outer = document.createElement('div')
    const {result} = renderHook(() => useBoundaryElement(), {
      wrapper: ({children}: {children: ReactNode}) => (
        <BoundaryElementProvider element={outer}>
          <LegacyBoundaryElementProvider element={null}>{children}</LegacyBoundaryElementProvider>
        </BoundaryElementProvider>
      ),
    })
    expect(result.current.element).toBeNull()
  })

  test('a Dialog renders a v4 Portal inside itself, so it stays in the top layer', () => {
    render(
      <Dialog header="Title" id="dialog">
        <LegacyPortal>
          <p>Legacy portal</p>
        </LegacyPortal>
      </Dialog>,
    )
    expect(screen.getByRole('dialog', {hidden: true})).toContainElement(
      screen.getByText('Legacy portal'),
    )
  })
})
