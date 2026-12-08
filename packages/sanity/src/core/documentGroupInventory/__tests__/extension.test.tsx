import {renderHook} from '@testing-library/react'
import {type ReactNode} from 'react'
import {describe, expect, it, vi} from 'vitest'

import {
  type DocumentGroupInventoryExtensionArgs,
  DocumentGroupInventoryExtensionProvider,
  type ResolveDocumentGroupInventoryExtension,
  useDocumentGroupInventoryExtension,
} from '../extension'

const ARGS: DocumentGroupInventoryExtensionArgs = {
  documentId: 'book-1',
  documentType: 'book',
  mode: 'manage',
}

describe('useDocumentGroupInventoryExtension', () => {
  it('returns nothing without a host, so the inventory ships unchanged', () => {
    const {result} = renderHook(() => useDocumentGroupInventoryExtension(ARGS))
    expect(result.current).toBeUndefined()
  })

  it("asks the host's function with the inventory's arguments", () => {
    const resolve = vi.fn<ResolveDocumentGroupInventoryExtension>(({mode}) =>
      mode === 'manage' ? {statusBadges: true} : undefined,
    )
    const wrapper = ({children}: {children: ReactNode}) => (
      <DocumentGroupInventoryExtensionProvider value={resolve}>
        {children}
      </DocumentGroupInventoryExtensionProvider>
    )
    const {result} = renderHook(() => useDocumentGroupInventoryExtension(ARGS), {wrapper})
    expect(resolve).toHaveBeenCalledWith(ARGS)
    expect(result.current).toEqual({statusBadges: true})

    const picker = renderHook(
      () => useDocumentGroupInventoryExtension({...ARGS, mode: 'readOnly'}),
      {wrapper},
    )
    expect(picker.result.current).toBeUndefined()
  })
})
