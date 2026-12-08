import {renderHook} from '@testing-library/react'
import {type ReactNode} from 'react'
import {describe, expect, it} from 'vitest'

import {
  DOCUMENT_LIST_SECTION_TYPE,
  type DocumentListArrange,
  DocumentListArrangeProvider,
  type DocumentListItemOverrideArgs,
  DocumentListItemOverrideProvider,
  type DocumentListPaneItem,
  useDocumentListArrange,
  useDocumentListItemOverride,
} from '../DocumentListItemOverride'

const items: DocumentListPaneItem[] = [
  {_id: 'a', _type: 'book', hasPublished: true, hasDraft: false},
  {_id: 'b', _type: 'book', hasPublished: false, hasDraft: true},
]

describe('useDocumentListItemOverride', () => {
  it('returns null without a provider, so every row is unchanged', () => {
    const {result} = renderHook(() => useDocumentListItemOverride())
    expect(result.current).toBeNull()
  })

  it("returns the host's row components", () => {
    const Status = (props: DocumentListItemOverrideArgs) => (props.selected ? 'mark' : null)
    const override = {status: Status, tooltip: null}
    const wrapper = ({children}: {children: ReactNode}) => (
      <DocumentListItemOverrideProvider value={override}>
        {children}
      </DocumentListItemOverrideProvider>
    )
    const {result} = renderHook(() => useDocumentListItemOverride(), {wrapper})
    expect(result.current).toBe(override)
  })
})

describe('useDocumentListArrange', () => {
  it('returns nothing without a provider, so the list is the query order', () => {
    const {result} = renderHook(() => useDocumentListArrange(items))
    expect(result.current).toBeUndefined()
  })

  it('returns the host arrangement with section rows', () => {
    const section = {
      _id: 's',
      _type: DOCUMENT_LIST_SECTION_TYPE,
      hasPublished: false,
      hasDraft: false,
    }
    const arrange: DocumentListArrange = (list) => ({
      items: [section, ...[...list].reverse()],
      renderSection: () => 'Section',
    })
    const wrapper = ({children}: {children: ReactNode}) => (
      <DocumentListArrangeProvider value={arrange}>{children}</DocumentListArrangeProvider>
    )
    const {result} = renderHook(() => useDocumentListArrange(items), {wrapper})
    expect(result.current?.items.map((i) => i._id)).toEqual(['s', 'b', 'a'])
  })
})
