import {act, screen} from '@testing-library/react'
import {afterEach, describe, expect, it, vi} from 'vitest'

import {studioLocaleStrings} from '../../../../core/i18n/bundles/studio/resources'
import {useDocumentList} from '../useDocumentList'
import {listState, renderDocumentListPane} from './renderDocumentListPane'

vi.mock('../useDocumentList', () => ({useDocumentList: vi.fn()}))
vi.mock('../../../../core/releases/store/useActiveReleases', async (importOriginal) => ({
  ...(await importOriginal()),
  useActiveReleases: vi.fn(() => ({loading: false, data: []})),
}))

describe('DocumentListPane, known bugs', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it.fails('does not say it is reconnecting while a new query loads', async () => {
    vi.mocked(useDocumentList).mockReturnValue(listState({isLoading: true, connected: undefined}))

    await renderDocumentListPane()
    await act(() => vi.advanceTimersByTimeAsync(3_000))

    expect(screen.queryByText(studioLocaleStrings['common.reconnecting.toast.title'])).toBeNull()
  })
})
