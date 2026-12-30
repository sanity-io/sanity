import {act, screen, within} from '@testing-library/react'
import {userEvent} from '@testing-library/user-event'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'

import {createTestPreviewStore} from '../../../../../test/testUtils/createTestPreviewStore'
import {setupVirtualListEnv} from '../../../../../test/testUtils/setupVirtualListEnv'
import {strings as errorActionStrings} from '../../../../core/components/errorActions/strings'
import {type DocumentPreviewStore} from '../../../../core/preview/documentPreviewStore'
import {rootBoxMuted} from '../DocumentListPaneContent.css'
import {listItems, renderDocumentListPaneContent} from './renderDocumentListPane'

const previewStore = vi.hoisted(() => ({current: undefined as DocumentPreviewStore | undefined}))

vi.mock('../../../../core/store/datastores', async (importOriginal) => ({
  ...(await importOriginal()),
  useDocumentPreviewStore: () => previewStore.current,
}))
vi.mock('../../../../core/releases/hooks/useDocumentVersions', () => ({
  useDocumentVersions: () => ({versions: [], loading: false}),
}))
vi.mock('../../../../core/store/presence/useDocumentPresence', () => ({
  useDocumentPresence: () => [],
}))

const dune = {_id: 'dune', _type: 'book', title: 'Dune', year: 1965}
const emmaDraft = {_id: 'drafts.emma', _type: 'book', title: 'Emma', year: 1815}
const persuasionInRelease = {
  _id: 'versions.rSpring.persuasion',
  _type: 'book',
  title: 'Persuasion',
  year: 1817,
}

const advance = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms))

function rowLinks() {
  return screen.queryAllByTestId('row-link')
}

describe('DocumentListPaneContent', () => {
  setupVirtualListEnv()

  beforeEach(() => {
    previewStore.current = createTestPreviewStore([dune, emmaDraft, persuasionInRelease])
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  describe('rows', () => {
    it("links each row to the document's published id", async () => {
      await renderDocumentListPaneContent({
        items: listItems([dune, emmaDraft, persuasionInRelease]),
      })

      expect(rowLinks().map((link) => link.dataset.childId)).toEqual(['dune', 'emma', 'persuasion'])
    })

    it("shows the preview the schema prepares, given the list's ordering", async () => {
      await renderDocumentListPaneContent({
        items: listItems([dune]),
        sortOrder: {by: [{field: 'year', direction: 'desc'}]},
      })

      const row = rowLinks()[0]
      expect(within(row).getByText('Dune (1965)')).toBeInTheDocument()
      expect(within(row).getByText('sorted by year')).toBeInTheDocument()
    })

    it.for([
      ['renders muted while muted', true, 1],
      ['renders plainly otherwise', false, 0],
    ] as const)('%s', async ([, muted, mutedCount]) => {
      await renderDocumentListPaneContent({items: listItems([dune]), muted})

      expect(rowLinks()).toHaveLength(1)
      expect(document.getElementsByClassName(rootBoxMuted)).toHaveLength(mutedCount)
    })
  })

  describe('loading', () => {
    it('shows placeholder rows once the first result has been pending for 300 ms', async () => {
      await renderDocumentListPaneContent({isLoading: true, isConnected: undefined})
      expect(screen.queryAllByTestId('default-preview')).toHaveLength(0)

      await advance(299)
      expect(screen.queryAllByTestId('default-preview')).toHaveLength(0)

      await advance(1)
      expect(screen.queryAllByTestId('default-preview').length).toBeGreaterThan(0)
      expect(rowLinks()).toHaveLength(0)
    })
  })

  describe('empty list', () => {
    it.for([
      [
        'of a single document type',
        true,
        false,
        'panes.document-list-pane.no-documents-of-type.text',
      ],
      ['of any filter', false, false, 'panes.document-list-pane.no-matching-documents.text'],
      ['searched for a term', true, true, 'panes.document-list-pane.no-documents.text'],
    ] as const)(
      'says that nothing matched a list %s',
      async ([, filterIsSimpleTypeConstraint, hasSearchQuery, message]) => {
        await renderDocumentListPaneContent({filterIsSimpleTypeConstraint, hasSearchQuery})

        expect(screen.getByText(message)).toBeInTheDocument()
      },
    )
  })

  describe('errors', () => {
    it('replaces the rows with the error and retries when asked', async () => {
      const onRetry = vi.fn()
      await renderDocumentListPaneContent(
        {
          error: new Error('Request failed'),
          items: listItems([dune]),
          canRetry: true,
          autoRetry: true,
          retryCount: 1,
          onRetry,
        },
        {followRealTime: true},
      )
      const user = userEvent.setup({advanceTimers: vi.advanceTimersByTime})

      expect(screen.getByText('panes.document-list-pane.error.title')).toBeInTheDocument()
      expect(rowLinks()).toHaveLength(0)

      await user.click(screen.getByRole('button', {name: errorActionStrings['retry.title']}))
      expect(onRetry).toHaveBeenCalledTimes(1)
    })

    it('offers no retry for an error that cannot be retried', async () => {
      await renderDocumentListPaneContent({
        error: new Error('Bad request'),
        canRetry: false,
        onRetry: vi.fn(),
      })

      expect(screen.getByText('panes.document-list-pane.error.title')).toBeInTheDocument()
      expect(screen.queryByRole('button', {name: errorActionStrings['retry.title']})).toBeNull()
    })

    it('shows the error rather than an empty list', async () => {
      await renderDocumentListPaneContent({error: new Error('Request failed'), canRetry: true})

      expect(screen.getByText('panes.document-list-pane.error.title')).toBeInTheDocument()
      expect(screen.queryByText('panes.document-list-pane.no-documents-of-type.text')).toBeNull()
    })
  })
})
