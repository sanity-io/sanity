import {type ReleaseDocument} from '@sanity/client'
import {BehaviorSubject, NEVER, type Observable, of, Subject, throwError} from 'rxjs'
import {describe, expect, it, onTestFinished, vi} from 'vitest'

import {createMockSanityClientAsClient} from '../../../../../../test/mocks/mockSanityClient'
import {type DocumentPreviewStore} from '../../../../preview/documentPreviewStore'
import {type DocumentIdSetObserverState} from '../../../../preview/liveDocumentIdSet'
import {type ReleasesReducerState} from '../../../store/reducer'
import {getReleaseEvents} from './getReleaseEvents'

const RELEASE_ID = '_.releases.r123'

const createRelease = (rev: string) =>
  ({_id: RELEASE_ID, _rev: rev, state: 'active'}) as ReleaseDocument

const createReleasesState = (rev: string): ReleasesReducerState => ({
  state: 'loaded',
  releases: new Map([[RELEASE_ID, createRelease(rev)]]),
})

const ADD_DOCUMENT_EVENT = {
  type: 'addDocumentToRelease',
  timestamp: '2024-12-03T01:00:00Z',
  releaseName: 'r123',
  author: 'user-1',
}

const setup = ({
  eventsAPIEnabled,
  documentIdSet$,
}: {
  eventsAPIEnabled: boolean
  documentIdSet$: Observable<DocumentIdSetObserverState>
}) => {
  const requestCallback = vi.fn((_request: {url: string}) => ({
    statusCode: 200,
    data: {events: [ADD_DOCUMENT_EVENT], nextCursor: 'cursor1'},
  }))
  const observeDocumentIdSet = vi.fn(() => documentIdSet$)
  const releasesState$ = new BehaviorSubject(createReleasesState('rev1'))
  const next = vi.fn()
  const error = vi.fn()

  const {events$} = getReleaseEvents({
    client: createMockSanityClientAsClient({requestCallback}),
    releaseId: RELEASE_ID,
    releasesState$,
    documentPreviewStore: {
      observeDocument: () => NEVER,
      observeDocumentIdSet,
    } as Partial<DocumentPreviewStore> as DocumentPreviewStore,
    eventsAPIEnabled,
  })
  const subscription = events$.subscribe({next, error})
  onTestFinished(() => subscription.unsubscribe())

  return {
    requestedLimits: () =>
      requestCallback.mock.calls.map(([{url}]) =>
        new URLSearchParams(url.split('?')[1]).get('limit'),
      ),
    observeDocumentIdSet,
    next,
    error,
    changeReleaseRev: (rev: string) => releasesState$.next(createReleasesState(rev)),
  }
}

const connected = (...documentIds: string[]): DocumentIdSetObserverState => ({
  status: 'connected',
  documentIds,
})

describe('getReleaseEvents()', () => {
  describe('when the events API is disabled', () => {
    it('does not query the release documents, so a failing query cannot break the events', () => {
      const {error, next, observeDocumentIdSet} = setup({
        eventsAPIEnabled: false,
        documentIdSet$: throwError(() => new Error('documents query failed')),
      })

      expect(error).not.toHaveBeenCalled()
      expect(next).toHaveBeenCalled()
      expect(observeDocumentIdSet).not.toHaveBeenCalled()
    })
  })

  describe('when the events API is enabled', () => {
    it('loads the first page of events once', () => {
      const {next, requestedLimits} = setup({
        eventsAPIEnabled: true,
        documentIdSet$: of(connected('versions.r123.a')),
      })

      expect(requestedLimits()).toEqual(['100'])
      expect(next).toHaveBeenLastCalledWith(expect.objectContaining({hasMore: true}))
    })

    it('reloads the events when the number of documents changes', () => {
      const documentIdSet$ = new Subject<DocumentIdSetObserverState>()
      const {requestedLimits} = setup({eventsAPIEnabled: true, documentIdSet$})

      documentIdSet$.next(connected('versions.r123.a'))
      expect(requestedLimits()).toEqual(['100'])

      documentIdSet$.next(connected('versions.r123.a', 'versions.r123.b'))
      expect(requestedLimits()).toEqual(['100', '10'])
    })

    it('keeps the events, and keeps reloading them, when the documents query fails', () => {
      const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
      onTestFinished(() => consoleError.mockRestore())

      const documentsError = new Error('documents query failed')
      const {changeReleaseRev, error, next, requestedLimits} = setup({
        eventsAPIEnabled: true,
        documentIdSet$: throwError(() => documentsError),
      })

      expect(error).not.toHaveBeenCalled()
      expect(consoleError).toHaveBeenCalledWith(documentsError)
      expect(next).toHaveBeenLastCalledWith(
        expect.objectContaining({events: [expect.objectContaining(ADD_DOCUMENT_EVENT)]}),
      )

      changeReleaseRev('rev2')
      expect(requestedLimits()).toEqual(['100', '10'])
    })
  })
})
