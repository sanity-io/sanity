import {act, screen, within} from '@testing-library/react'
import {userEvent} from '@testing-library/user-event'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'

import {setupVirtualListEnv} from '../../../../../test/testUtils/setupVirtualListEnv'
import {strings as errorActionStrings} from '../../../../core/components/errorActions/strings'
import {studioLocaleStrings} from '../../../../core/i18n/bundles/studio/resources'
import {type DocumentPreviewStore} from '../../../../core/preview/documentPreviewStore'
import {createTestPreviewStore} from '../../../components/paneItem/__tests__/createTestPreviewStore'
import {rootBoxMuted} from '../DocumentListPaneContent.css'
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

const mockUseDocumentList = vi.mocked(useDocumentList)

const dune = {_id: 'dune', _type: 'book', title: 'Dune'}
const emmaDraft = {_id: 'drafts.emma', _type: 'book', title: 'Emma'}
const persuasionInRelease = {_id: 'versions.rSpring.persuasion', _type: 'book', title: 'Persuasion'}

const RECONNECTING_TOAST_TITLE = studioLocaleStrings['common.reconnecting.toast.title']

const advance = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms))

function rowLinks() {
  return screen.queryAllByTestId('row-link')
}

describe('document list pane content', () => {
  setupVirtualListEnv()

  beforeEach(() => {
    previewStore.current = createTestPreviewStore([dune, emmaDraft, persuasionInRelease])
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  describe('rows', () => {
    it("shows a row per item with its preview, linking to the document's published id", async () => {
      mockUseDocumentList.mockReturnValue(
        listState({items: listItems([dune, emmaDraft, persuasionInRelease])}),
      )

      await renderDocumentListPane()

      expect(rowLinks().map((link) => link.dataset.childId)).toEqual(['dune', 'emma', 'persuasion'])
      expect(within(rowLinks()[0]).getByText('Dune')).toBeInTheDocument()
      expect(within(rowLinks()[1]).getByText('Emma')).toBeInTheDocument()
    })

    it.for([
      ['renders muted while showing a cached result', true, 1],
      ['renders plainly once the result is fresh', false, 0],
    ] as const)('%s', async ([, fromCache, mutedCount]) => {
      mockUseDocumentList.mockReturnValue(listState({items: listItems([dune]), fromCache}))

      await renderDocumentListPane()

      expect(rowLinks()).toHaveLength(1)
      expect(document.getElementsByClassName(rootBoxMuted)).toHaveLength(mutedCount)
    })
  })

  describe('loading', () => {
    it('shows placeholder rows once the first result has been pending for 300 ms', async () => {
      mockUseDocumentList.mockReturnValue(listState({isLoading: true, connected: undefined}))

      await renderDocumentListPane()
      expect(screen.queryAllByTestId('default-preview')).toHaveLength(0)

      await advance(300)

      expect(screen.queryAllByTestId('default-preview').length).toBeGreaterThan(0)
      expect(rowLinks()).toHaveLength(0)
    })
  })

  describe('empty list', () => {
    it.for([
      [
        'of a single document type',
        '_type == "book"',
        'panes.document-list-pane.no-documents-of-type.text',
      ],
      ['of any filter', 'defined(title)', 'panes.document-list-pane.no-matching-documents.text'],
    ] as const)('says that nothing matched a list %s', async ([, filter, message]) => {
      mockUseDocumentList.mockReturnValue(listState())

      await renderDocumentListPane({filter})

      expect(screen.getByText(message)).toBeInTheDocument()
    })

    it('says that no documents matched the search term', async () => {
      mockUseDocumentList.mockReturnValue(listState())

      await renderDocumentListPane({followRealTime: true})
      const user = userEvent.setup({advanceTimers: vi.advanceTimersByTime})
      await user.type(
        screen.getByLabelText('panes.document-list-pane.search-input.aria-label'),
        'dune',
      )
      await advance(300)

      expect(screen.getByText('panes.document-list-pane.no-documents.text')).toBeInTheDocument()
    })
  })

  describe('errors', () => {
    it('replaces the rows with the error and retries when asked', async () => {
      const onRetry = vi.fn()
      mockUseDocumentList.mockReturnValue(
        listState({
          error: new Error('Request failed'),
          items: listItems([dune]),
          canRetry: true,
          autoRetry: true,
          retryCount: 1,
          onRetry,
        }),
      )

      await renderDocumentListPane({followRealTime: true})
      const user = userEvent.setup({advanceTimers: vi.advanceTimersByTime})

      expect(screen.getByText('panes.document-list-pane.error.title')).toBeInTheDocument()
      expect(rowLinks()).toHaveLength(0)

      await user.click(screen.getByRole('button', {name: errorActionStrings['retry.title']}))
      expect(onRetry).toHaveBeenCalledTimes(1)
    })

    it('offers no retry for an error that cannot be retried', async () => {
      mockUseDocumentList.mockReturnValue(
        listState({error: new Error('Bad request'), canRetry: false}),
      )

      await renderDocumentListPane()

      expect(screen.getByText('panes.document-list-pane.error.title')).toBeInTheDocument()
      expect(screen.queryByRole('button', {name: errorActionStrings['retry.title']})).toBeNull()
    })

    it('shows the error rather than an empty list', async () => {
      mockUseDocumentList.mockReturnValue(
        listState({error: new Error('Request failed'), canRetry: true}),
      )

      await renderDocumentListPane()

      expect(screen.getByText('panes.document-list-pane.error.title')).toBeInTheDocument()
      expect(screen.queryByText('panes.document-list-pane.no-documents-of-type.text')).toBeNull()
    })
  })

  describe('connection', () => {
    it('keeps the rows and says it is reconnecting once the connection has been gone for two seconds', async () => {
      mockUseDocumentList.mockReturnValue(listState({items: listItems([dune]), connected: false}))

      await renderDocumentListPane()
      expect(rowLinks()).toHaveLength(1)

      await advance(1_000)
      expect(screen.queryByText(RECONNECTING_TOAST_TITLE)).toBeNull()

      await advance(2_000)

      expect(screen.getByText(RECONNECTING_TOAST_TITLE)).toBeInTheDocument()
      expect(rowLinks()).toHaveLength(1)
    })
  })
})
