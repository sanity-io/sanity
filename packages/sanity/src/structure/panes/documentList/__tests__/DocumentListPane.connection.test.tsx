import {act, screen} from '@testing-library/react'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'

import {createTestPreviewStore} from '../../../../../test/testUtils/createTestPreviewStore'
import {setupVirtualListEnv} from '../../../../../test/testUtils/setupVirtualListEnv'
import {studioLocaleStrings} from '../../../../core/i18n/bundles/studio/resources'
import {type DocumentPreviewStore} from '../../../../core/preview/documentPreviewStore'
import {useDocumentList} from '../useDocumentList'
import {listItems, listState, renderDocumentListPane} from './renderDocumentListPane'

const previewStore = vi.hoisted(() => ({current: undefined as DocumentPreviewStore | undefined}))

vi.mock('../useDocumentList', () => ({useDocumentList: vi.fn()}))
vi.mock('../../../../core/store/datastores', async (importOriginal) => ({
  ...(await importOriginal()),
  useDocumentPreviewStore: () => previewStore.current,
}))
vi.mock('../../../../core/releases/store/useActiveReleases', async (importOriginal) => ({
  ...(await importOriginal()),
  useActiveReleases: vi.fn(() => ({loading: false, data: []})),
}))
vi.mock('../../../../core/releases/hooks/useDocumentVersions', () => ({
  useDocumentVersions: () => ({versions: [], loading: false}),
}))
vi.mock('../../../../core/store/presence/useDocumentPresence', () => ({
  useDocumentPresence: () => [],
}))

const RECONNECTING_TOAST_TITLE = studioLocaleStrings['common.reconnecting.toast.title']
const dune = {_id: 'dune', _type: 'book', title: 'Dune', year: 1965}

describe('DocumentListPane connection', () => {
  setupVirtualListEnv()

  beforeEach(() => {
    previewStore.current = createTestPreviewStore([dune])
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('keeps the rows and says it is reconnecting once the connection has been gone for two seconds', async () => {
    vi.mocked(useDocumentList).mockReturnValue(
      listState({items: listItems([dune]), connected: false}),
    )

    await renderDocumentListPane()
    expect(screen.getAllByTestId('row-link')).toHaveLength(1)

    await act(() => vi.advanceTimersByTimeAsync(1_000))
    expect(screen.queryByText(RECONNECTING_TOAST_TITLE)).toBeNull()

    await act(() => vi.advanceTimersByTimeAsync(2_000))

    expect(screen.getByText(RECONNECTING_TOAST_TITLE)).toBeInTheDocument()
    expect(screen.getAllByTestId('row-link')).toHaveLength(1)
  })
})
