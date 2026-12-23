import {type SanityDocument} from '@sanity/types'
import {of, Subject} from 'rxjs'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'

import {type RawDocumentSystem} from '../../releases/util/resolveVersionSystem'
import {type DocumentRemoteMutationEvent} from '../document/buffered-doc/types'
import {type WithVersion} from '../document/document-pair/checkoutPair'
import {remoteSnapshots} from '../document/document-pair/remoteSnapshots'
import {collectEmissions} from './__fixtures__/collect.fixture'
import {
  BASE_TIME,
  createDocumentVersionEvent,
  minutesAfterBase,
  publishDocumentVersionEvent,
  updateLiveDocumentEvent,
} from './__fixtures__/events.fixture'
import {
  createMockClient,
  createTranslogFetchStub,
  type RecordedRequest,
} from './__fixtures__/mockClient'
import {
  createTransaction,
  deleteTransaction,
  editTransaction,
  effectPair,
  remoteMutationEvent,
  type TranslogEntry,
} from './__fixtures__/transactions.fixture'
import {createEventsStore} from './createEventsStore'
import {clearDocumentRevisionCache} from './getDocumentAtRevision'
import {clearDocumentTransactionsCache} from './getDocumentTransactions'
import {
  type DocumentGroupEvent,
  type EventsStoreRevision,
  isEditDocumentVersionEvent,
  isPublishDocumentVersionEvent,
} from './types'
import {withActor} from './utils'

vi.mock('../document/document-pair/remoteSnapshots', () => ({
  remoteSnapshots: vi.fn(),
}))

const mockRemoteSnapshots = vi.mocked(remoteSnapshots)

/**
 * Integration tests: the full store (`createEventsStore`) with every internal module real —
 * `getInitialFetchEvents`, `getDocumentTransactions` (+ `getJsonStream`), `getEditEvents`,
 * `createEventsObservable`, `getExpandEvents`, `getDocumentChanges`. Only the network is stubbed
 * (events/history endpoints on the client, translog over `fetch`) plus the `remoteSnapshots`
 * listener machinery.
 *
 * Note: `getDocumentTransactions`/`getDocumentAtRevision` keep module-level caches (keyed by
 * project, dataset and document id); they are cleared before each test.
 */

/** Serves the events API, one entry of `pages` per call (last page repeats). */
function eventsApi(
  documentId: string,
  pages: {events: DocumentGroupEvent[]; nextCursor?: string}[],
) {
  let call = 0
  return (request: RecordedRequest) => {
    if (!request.url.includes('/events/documents/')) {
      throw new Error(`Unexpected request: ${request.url}`)
    }
    const page = pages[Math.min(call, pages.length - 1)]
    call += 1
    return {events: {[documentId]: page.events}, nextCursor: page.nextCursor ?? ''}
  }
}

/** Stubs the global fetch used by the translog: first matching route wins, default empty. */
function stubTranslog(routes: {match: string; entries: unknown[]}[] = []) {
  const stub = createTranslogFetchStub(
    (url) => routes.find((route) => url.includes(route.match))?.entries ?? [],
  )
  vi.stubGlobal('fetch', stub.fetch)
  return stub
}

function setupStore({
  documentId,
  pages,
  isLiveEdit = false,
  system,
}: {
  documentId: string
  pages: {events: DocumentGroupEvent[]; nextCursor?: string}[]
  isLiveEdit?: boolean
  /** The `_system` of the document, for `versions.` ids. */
  system?: RawDocumentSystem
}) {
  const {client, requests} = createMockClient({
    respond: eventsApi(documentId, pages),
    respondPromise: () => ({documents: system ? [{_id: documentId, _system: system}] : []}),
  })
  const store = createEventsStore({client, documentId, documentType: 'author', isLiveEdit})
  const {values, subscription} = collectEmissions(store.eventsObservable$)
  return {store, client, requests, values, subscription}
}

function liveMutation(
  documentId: string,
  transactionId: string,
  timestamp: string,
  actor?: string,
): WithVersion<DocumentRemoteMutationEvent> {
  return remoteMutationEvent({
    version: 'published',
    transactionId,
    ...withActor(actor),
    timestamp: new Date(timestamp),
    head: {
      _id: documentId,
      _type: 'author',
      _createdAt: BASE_TIME,
      _updatedAt: timestamp,
      _rev: transactionId,
    },
  })
}

const revision = (revisionId: string, document: SanityDocument): EventsStoreRevision => ({
  revisionId,
  loading: false,
  document,
})

/**
 * A draft as the backend sees it: the events API and the translog answer from the current state,
 * and every committed transaction reaches the listener of every open store, the way two panes
 * showing the same document both receive it.
 */
function createDraftBackend(
  draftId: string,
  snapshots$: Subject<WithVersion<DocumentRemoteMutationEvent>>,
) {
  let events: DocumentGroupEvent[] = []
  const translog: TranslogEntry[] = []
  vi.stubGlobal(
    'fetch',
    createTranslogFetchStub((url) => {
      const params = new URL(url).searchParams
      const from = translog.findIndex((entry) => entry.id === params.get('fromTransaction'))
      const to = translog.findIndex((entry) => entry.id === params.get('toTransaction'))
      return translog.slice(Math.max(from, 0), to === -1 ? undefined : to + 1)
    }).fetch,
  )

  return {
    /** Opens the draft: a store that fetches the current state and listens from now on. */
    open() {
      const {client} = createMockClient({
        respond: () => ({events: {[draftId]: events}, nextCursor: ''}),
      })
      const store = createEventsStore({
        client,
        documentId: draftId,
        documentType: 'author',
        isLiveEdit: false,
      })
      const {values, subscription} = collectEmissions(store.eventsObservable$)
      const listener = store.remoteTransactionsListener()
      return {
        values,
        close: () => {
          listener.unsubscribe()
          subscription.unsubscribe()
        },
      }
    },
    /** Commits `transaction`; `nextEvents` is what the events API lists from then on. */
    commit(transaction: TranslogEntry, nextEvents: DocumentGroupEvent[] = events) {
      translog.push(transaction)
      events = nextEvents
      snapshots$.next(
        remoteMutationEvent({
          version: 'draft',
          transactionId: transaction.id,
          author: transaction.author,
          ...withActor(transaction.actor),
          timestamp: new Date(transaction.timestamp),
          head: {
            _id: draftId,
            _type: 'author',
            _createdAt: BASE_TIME,
            _updatedAt: transaction.timestamp,
            _rev: transaction.id,
          },
          effects: transaction.effects[draftId]!,
        }),
      )
    },
  }
}

/** The events as the timeline lists them, edit events with the transactions they group. */
function timeline(events: DocumentGroupEvent[] | undefined) {
  return events?.map((event) =>
    isEditDocumentVersionEvent(event)
      ? {
          type: event.type,
          id: event.id,
          transactions: event.transactions.map((tx) => tx.revisionId),
        }
      : {type: event.type, id: event.id},
  )
}

function attributedEdits(events: DocumentGroupEvent[] | undefined) {
  return events
    ?.filter(isEditDocumentVersionEvent)
    .flatMap((event) => event.transactions.map(({revisionId, actor}) => ({revisionId, actor})))
}

describe('createEventsStore (integration)', () => {
  let snapshots$: Subject<WithVersion<DocumentRemoteMutationEvent>>

  beforeEach(() => {
    snapshots$ = new Subject()
    mockRemoteSnapshots.mockReset()
    mockRemoteSnapshots.mockReturnValue(snapshots$ as never)
    clearDocumentTransactionsCache()
    clearDocumentRevisionCache()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('draft: merges API events with edit events synthesized from the translog, parented for the UI', async () => {
    const draftId = 'drafts.int-draft'
    const apiPublish = publishDocumentVersionEvent({
      documentId: 'int-draft',
      versionId: draftId,
      versionRevisionId: 'tx-edit-2',
      revisionId: 'tx-publish',
      timestamp: minutesAfterBase(20),
    })
    const apiCreate = createDocumentVersionEvent({
      documentId: 'int-draft',
      versionId: draftId,
      versionRevisionId: 'tx-create',
    })
    // One edit after the publish, served by the (real) translog pipeline.
    const translog = stubTranslog([
      {
        match: 'fromTransaction=tx-edit-2',
        entries: [
          editTransaction({id: 'tx-edit-3', documentId: draftId, timestamp: minutesAfterBase(30)}),
        ],
      },
    ])

    const {values, subscription} = setupStore({
      documentId: draftId,
      pages: [{events: [apiPublish, apiCreate]}],
    })
    await vi.waitFor(() => {
      expect(values.at(-1)?.loading).toBe(false)
      expect(values.at(-1)?.events).toHaveLength(3)
    })
    subscription.unsubscribe()

    // Transactions are fetched from the newest revision-bearing event (the publish) onwards.
    expect(translog.calls[0]).toContain('fromTransaction=tx-edit-2')

    const [edit, publish, create] = values.at(-1)!.events
    expect(edit).toMatchObject({
      type: 'editDocumentVersion',
      id: 'tx-edit-3',
      documentVariantType: 'draft',
    })
    // addParentToEvents: the publish points at the draft id and owns the creation event.
    expect(publish).toMatchObject({
      type: 'publishDocumentVersion',
      id: 'tx-edit-2',
      documentId: draftId,
      documentVariantType: 'draft',
      creationEvent: expect.objectContaining({type: 'createDocumentVersion'}),
    })
    expect(create).toMatchObject({
      type: 'createDocumentVersion',
      id: 'tx-create',
      parentId: 'tx-edit-2',
      documentVariantType: 'draft',
    })
  })

  it('version: synthesizes edits from the creation event and re-points publish events at the version id', async () => {
    const versionId = 'versions.rInt.int-version'
    const apiCreate = createDocumentVersionEvent({
      documentId: 'int-version',
      versionId,
      versionRevisionId: 'tx-create-v',
      documentVariantType: 'version',
    })
    const apiPublish = publishDocumentVersionEvent({
      documentId: 'int-version',
      versionId,
      versionRevisionId: 'tx-pub-v',
      revisionId: 'tx-publish-v',
      timestamp: minutesAfterBase(20),
    })
    const translog = stubTranslog([
      {
        match: 'fromTransaction=tx-create-v',
        entries: [
          editTransaction({id: 'tx-edit-v', documentId: versionId, timestamp: minutesAfterBase(5)}),
        ],
      },
    ])

    const {values, subscription} = setupStore({
      documentId: versionId,
      pages: [{events: [apiPublish, apiCreate]}],
    })
    await vi.waitFor(() => {
      expect(values.at(-1)?.loading).toBe(false)
      expect(values.at(-1)?.events).toHaveLength(3)
    })
    subscription.unsubscribe()

    // For versions the baseline is the creation event, not the newest revision-bearing event.
    expect(translog.calls[0]).toContain('fromTransaction=tx-create-v')

    const [publish, edit, create] = values.at(-1)!.events
    // updateVersionEvents re-points the publish at the version document being viewed.
    expect(publish).toMatchObject({
      type: 'publishDocumentVersion',
      documentId: versionId,
      documentVariantType: 'version',
    })
    // Synthesized edits do not populate releaseId: variant ids use an opaque scope hash,
    // not a release id (see getEditEvents).
    expect(edit).toMatchObject({
      type: 'editDocumentVersion',
      id: 'tx-edit-v',
      documentVariantType: 'version',
    })
    expect(edit).not.toHaveProperty('releaseId')
    expect(create).toMatchObject({type: 'createDocumentVersion', documentVariantType: 'version'})
  })

  it('published: passes events through without edit synthesis, and a remote publish mutation triggers a reload', async () => {
    const documentId = 'int-published'
    const apiPublish = publishDocumentVersionEvent({
      documentId,
      versionId: `drafts.${documentId}`,
      versionRevisionId: 'tx-before-pub',
      revisionId: 'tx-pub-p',
    })
    const translog = stubTranslog()

    const {store, requests, values, subscription} = setupStore({
      documentId,
      pages: [{events: [apiPublish]}],
    })
    await vi.waitFor(() => expect(values.at(-1)?.loading).toBe(false))

    // No edit synthesis for the published variant: the translog is never hit.
    expect(translog.calls).toHaveLength(0)
    expect(values.at(-1)?.events).toEqual([
      expect.objectContaining({
        type: 'publishDocumentVersion',
        id: 'tx-pub-p',
        documentVariantType: 'published',
      }),
    ])
    // The store no longer resolves release metadata: the UI does that from releaseId.
    expect(values.at(-1)?.events[0]).not.toHaveProperty('release')

    // A remote mutation on the published document is a lifecycle change: refetch (reload, limit 10).
    const listener = store.remoteTransactionsListener()
    snapshots$.next(liveMutation(documentId, 'tx-remote-pub', minutesAfterBase(30)))
    await vi.waitFor(() => expect(requests).toHaveLength(2))
    expect(requests[1].url).toContain('limit=10')
    // The reload response merges via removeDupes: still a single publish event.
    await vi.waitFor(() => expect(values.at(-1)?.loading).toBe(false))
    expect(values.at(-1)?.events).toHaveLength(1)

    listener.unsubscribe()
    subscription.unsubscribe()
  })

  it('published variant: read from _system as published, although its id is a version id', async () => {
    const variantId = 'versions.scopeInt.int-variant'
    const fromRelease = publishDocumentVersionEvent({
      documentId: variantId,
      versionId: 'versions.scopeRelease.int-variant',
      releaseId: 'rRelease',
      versionRevisionId: 'tx-release-rev',
      revisionId: 'tx-pub-release',
      timestamp: minutesAfterBase(20),
    })
    const fromDraft = publishDocumentVersionEvent({
      documentId: variantId,
      versionId: 'versions.scopeDraft.int-variant',
      versionRevisionId: 'tx-draft-rev',
      revisionId: 'tx-pub-draft',
      timestamp: minutesAfterBase(10),
    })
    const translog = stubTranslog([
      {
        match: 'fromTransaction=',
        entries: [
          editTransaction({id: 'tx-edit', documentId: variantId, timestamp: minutesAfterBase(5)}),
        ],
      },
    ])

    const {store, requests, values, subscription} = setupStore({
      documentId: variantId,
      system: {
        group: {_ref: 'int-variant', _weak: true},
        variants: [{_ref: '_.variants.int', _key: 'int'}],
      },
      pages: [{events: [fromRelease, fromDraft]}],
    })
    await vi.waitFor(() => expect(values.at(-1)?.loading).toBe(false))

    // No edit synthesis: the published variant only changes by being published.
    expect(translog.calls).toHaveLength(0)
    expect(values.at(-1)?.events).toEqual([
      expect.objectContaining({
        type: 'publishDocumentVersion',
        id: 'tx-pub-release',
        documentId: variantId,
        releaseId: 'rRelease',
        documentVariantType: 'published',
      }),
      expect.objectContaining({
        type: 'publishDocumentVersion',
        id: 'tx-pub-draft',
        documentId: variantId,
        documentVariantType: 'published',
      }),
    ])

    // The variant is listened on the version slot, and a publish into it refetches the events.
    const listener = store.remoteTransactionsListener()
    snapshots$.next(
      remoteMutationEvent({
        version: 'version',
        transactionId: 'tx-remote-pub',
        timestamp: new Date(minutesAfterBase(30)),
      }),
    )
    await vi.waitFor(() => expect(requests).toHaveLength(2))
    expect(requests[1].url).toContain('limit=10')

    listener.unsubscribe()
    subscription.unsubscribe()
  })

  it('draft variant typed into existence: read as a draft from the created document', async () => {
    const variantId = 'versions.scopeNew.int-new'
    const created = createDocumentVersionEvent({
      documentId: 'int-new',
      versionId: variantId,
      versionRevisionId: 'tx-create-new',
    })
    stubTranslog()

    // No history yet: the type falls back to the one the id names.
    const {store, values, subscription} = setupStore({
      documentId: variantId,
      pages: [{events: []}, {events: [created]}],
    })
    const variantTypes = collectEmissions(store.documentVariantType$)
    await vi.waitFor(() => expect(values.at(-1)?.loading).toBe(false))
    expect(variantTypes.values).toEqual(['version'])

    const listener = store.remoteTransactionsListener()
    snapshots$.next(
      remoteMutationEvent({
        version: 'version',
        transactionId: 'tx-create-new',
        head: {
          _id: variantId,
          _type: 'author',
          _createdAt: BASE_TIME,
          _updatedAt: BASE_TIME,
          _rev: 'tx-create-new',
          _system: {
            bundleId: 'drafts',
            group: {_ref: 'int-new', _weak: true},
            variants: [{_ref: '_.variants.int', _key: 'int'}],
          },
        },
        effects: effectPair({before: null, after: {_id: variantId}}),
      }),
    )

    await vi.waitFor(() =>
      expect(values.at(-1)?.events).toEqual([
        expect.objectContaining({type: 'createDocumentVersion', documentVariantType: 'draft'}),
      ]),
    )
    expect(variantTypes.values).toEqual(['version', 'draft'])

    listener.unsubscribe()
    variantTypes.subscription.unsubscribe()
    subscription.unsubscribe()
  })

  it('liveEdit: modified remote mutations become updateLiveDocument events without refetching', async () => {
    const documentId = 'int-live'
    stubTranslog()

    const {store, requests, values, subscription} = setupStore({
      documentId,
      pages: [{events: []}],
      isLiveEdit: true,
    })
    await vi.waitFor(() => expect(values.at(-1)?.loading).toBe(false))

    const listener = store.remoteTransactionsListener()
    snapshots$.next(liveMutation(documentId, 'tx-live-1', minutesAfterBase(0)))
    await vi.waitFor(() =>
      expect(values.at(-1)?.events).toEqual([
        expect.objectContaining({
          type: 'updateLiveDocument',
          id: 'tx-live-1',
          documentVariantType: 'published',
        }),
      ]),
    )

    // A second in-window mutation replaces the event (merge window), instead of refetching.
    snapshots$.next(liveMutation(documentId, 'tx-live-2', minutesAfterBase(1)))
    await vi.waitFor(() =>
      expect(values.at(-1)?.events).toEqual([
        expect.objectContaining({type: 'updateLiveDocument', id: 'tx-live-2'}),
      ]),
    )
    // No events-API refetch happened for either mutation.
    expect(requests).toHaveLength(1)

    listener.unsubscribe()
    subscription.unsubscribe()
  })

  it('liveEdit: a revision fetched with an actor and received live without one is one attributed entry', async () => {
    const documentId = 'int-live-actor'
    const actor = 'urn:io.sanity:oauth-client:oc-content-agent'
    stubTranslog()

    const {store, values, subscription} = setupStore({
      documentId,
      pages: [
        {
          events: [
            updateLiveDocumentEvent({
              id: 'tx-live-1',
              documentId,
              author: 'author-2',
              timestamp: minutesAfterBase(0),
              actor,
            }),
          ],
        },
      ],
      isLiveEdit: true,
    })
    await vi.waitFor(() => expect(values.at(-1)?.loading).toBe(false))

    const listener = store.remoteTransactionsListener()
    snapshots$.next(liveMutation(documentId, 'tx-live-1', minutesAfterBase(0)))
    await vi.waitFor(() =>
      expect(values.at(-1)?.events).toEqual([
        expect.objectContaining({type: 'updateLiveDocument', revisionId: 'tx-live-1', actor}),
      ]),
    )

    listener.unsubscribe()
    subscription.unsubscribe()
  })

  it('liveEdit: a revision received live with an actor is attributed without a refetch', async () => {
    const documentId = 'int-live-listener-actor'
    const actor = 'urn:io.sanity:oauth-client:oc-content-agent'
    stubTranslog()

    const {store, requests, values, subscription} = setupStore({
      documentId,
      pages: [{events: []}],
      isLiveEdit: true,
    })
    await vi.waitFor(() => expect(values.at(-1)?.loading).toBe(false))

    const listener = store.remoteTransactionsListener()
    snapshots$.next(liveMutation(documentId, 'tx-live-1', minutesAfterBase(0), actor))
    await vi.waitFor(() =>
      expect(values.at(-1)?.events).toEqual([
        expect.objectContaining({type: 'updateLiveDocument', revisionId: 'tx-live-1', actor}),
      ]),
    )
    expect(requests).toHaveLength(1)

    listener.unsubscribe()
    subscription.unsubscribe()
  })

  it('liveEdit: a revision fetched without an actor and received live with one keeps the actor', async () => {
    const documentId = 'int-live-mixed-actor'
    const actor = 'urn:io.sanity:oauth-client:oc-content-agent'
    stubTranslog()

    const {store, values, subscription} = setupStore({
      documentId,
      pages: [
        {
          events: [
            updateLiveDocumentEvent({
              id: 'tx-live-1',
              documentId,
              author: 'author-2',
              timestamp: minutesAfterBase(0),
            }),
          ],
        },
      ],
      isLiveEdit: true,
    })
    await vi.waitFor(() => expect(values.at(-1)?.loading).toBe(false))

    const listener = store.remoteTransactionsListener()
    snapshots$.next(liveMutation(documentId, 'tx-live-1', minutesAfterBase(0), actor))
    await vi.waitFor(() =>
      expect(values.at(-1)?.events).toEqual([
        expect.objectContaining({type: 'updateLiveDocument', revisionId: 'tx-live-1', actor}),
      ]),
    )

    listener.unsubscribe()
    subscription.unsubscribe()
  })

  it('liveEdit: adjacent live edits by one person stay one entry, claiming only the app of the newest edit', async () => {
    const documentId = 'int-live-actors'
    const contentAgent = 'urn:io.sanity:oauth-client:oc-content-agent'
    const mcpServer = 'urn:io.sanity:oauth-client:oc-mcp-server'
    stubTranslog()

    const {store, values, subscription} = setupStore({
      documentId,
      pages: [
        {
          events: [
            updateLiveDocumentEvent({
              id: 'tx-live-2',
              documentId,
              author: 'author-2',
              timestamp: minutesAfterBase(1),
              actor: contentAgent,
            }),
            updateLiveDocumentEvent({
              id: 'tx-live-1',
              documentId,
              author: 'author-2',
              timestamp: minutesAfterBase(0),
              actor: mcpServer,
            }),
          ],
        },
      ],
      isLiveEdit: true,
    })
    await vi.waitFor(() => expect(values.at(-1)?.loading).toBe(false))
    expect(values.at(-1)?.events).toEqual([
      expect.objectContaining({type: 'updateLiveDocument', id: 'tx-live-2', actor: contentAgent}),
    ])

    const listener = store.remoteTransactionsListener()
    snapshots$.next(liveMutation(documentId, 'tx-live-3', minutesAfterBase(2)))
    await vi.waitFor(() =>
      expect(values.at(-1)?.events.map((event) => ({id: event.id, actor: event.actor}))).toEqual([
        {id: 'tx-live-3', actor: undefined},
      ]),
    )

    listener.unsubscribe()
    subscription.unsubscribe()
  })

  it('loadMoreEvents pages with the cursor and merges the batches', async () => {
    const documentId = 'int-loadmore'
    const newest = publishDocumentVersionEvent({
      documentId,
      versionId: `drafts.${documentId}`,
      revisionId: 'tx-pub-1',
      timestamp: minutesAfterBase(20),
    })
    const oldest = publishDocumentVersionEvent({
      documentId,
      versionId: `drafts.${documentId}`,
      revisionId: 'tx-pub-2',
      timestamp: minutesAfterBase(10),
    })
    stubTranslog()

    const {store, requests, values, subscription} = setupStore({
      documentId,
      pages: [
        {events: [newest], nextCursor: 'cursor-1'},
        {events: [oldest], nextCursor: ''},
      ],
    })
    await vi.waitFor(() => expect(values.at(-1)?.nextCursor).toBe('cursor-1'))

    store.loadMoreEvents()
    await vi.waitFor(() => expect(values.at(-1)?.events).toHaveLength(2))
    expect(requests[1].url).toContain('nextCursor=cursor-1')
    expect(values.at(-1)?.events.map((event) => event.id)).toEqual(['tx-pub-1', 'tx-pub-2'])

    subscription.unsubscribe()
  })

  it('getDocumentChanges computes an annotated diff from the (real) translog', async () => {
    const documentId = 'drafts.int-changes'
    const sinceDoc: SanityDocument = {
      _id: documentId,
      _type: 'author',
      _rev: 'rev-since',
      _createdAt: BASE_TIME,
      _updatedAt: BASE_TIME,
      name: 'foo',
    }
    const toDoc: SanityDocument = {...sinceDoc, _rev: 'rev-to', name: 'bar'}
    const {_rev: _sinceRev, ...sinceContent} = sinceDoc
    const {_rev: _toRev, ...toContent} = toDoc
    stubTranslog([
      {
        match: 'toTransaction=rev-to',
        entries: [
          editTransaction({
            id: 'tx-changes',
            documentId,
            author: 'author-1',
            before: sinceContent,
            after: toContent,
          }),
        ],
      },
    ])

    const {store, values, subscription} = setupStore({documentId, pages: [{events: []}]})
    await vi.waitFor(() => expect(values.at(-1)?.loading).toBe(false))

    const changes$ = store.getDocumentChanges(
      of(revision('rev-to', toDoc)),
      of(revision('rev-since', sinceDoc)),
    )
    const changes = collectEmissions(changes$)
    await vi.waitFor(() => {
      expect(changes.values.at(-1)?.loading).toBe(false)
      expect(changes.values.at(-1)?.diff).not.toBeNull()
    })
    changes.subscription.unsubscribe()
    subscription.unsubscribe()

    expect(changes.values.at(-1)).toMatchObject({
      error: null,
      diff: {fields: {name: {action: 'changed', annotation: {author: 'author-1'}}}},
    })
  })

  it('expandEvent fetches the transactions behind a publish and nests them under it', async () => {
    const draftId = 'drafts.int-expand'
    const apiPublish = publishDocumentVersionEvent({
      documentId: 'int-expand',
      versionId: draftId,
      versionRevisionId: 'tx-pub-rev',
      revisionId: 'tx-publish-e',
      timestamp: minutesAfterBase(20),
    })
    const apiCreate = createDocumentVersionEvent({
      documentId: 'int-expand',
      versionId: draftId,
      versionRevisionId: 'tx-create-e',
    })
    stubTranslog([
      {
        match: 'toTransaction=tx-pub-rev',
        entries: [
          editTransaction({id: 'tx-mid', documentId: draftId, timestamp: minutesAfterBase(10)}),
        ],
      },
    ])

    const {store, values, subscription} = setupStore({
      documentId: draftId,
      pages: [{events: [apiPublish, apiCreate]}],
    })
    await vi.waitFor(() => {
      expect(values.at(-1)?.loading).toBe(false)
      expect(values.at(-1)?.events).toHaveLength(2)
    })

    // Expand the publish event as emitted by the store (it carries the creationEvent).
    const publish = values.at(-1)!.events.find(isPublishDocumentVersionEvent)!
    await store.handleExpandEvent(publish)

    await vi.waitFor(() => expect(values.at(-1)?.events).toHaveLength(3))
    subscription.unsubscribe()

    expect(values.at(-1)?.events.map((event) => event.type)).toEqual([
      'publishDocumentVersion',
      'editDocumentVersion',
      'createDocumentVersion',
    ])
    expect(values.at(-1)?.events[1]).toMatchObject({id: 'tx-mid', parentId: publish.id})
  })

  it('groups fetched and live edits the same way, whenever the store loaded them', async () => {
    const draftId = 'drafts.int-two-panes'
    const backend = createDraftBackend(draftId, snapshots$)
    const createdEvent = createDocumentVersionEvent({
      documentId: 'int-two-panes',
      versionId: draftId,
      versionRevisionId: 'tx-create',
    })

    // One pane is open before the document exists and creates it, with an edit right after.
    const creatorPane = backend.open()
    await vi.waitFor(() => expect(creatorPane.values.at(-1)?.loading).toBe(false))
    backend.commit(createTransaction({id: 'tx-create', documentId: draftId}), [createdEvent])
    await vi.waitFor(() => expect(creatorPane.values.at(-1)?.events).toHaveLength(1))
    backend.commit(
      editTransaction({id: 'tx-edit-1', documentId: draftId, timestamp: minutesAfterBase(1)}),
    )

    // The other pane opens the document afterwards, fetching that edit, and edits it again.
    const otherPane = backend.open()
    await vi.waitFor(() => expect(otherPane.values.at(-1)?.loading).toBe(false))
    backend.commit(
      editTransaction({
        id: 'tx-edit-2',
        documentId: draftId,
        author: 'author-2',
        timestamp: minutesAfterBase(2),
      }),
    )

    // Both edits are within the merge window, so both panes show them as a single edit event.
    const expected = [
      {type: 'editDocumentVersion', id: 'tx-edit-2', transactions: ['tx-edit-2', 'tx-edit-1']},
      {type: 'createDocumentVersion', id: 'tx-create'},
    ]
    await vi.waitFor(() => {
      expect(timeline(creatorPane.values.at(-1)?.events)).toEqual(expected)
      expect(timeline(otherPane.values.at(-1)?.events)).toEqual(expected)
    })
    creatorPane.close()
    otherPane.close()
  })

  it('draft: an edit received live with an actor matches the fetched copy', async () => {
    const draftId = 'drafts.int-listener-actor'
    const actor = 'urn:io.sanity:oauth-client:oc-content-agent'
    const backend = createDraftBackend(draftId, snapshots$)
    const createdEvent = createDocumentVersionEvent({
      documentId: 'int-listener-actor',
      versionId: draftId,
      versionRevisionId: 'tx-create',
    })

    const livePane = backend.open()
    await vi.waitFor(() => expect(livePane.values.at(-1)?.loading).toBe(false))
    backend.commit(createTransaction({id: 'tx-create', documentId: draftId}), [createdEvent])
    await vi.waitFor(() => expect(livePane.values.at(-1)?.events).toHaveLength(1))
    backend.commit(
      editTransaction({
        id: 'tx-edit-1',
        documentId: draftId,
        timestamp: minutesAfterBase(1),
        actor,
      }),
    )

    const fetchedPane = backend.open()
    await vi.waitFor(() => expect(fetchedPane.values.at(-1)?.loading).toBe(false))

    const expected = [{revisionId: 'tx-edit-1', actor}]
    await vi.waitFor(() => {
      expect(attributedEdits(livePane.values.at(-1)?.events)).toEqual(expected)
      expect(attributedEdits(fetchedPane.values.at(-1)?.events)).toEqual(expected)
    })
    livePane.close()
    fetchedPane.close()
  })

  it('never groups edits on both sides of a publish, even within the merge window', async () => {
    const draftId = 'drafts.int-republish'
    const backend = createDraftBackend(draftId, snapshots$)
    const createdEvent = createDocumentVersionEvent({
      documentId: 'int-republish',
      versionId: draftId,
      versionRevisionId: 'tx-create',
    })
    const publishedEvent = publishDocumentVersionEvent({
      documentId: 'int-republish',
      versionId: draftId,
      versionRevisionId: 'tx-edit-2',
      revisionId: 'tx-publish',
      timestamp: minutesAfterBase(3),
    })
    const recreatedEvent = createDocumentVersionEvent({
      documentId: 'int-republish',
      versionId: draftId,
      versionRevisionId: 'tx-recreate',
      timestamp: minutesAfterBase(4),
    })

    backend.commit(createTransaction({id: 'tx-create', documentId: draftId}), [createdEvent])
    backend.commit(
      editTransaction({id: 'tx-edit-1', documentId: draftId, timestamp: minutesAfterBase(1)}),
    )
    const pane = backend.open()
    await vi.waitFor(() => expect(pane.values.at(-1)?.loading).toBe(false))
    backend.commit(
      editTransaction({id: 'tx-edit-2', documentId: draftId, timestamp: minutesAfterBase(2)}),
    )

    // Publishing deletes the draft, and the next edit creates it again.
    backend.commit(
      deleteTransaction({id: 'tx-publish', documentId: draftId, timestamp: minutesAfterBase(3)}),
      [publishedEvent, createdEvent],
    )
    await vi.waitFor(() => expect(pane.values.at(-1)?.events).toHaveLength(3))
    backend.commit(
      createTransaction({id: 'tx-recreate', documentId: draftId, timestamp: minutesAfterBase(4)}),
      [recreatedEvent, publishedEvent, createdEvent],
    )
    await vi.waitFor(() => expect(pane.values.at(-1)?.events).toHaveLength(4))
    backend.commit(
      editTransaction({id: 'tx-edit-3', documentId: draftId, timestamp: minutesAfterBase(5)}),
    )

    await vi.waitFor(() =>
      expect(timeline(pane.values.at(-1)?.events)).toEqual([
        {type: 'editDocumentVersion', id: 'tx-edit-3', transactions: ['tx-edit-3']},
        {type: 'createDocumentVersion', id: 'tx-recreate'},
        {type: 'publishDocumentVersion', id: 'tx-edit-2'},
        {type: 'editDocumentVersion', id: 'tx-edit-1', transactions: ['tx-edit-1']},
        {type: 'createDocumentVersion', id: 'tx-create'},
      ]),
    )
    pane.close()
  })
})
