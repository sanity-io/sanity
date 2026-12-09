import {type SanityClient} from '@sanity/client'
import {type SanityDocument, type TransactionLogEventWithEffects} from '@sanity/types'
import {BehaviorSubject, filter, firstValueFrom, of} from 'rxjs'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {createMockSanityClientAsClient} from '../../../../test/mocks/mockSanityClient'
import {collectEmissions} from './__fixtures__/collect.fixture'
import {
  createDocumentVersionEvent,
  deleteDocumentGroupEvent,
  deleteDocumentVersionEvent,
  DOCUMENT_ID,
  DRAFT_ID,
  editDocumentVersionEvent,
  minutesAfterBase,
  publishDocumentVersionEvent,
  VERSION_ID,
} from './__fixtures__/events.fixture'
import {createMockClient} from './__fixtures__/mockClient'
import {createTransaction, editTransaction} from './__fixtures__/transactions.fixture'
import {
  buildDocumentForDiffInput,
  createTransactionsCache,
  getDocumentChanges,
  MissingSinceDocumentError,
  removeDuplicatedTransactions,
  resolveSinceDocument,
} from './getDocumentChanges'
import {getDocumentTransactions} from './getDocumentTransactions'
import {HISTORY_CLEARED_EVENT_ID} from './getInitialFetchEvents'
import {type EventsObservableValue, type EventsStoreRevision} from './types'

vi.mock('./getDocumentTransactions', () => ({
  getDocumentTransactions: vi.fn(),
}))

const mockGetDocumentTransactions = vi.mocked(getDocumentTransactions)

const sinceDoc: SanityDocument = {
  _id: DRAFT_ID,
  _type: 'author',
  _rev: 'rev-since',
  _createdAt: '2024-01-01T00:00:00Z',
  _updatedAt: '2024-01-01T00:00:00Z',
  name: 'foo',
}
const toDoc: SanityDocument = {...sinceDoc, _rev: 'rev-to', name: 'bar'}

function eventsValue(events: EventsObservableValue['events']): EventsObservableValue {
  return {events, nextCursor: '', loading: false, error: null}
}

const noEvents = of(eventsValue([]))
const revision = (revisionId: string, document: SanityDocument | null): EventsStoreRevision => ({
  revisionId,
  loading: false,
  document,
})

const staleDraftTx = editTransaction({before: {name: 'foo'}, after: {name: 'foo bar'}})

const olderPublishEvent = publishDocumentVersionEvent({
  id: 'older-publish-event-id',
  revisionId: 'older-publish-revision-id',
  timestamp: minutesAfterBase(5),
})
const publishEvent = publishDocumentVersionEvent({
  id: 'publish-event-id',
  revisionId: 'publish-revision-id',
  timestamp: minutesAfterBase(10),
})
const editEvent = editDocumentVersionEvent({
  revisionId: 'edit-revision-id',
  timestamp: minutesAfterBase(20),
})
const discardVersionEvent = deleteDocumentVersionEvent({
  id: 'discard-event-id',
  timestamp: minutesAfterBase(30),
})
const discardGroupEvent = deleteDocumentGroupEvent({timestamp: minutesAfterBase(30)})

// A document fetched at an event's revision carries that event's id as its `_rev`
// (see `addEventId`), which is what the events store matches revisions against.
const publishedDoc: SanityDocument = {...sinceDoc, _id: DOCUMENT_ID, _rev: publishEvent.id}
const olderPublishedDoc: SanityDocument = {
  ...publishedDoc,
  _rev: olderPublishEvent.id,
  name: 'older',
}

async function collectDiff(
  events: EventsObservableValue['events'],
  since: SanityDocument = publishedDoc,
) {
  return firstValueFrom(
    getDocumentChanges({
      eventsObservable$: of(eventsValue(events)),
      to$: of(null),
      since$: of({
        document: since,
        loading: false,
        revisionId: since._rev,
      }),
      remoteTransactions$: of([staleDraftTx]),
      documentId: DRAFT_ID,
      client: createMockSanityClientAsClient(),
    }).pipe(filter((value) => !value.loading)),
  )
}

describe('buildDocumentForDiffInput', () => {
  it('strips internal fields and undefined values', () => {
    expect(buildDocumentForDiffInput({...sinceDoc, extra: undefined})).toEqual({name: 'foo'})
  })

  it('returns an empty object for missing documents', () => {
    expect(buildDocumentForDiffInput(null)).toEqual({})
    expect(buildDocumentForDiffInput(undefined)).toEqual({})
  })
})

describe('removeDuplicatedTransactions', () => {
  it('removes transactions with duplicate ids, keeping the first occurrence', () => {
    const first = editTransaction({id: 'tx-1', author: 'author-1'})
    const duplicate = editTransaction({id: 'tx-1', author: 'author-2'})
    const other = editTransaction({id: 'tx-2', author: 'author-1'})

    expect(removeDuplicatedTransactions([first, duplicate, other])).toEqual([first, other])
  })
})

describe('resolveSinceDocument', () => {
  it("uses the since revision's document when present", () => {
    expect(
      resolveSinceDocument({since: revision('rev-since', sinceDoc), to: toDoc, events: []}),
    ).toEqual({sinceDoc, error: null})
  })

  it('synthesizes an empty since document when "to" points at a creation event', () => {
    const result = resolveSinceDocument({
      since: null,
      to: toDoc,
      events: [createDocumentVersionEvent({id: 'rev-to'})],
    })
    expect(result.error).toBeNull()
    expect(result.sinceDoc).toEqual({_type: toDoc._type, _id: toDoc._id, _rev: toDoc._rev})
  })

  it('does not synthesize a document for non-creation events', () => {
    const result = resolveSinceDocument({
      since: null,
      to: toDoc,
      events: [publishDocumentVersionEvent({id: 'rev-to'})],
    })
    expect(result.sinceDoc).toBeUndefined()
    expect(result.error).toBeNull()
  })

  it('returns MissingSinceDocumentError when a requested since document could not be fetched', () => {
    const result = resolveSinceDocument({since: revision('rev-gone', null), to: toDoc, events: []})
    expect(result.sinceDoc).toBeUndefined()
    expect(result.error).toBeInstanceOf(MissingSinceDocumentError)
    expect(result.error?.revisionId).toBe('rev-gone')
  })

  it('returns no error while the since revision is still loading', () => {
    const result = resolveSinceDocument({
      since: {revisionId: 'rev-since', loading: true, document: null},
      to: toDoc,
      events: [],
    })
    expect(result).toEqual({sinceDoc: undefined, error: null})
  })

  it("waits for another document's revision instead of synthesizing an empty one", () => {
    const result = resolveSinceDocument({
      since: {revisionId: 'base-rev', loading: true, document: null, documentId: DOCUMENT_ID},
      to: toDoc,
      events: [createDocumentVersionEvent({id: 'rev-to'})],
    })
    expect(result).toEqual({sinceDoc: undefined, error: null})
  })
})

describe('createTransactionsCache', () => {
  const tx1 = editTransaction({id: 'tx-1', author: 'author-1'})
  const tx2 = editTransaction({id: 'tx-2', author: 'author-1'})

  it('returns null before anything is cached', () => {
    const cache = createTransactionsCache()
    expect(
      cache.get({sinceRev: 'rev-a', toRev: 'rev-b', viewingLatest: false, remoteTransactions: []}),
    ).toBeNull()
  })

  it('viewing latest: concatenates cached and remote transactions, deduped by id', () => {
    const cache = createTransactionsCache()
    cache.set({sinceRev: 'rev-a', toRev: undefined, transactions: [tx1]})

    expect(
      cache.get({
        sinceRev: 'rev-a',
        toRev: undefined,
        viewingLatest: true,
        remoteTransactions: [tx1, tx2],
      }),
    ).toEqual([tx1, tx2])
  })

  it('reuses transactions when neither since nor to changed', () => {
    const cache = createTransactionsCache()
    cache.set({sinceRev: 'rev-a', toRev: 'rev-b', transactions: [tx1]})

    expect(
      cache.get({sinceRev: 'rev-a', toRev: 'rev-b', viewingLatest: false, remoteTransactions: []}),
    ).toEqual([tx1])
    expect(
      cache.get({sinceRev: 'rev-a', toRev: 'rev-c', viewingLatest: false, remoteTransactions: []}),
    ).toBeNull()
    expect(
      cache.get({sinceRev: 'rev-z', toRev: 'rev-b', viewingLatest: false, remoteTransactions: []}),
    ).toBeNull()
  })
})

describe('getDocumentChanges', () => {
  beforeEach(() => {
    mockGetDocumentTransactions.mockReset()
    mockGetDocumentTransactions.mockResolvedValue([])
  })

  it('emits an annotation-less preview diff, then the annotated diff from the translog', async () => {
    const {client} = createMockClient()
    const {_rev: sinceRev, ...sinceContent} = sinceDoc
    const {_rev: toRev, ...toContent} = toDoc
    mockGetDocumentTransactions.mockResolvedValue([
      editTransaction({id: 'tx-1', author: 'author-1', before: sinceContent, after: toContent}),
    ])

    const changes$ = getDocumentChanges({
      client,
      documentId: DRAFT_ID,
      eventsObservable$: noEvents,
      to$: of(revision('rev-to', toDoc)),
      since$: of(revision('rev-since', sinceDoc)),
      remoteTransactions$: new BehaviorSubject([]),
    })
    const {values, subscription} = collectEmissions(changes$)
    await vi.waitFor(() => expect(values.at(-1)?.loading).toBe(false))
    subscription.unsubscribe()

    // Preview: computed synchronously from the two documents, no annotations.
    expect(values[0].loading).toBe(true)
    expect(values[0].diff).toMatchObject({
      action: 'changed',
      fields: {name: {action: 'changed', annotation: null}},
    })

    // Final: transactions fetched for the since→to range, annotations attached.
    expect(mockGetDocumentTransactions).toHaveBeenCalledWith({
      documentId: DRAFT_ID,
      client,
      toTransaction: 'rev-to',
      fromTransaction: 'rev-since',
    })
    expect(values.at(-1)).toMatchObject({
      error: null,
      diff: {fields: {name: {action: 'changed', annotation: {author: 'author-1'}}}},
    })
  })

  it('synthesizes an empty since document when the selected revision is a creation event', async () => {
    const {client} = createMockClient()
    const createEvent = createDocumentVersionEvent({id: 'rev-to'})
    const {_rev, ...toContent} = toDoc
    // from === to returns the creation transaction itself, replaying the full creation.
    mockGetDocumentTransactions.mockResolvedValue([
      createTransaction({id: 'rev-to', after: toContent}),
    ])

    const changes$ = getDocumentChanges({
      client,
      documentId: DRAFT_ID,
      eventsObservable$: of(eventsValue([createEvent])),
      to$: of(revision('rev-to', toDoc)),
      since$: of(null),
      remoteTransactions$: new BehaviorSubject([]),
    })
    const {values, subscription} = collectEmissions(changes$)
    await vi.waitFor(() => expect(values.at(-1)?.loading).toBe(false))
    subscription.unsubscribe()

    expect(mockGetDocumentTransactions).toHaveBeenCalledWith(
      expect.objectContaining({fromTransaction: 'rev-to', toTransaction: 'rev-to'}),
    )
    expect(values.at(-1)).toMatchObject({
      error: null,
      diff: {fields: {name: {action: 'added', toValue: 'bar'}}},
    })
  })

  it('emits MissingSinceDocumentError when the since revision cannot be fetched', async () => {
    const {client} = createMockClient()

    const changes$ = getDocumentChanges({
      client,
      documentId: DRAFT_ID,
      eventsObservable$: noEvents,
      to$: of(revision('rev-to', toDoc)),
      since$: of(revision('rev-gone', null)),
      remoteTransactions$: new BehaviorSubject([]),
    })
    const {values, subscription} = collectEmissions(changes$)
    await vi.waitFor(() => expect(values).toHaveLength(1))
    subscription.unsubscribe()

    const result = values[0]
    expect(result.diff).toBeNull()
    expect(result.error).toBeInstanceOf(MissingSinceDocumentError)
    expect((result.error as MissingSinceDocumentError).revisionId).toBe('rev-gone')
    expect(mockGetDocumentTransactions).not.toHaveBeenCalled()
  })

  it('emits no error while the since revision is still loading', async () => {
    const {client} = createMockClient()

    const changes$ = getDocumentChanges({
      client,
      documentId: DRAFT_ID,
      eventsObservable$: noEvents,
      to$: of(revision('rev-to', toDoc)),
      since$: of({revisionId: 'rev-since', loading: true, document: null}),
      remoteTransactions$: new BehaviorSubject([]),
    })
    const {values, subscription} = collectEmissions(changes$)
    await vi.waitFor(() => expect(values).toHaveLength(1))
    subscription.unsubscribe()

    expect(values[0]).toEqual({loading: false, diff: null, error: null})
  })

  describe('when the since revision belongs to the version base document', () => {
    const versionCreateEvent = createDocumentVersionEvent({
      id: 'version-create',
      documentVariantType: 'version',
      versionId: VERSION_ID,
      versionRevisionId: 'version-create',
    })
    const versionEditEvent = editDocumentVersionEvent({
      revisionId: 'version-edit',
      documentVariantType: 'version',
    })
    const baseDoc: SanityDocument = {...sinceDoc, _id: DOCUMENT_ID, _rev: 'base-rev', name: 'foo'}
    const createdDoc: SanityDocument = {...toDoc, _id: VERSION_ID, _rev: 'version-create'}
    const editedDoc: SanityDocument = {...createdDoc, _rev: 'version-edit', bio: 'edited'}
    const {_rev: createdRev, ...createdContent} = createdDoc
    const {_rev: editedRev, ...editedContent} = editedDoc
    const creationTx = createTransaction({
      id: 'version-create',
      author: 'version-author',
      documentId: VERSION_ID,
      after: createdContent,
    })
    const editTx = editTransaction({
      id: 'version-edit',
      author: 'edit-author',
      documentId: VERSION_ID,
      before: createdContent,
      after: editedContent,
    })

    beforeEach(() => {
      mockGetDocumentTransactions.mockImplementation(async ({fromTransaction, toTransaction}) =>
        fromTransaction === toTransaction ? [creationTx] : [editTx],
      )
    })

    async function collectBaseDiff({
      events,
      to,
      remoteTransactions = [],
    }: {
      events: EventsObservableValue['events']
      to: EventsStoreRevision | null
      remoteTransactions?: TransactionLogEventWithEffects[]
    }) {
      const {values, subscription} = collectEmissions(
        getDocumentChanges({
          client: createMockClient().client,
          documentId: VERSION_ID,
          eventsObservable$: of(eventsValue(events)),
          to$: of(to),
          since$: of({...revision('base-rev', baseDoc), documentId: DOCUMENT_ID}),
          remoteTransactions$: new BehaviorSubject(remoteTransactions),
        }),
      )
      await vi.waitFor(() => expect(values.at(-1)?.loading).toBe(false))
      subscription.unsubscribe()
      return values.at(-1)
    }

    it('diffs the base against a version holding only its creation event', async () => {
      const result = await collectBaseDiff({
        events: [versionCreateEvent],
        to: revision('version-create', createdDoc),
      })

      expect(mockGetDocumentTransactions).toHaveBeenCalledTimes(1)
      expect(mockGetDocumentTransactions).toHaveBeenCalledWith(
        expect.objectContaining({
          documentId: VERSION_ID,
          fromTransaction: 'version-create',
          toTransaction: 'version-create',
        }),
      )
      expect(result).toMatchObject({
        error: null,
        diff: {
          fields: {
            name: {
              action: 'changed',
              fromValue: 'foo',
              toValue: 'bar',
              annotation: {author: 'version-author'},
            },
          },
        },
      })
    })

    it('keeps the creation content and replays later edits up to the selected revision', async () => {
      const result = await collectBaseDiff({
        events: [versionEditEvent, versionCreateEvent],
        to: revision('version-edit', editedDoc),
      })

      expect(mockGetDocumentTransactions).toHaveBeenCalledWith(
        expect.objectContaining({fromTransaction: 'version-create', toTransaction: 'version-edit'}),
      )
      expect(mockGetDocumentTransactions).not.toHaveBeenCalledWith(
        expect.objectContaining({fromTransaction: 'base-rev'}),
      )
      expect(result).toMatchObject({
        error: null,
        diff: {
          fields: {
            name: {action: 'changed', fromValue: 'foo', toValue: 'bar'},
            bio: {action: 'added', toValue: 'edited', annotation: {author: 'edit-author'}},
          },
        },
      })
    })

    it('reuses the fetched transactions when live edits arrive while viewing latest', async () => {
      const {_rev: liveRev, ...liveContent} = {...editedDoc, bio: 'live'}
      const remoteTx = editTransaction({
        id: 'version-remote',
        author: 'remote-author',
        documentId: VERSION_ID,
        before: editedContent,
        after: liveContent,
      })
      const remoteTransactions$ = new BehaviorSubject<TransactionLogEventWithEffects[]>([])
      const {values, subscription} = collectEmissions(
        getDocumentChanges({
          client: createMockClient().client,
          documentId: VERSION_ID,
          eventsObservable$: of(eventsValue([versionEditEvent, versionCreateEvent])),
          to$: of(null),
          since$: of({...revision('base-rev', baseDoc), documentId: DOCUMENT_ID}),
          remoteTransactions$,
        }),
      )
      await vi.waitFor(() => expect(values.at(-1)?.loading).toBe(false))
      const fetchCount = mockGetDocumentTransactions.mock.calls.length

      remoteTransactions$.next([remoteTx])
      await vi.waitFor(() =>
        expect(values.at(-1)).toMatchObject({
          loading: false,
          diff: {fields: {bio: {action: 'added', toValue: 'live'}}},
        }),
      )
      subscription.unsubscribe()

      expect(mockGetDocumentTransactions).toHaveBeenCalledTimes(fetchCount)
    })

    it('appends live remote transactions when viewing latest', async () => {
      const {_rev: liveRev, ...liveContent} = {...editedDoc, bio: 'live'}
      const remoteTx = editTransaction({
        id: 'version-remote',
        author: 'remote-author',
        documentId: VERSION_ID,
        before: editedContent,
        after: liveContent,
      })

      const result = await collectBaseDiff({
        events: [versionEditEvent, versionCreateEvent],
        to: null,
        remoteTransactions: [remoteTx],
      })

      expect(mockGetDocumentTransactions).toHaveBeenCalledWith(
        expect.objectContaining({fromTransaction: 'version-create', toTransaction: undefined}),
      )
      expect(result).toMatchObject({
        diff: {fields: {bio: {action: 'added', toValue: 'live'}}},
      })
    })
  })

  it('skips transaction fetching for the synthetic history-cleared since revision', async () => {
    const {client} = createMockClient()
    const clearedSince = {...sinceDoc, _rev: HISTORY_CLEARED_EVENT_ID}

    const changes$ = getDocumentChanges({
      client,
      documentId: DRAFT_ID,
      eventsObservable$: noEvents,
      to$: of(revision('rev-to', toDoc)),
      since$: of(revision(HISTORY_CLEARED_EVENT_ID, clearedSince)),
      remoteTransactions$: new BehaviorSubject([]),
    })
    const {values, subscription} = collectEmissions(changes$)
    await vi.waitFor(() => expect(values.at(-1)?.loading).toBe(false))
    subscription.unsubscribe()

    expect(mockGetDocumentTransactions).not.toHaveBeenCalled()
    expect(values.at(-1)?.error).toBeNull()
  })

  it('viewing latest: reuses fetched transactions and appends remote ones without refetching', async () => {
    const {client} = createMockClient()
    const {_rev: sinceRev, ...sinceContent} = sinceDoc
    const intermediate = {...sinceContent, name: 'bar'}
    mockGetDocumentTransactions.mockResolvedValue([
      editTransaction({id: 'tx-1', author: 'author-1', before: sinceContent, after: intermediate}),
    ])
    const remoteTransactions$ = new BehaviorSubject([
      // Present from the start; deduplication and concat behavior kick in on the next emission.
    ] as ReturnType<typeof editTransaction>[])

    const changes$ = getDocumentChanges({
      client,
      documentId: DRAFT_ID,
      eventsObservable$: noEvents,
      // No revision selected: the user is viewing the latest version.
      to$: of(null),
      since$: of(revision('rev-since', sinceDoc)),
      remoteTransactions$,
    })
    const {values, subscription} = collectEmissions(changes$)
    await vi.waitFor(() => expect(values.at(-1)?.loading).toBe(false))
    expect(mockGetDocumentTransactions).toHaveBeenCalledTimes(1)

    // A remote edit arrives: the diff recomputes from cached + remote transactions, no refetch.
    remoteTransactions$.next([
      editTransaction({
        id: 'tx-remote',
        author: 'author-remote',
        timestamp: minutesAfterBase(1),
        before: intermediate,
        after: {...intermediate, name: 'baz'},
      }),
    ])
    await vi.waitFor(() =>
      expect(values.at(-1)?.diff).toMatchObject({
        fields: {name: {action: 'changed', toValue: 'baz', annotation: {author: 'author-remote'}}},
      }),
    )
    expect(mockGetDocumentTransactions).toHaveBeenCalledTimes(1)
    subscription.unsubscribe()
  })

  describe('when the newest event is a discard', () => {
    beforeEach(() => {
      mockGetDocumentTransactions.mockResolvedValue([staleDraftTx])
    })

    it('does not replay a stale draft translog after discarding a published document draft', async () => {
      const result = await collectDiff([discardVersionEvent, editEvent, publishEvent])

      expect(mockGetDocumentTransactions).not.toHaveBeenCalled()
      expect(result.error).toBeNull()
      expect(result.diff?.isChanged).toBe(false)
    })

    it('caps the range at the last publish when comparing against an older publish', async () => {
      mockGetDocumentTransactions.mockResolvedValue([
        editTransaction({id: 'tx-republish', before: {name: 'older'}, after: {name: 'foo'}}),
      ])

      const result = await collectDiff(
        [discardVersionEvent, editEvent, publishEvent, olderPublishEvent],
        olderPublishedDoc,
      )

      expect(mockGetDocumentTransactions).toHaveBeenCalledWith({
        documentId: DRAFT_ID,
        client: expect.anything(),
        toTransaction: publishEvent.id,
        fromTransaction: olderPublishEvent.id,
      })
      expect(result.error).toBeNull()
      expect(result.diff?.isChanged).toBe(true)
    })

    it('does not replay a stale draft translog after a deleteDocumentGroup event', async () => {
      const result = await collectDiff([discardGroupEvent, editEvent])

      expect(mockGetDocumentTransactions).not.toHaveBeenCalled()
      expect(result.error).toBeNull()
      expect(result.diff?.isChanged).toBe(false)
    })

    it('stops replaying already-fetched draft transactions when a discard arrives while viewing latest', async () => {
      const events$ = new BehaviorSubject(eventsValue([editEvent, publishEvent]))
      const changes$ = getDocumentChanges({
        eventsObservable$: events$,
        to$: of(null),
        since$: of({
          document: publishedDoc,
          loading: false,
          revisionId: publishedDoc._rev,
        }),
        remoteTransactions$: of([staleDraftTx]),
        documentId: DRAFT_ID,
        client: createMockSanityClientAsClient(),
      })
      const {values, subscription} = collectEmissions(changes$)

      await vi.waitFor(() => expect(values.at(-1)?.loading).toBe(false))
      expect(mockGetDocumentTransactions).toHaveBeenCalledTimes(1)
      expect(values.at(-1)?.diff?.isChanged).toBe(true)

      events$.next(eventsValue([discardVersionEvent, editEvent, publishEvent]))

      await vi.waitFor(() => expect(values.at(-1)?.diff?.isChanged).toBe(false))
      expect(mockGetDocumentTransactions).toHaveBeenCalledTimes(1)
      subscription.unsubscribe()
    })
  })
})
