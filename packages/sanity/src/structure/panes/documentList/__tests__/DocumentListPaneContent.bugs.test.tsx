import {screen} from '@testing-library/react'
import {afterEach, describe, expect, it, vi} from 'vitest'

import {useDocumentList} from '../useDocumentList'
import {listState, renderDocumentListPane} from './renderDocumentListPane'

vi.mock('../useDocumentList', () => ({useDocumentList: vi.fn()}))
vi.mock('../../../../core/releases/store/useActiveReleases', async (importOriginal) => ({
  ...(await importOriginal()),
  useActiveReleases: vi.fn(() => ({loading: false, data: []})),
}))

const mockUseDocumentList = vi.mocked(useDocumentList)

describe('document list pane content, known bugs', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it.fails('says that nothing matched when the list is empty and its listener is unavailable', async () => {
    mockUseDocumentList.mockReturnValue(listState({connected: false}))

    await renderDocumentListPane()

    expect(
      screen.getByText('panes.document-list-pane.no-documents-of-type.text'),
    ).toBeInTheDocument()
  })
})
