import {BoundaryElementProvider as LegacyBoundaryElementProvider} from '@sanity/ui'
import {renderHook} from '@testing-library/react'
import {type ReactNode} from 'react'
import {describe, expect, test} from 'vitest'

import {BoundaryElementProvider, useBoundaryElement} from '../boundary'

describe('useBoundaryElement', () => {
  test('is the viewport (null) outside any provider', () => {
    const {result} = renderHook(() => useBoundaryElement())
    expect(result.current.element).toBeNull()
  })

  test('reads the nearest kit provider', () => {
    const element = document.createElement('div')
    const {result} = renderHook(() => useBoundaryElement(), {
      wrapper: ({children}: {children: ReactNode}) => (
        <BoundaryElementProvider element={element}>{children}</BoundaryElementProvider>
      ),
    })
    expect(result.current.element).toBe(element)
  })

  test('a nested v4 provider that sets null wins over an outer kit provider', () => {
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
})
