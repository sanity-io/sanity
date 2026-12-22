import {renderHook, waitFor} from '@testing-library/react'
import {type ReactNode} from 'react'
import {of} from 'rxjs'
import {defineField, defineType, type PerspectiveContextValue, type SanityDocument} from 'sanity'
import {PerspectiveContext} from 'sanity/_singletons'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'

import {useSchema} from '../../../../core/hooks/useSchema'
import {
  type TargetDocumentState,
  useTargetDocumentState,
} from '../../../../core/hooks/useTargetDocumentState'
import {
  activeASAPRelease,
  archivedScheduledRelease,
} from '../../../../core/releases/__fixtures__/release.fixture'
import {useDocumentVersions} from '../../../../core/releases/hooks/useDocumentVersions'
import {type VersionInfoDocumentStub} from '../../../../core/releases/store/types'
import {createSchema} from '../../../../core/schema/createSchema'
import {useHistoryStore} from '../../../../core/store/datastores'
import {
  deleteDocumentGroupEvent,
  deleteDocumentVersionEvent,
  editDocumentVersionEvent,
} from '../../../../core/store/events/__fixtures__/events.fixture'
import {type EventsStore} from '../../../../core/store/events/types'
import {useEventsStore} from '../../../../core/store/events/useEventsStore'
import {type HistoryStore} from '../../../../core/store/history/createHistoryStore'
import {type SystemVariant} from '../../../../core/variants/types'
import {perspectiveContextValueMock} from '../../../__mocks__/usePerspective.mock'
import {useDocumentHistory} from '../useDocumentHistory'

vi.mock('../../../../core/hooks/useSchema', () => ({useSchema: vi.fn()}))
vi.mock('../../../../core/hooks/useTargetDocumentState', async (importOriginal) => ({
  ...(await importOriginal()),
  useTargetDocumentState: vi.fn(),
}))
vi.mock('../../../../core/releases/hooks/useDocumentVersions', async (importOriginal) => ({
  ...(await importOriginal()),
  useDocumentVersions: vi.fn(),
}))
vi.mock('../../../../core/store/datastores', async (importOriginal) => ({
  ...(await importOriginal()),
  useHistoryStore: vi.fn(),
}))
vi.mock('../../../../core/store/events/useEventsStore', () => ({useEventsStore: vi.fn()}))

const mockUseSchema = vi.mocked(useSchema)
const mockUseTargetDocumentState = vi.mocked(useTargetDocumentState)
const mockUseDocumentVersions = vi.mocked(useDocumentVersions)
const mockUseEventsStore = vi.mocked(useEventsStore)
const getDocumentAtRevision = vi.fn<HistoryStore['getDocumentAtRevision']>()
const historyStore = {getDocumentAtRevision} as Partial<HistoryStore> as HistoryStore

const schema = createSchema({
  name: 'default',
  types: [
    defineType({
      name: 'article',
      type: 'document',
      fields: [defineField({name: 'title', type: 'string'})],
    }),
    defineType({
      name: 'liveArticle',
      type: 'document',
      liveEdit: true,
      fields: [defineField({name: 'title', type: 'string'})],
    }),
  ],
})

const VARIANT: SystemVariant = {
  _id: '_.variants.alpha-audience',
  _type: 'system.variant',
  _createdAt: '2025-01-01T00:00:00Z',
  _updatedAt: '2025-01-01T00:00:00Z',
  _rev: 'rev-alpha',
  conditions: [{_key: 'audience', name: 'audience', value: 'alpha'}],
  priority: 0,
}

const VARIANT_DOCUMENT: VersionInfoDocumentStub = {
  _id: 'versions.scope-alpha.doc-1',
  _rev: 'rev-1',
  _createdAt: '2025-01-01T00:00:00Z',
  _updatedAt: '2025-01-01T00:00:00Z',
  _type: 'article',
  _system: {
    bundleId: 'drafts',
    group: {_ref: 'doc-1', _weak: true},
    variants: [{_ref: VARIANT._id, _key: 'alpha-audience'}],
  },
}

const NO_SIBLINGS = {published: undefined, draft: undefined, version: undefined}

const BASE_TARGET: TargetDocumentState = {
  status: 'ready',
  targetDocument: undefined,
  scopeId: undefined,
  variant: undefined,
  siblings: NO_SIBLINGS,
}

const PUBLISHED_PERSPECTIVE: Partial<PerspectiveContextValue> = {
  selectedPerspectiveName: 'published',
  selectedPerspective: 'published',
  perspectiveStack: ['published'],
  bundle: 'published',
}

const RELEASE_PERSPECTIVE: Partial<PerspectiveContextValue> = {
  selectedPerspectiveName: activeASAPRelease.name,
  selectedReleaseId: activeASAPRelease.name,
  selectedPerspective: activeASAPRelease,
  perspectiveStack: [activeASAPRelease.name, 'drafts'],
  bundle: activeASAPRelease.name,
}

// What `DocumentPerspectiveProvider` opens for a `historyVersion` param: the release is published
// or archived, so it is not among the active releases and the perspective is its plain id.
const HISTORY_VERSION_PERSPECTIVE: Partial<PerspectiveContextValue> = {
  selectedPerspectiveName: archivedScheduledRelease.name,
  selectedPerspective: archivedScheduledRelease.name,
  bundle: archivedScheduledRelease.name,
}

function sanityDocument(id: string): SanityDocument {
  return {_id: id, _type: 'article', _rev: id, _createdAt: '', _updatedAt: ''}
}

function eventsStore(overrides: Partial<EventsStore> = {}): EventsStore {
  return {
    events: [],
    nextCursor: null,
    loading: false,
    error: null,
    revision: null,
    sinceRevision: null,
    findRangeForRevision: () => [null, null],
    findRangeForSince: () => [null, null],
    loadMoreEvents: () => undefined,
    getChangesList: () => of({diff: null, loading: false, error: null}),
    expandEvent: () => Promise.resolve(),
    lastNonDeletedRevId: null,
    getDocumentAtRevision: () => of(null),
    ...overrides,
  }
}

function perspectiveWrapper(value: PerspectiveContextValue) {
  return function PerspectiveWrapper({children}: {children: ReactNode}) {
    return <PerspectiveContext.Provider value={value}>{children}</PerspectiveContext.Provider>
  }
}

function renderDocumentHistory({
  documentType = 'article',
  params = {},
  perspective = {},
}: {
  documentType?: string
  params?: Record<string, string | undefined>
  perspective?: Partial<PerspectiveContextValue>
} = {}) {
  return renderHook(() => useDocumentHistory({documentId: 'doc-1', documentType, params}), {
    wrapper: perspectiveWrapper({...perspectiveContextValueMock, ...perspective}),
  })
}

function eventsDocumentId() {
  return mockUseEventsStore.mock.lastCall?.[0].documentId
}

beforeEach(() => {
  mockUseSchema.mockReturnValue(schema)
  mockUseTargetDocumentState.mockReturnValue(BASE_TARGET)
  mockUseDocumentVersions.mockReturnValue({data: [], versions: [], loading: false})
  mockUseEventsStore.mockReturnValue(eventsStore())
  vi.mocked(useHistoryStore).mockReturnValue(historyStore)
  getDocumentAtRevision.mockResolvedValue(sanityDocument('last-revision'))
})

afterEach(() => {
  vi.clearAllMocks()
})

describe('the document the events are loaded for', () => {
  it('is the draft in the default perspective', () => {
    renderDocumentHistory()

    expect(eventsDocumentId()).toBe('drafts.doc-1')
  })

  it('is the published document in the published perspective', () => {
    renderDocumentHistory({perspective: PUBLISHED_PERSPECTIVE})

    expect(eventsDocumentId()).toBe('doc-1')
  })

  it('is the release version in a release perspective', () => {
    renderDocumentHistory({perspective: RELEASE_PERSPECTIVE})

    expect(eventsDocumentId()).toBe('versions.rASAP.doc-1')
  })

  it('is the published document of a live-edit type in the drafts perspective', () => {
    renderDocumentHistory({documentType: 'liveArticle'})

    expect(eventsDocumentId()).toBe('doc-1')
  })

  it('is the release version in the perspective of a history version', () => {
    renderDocumentHistory({perspective: HISTORY_VERSION_PERSPECTIVE})

    expect(eventsDocumentId()).toBe('versions.rArchived.doc-1')
  })

  it('is the release version of a live-edit type in the perspective of a history version', () => {
    renderDocumentHistory({documentType: 'liveArticle', perspective: HISTORY_VERSION_PERSPECTIVE})

    expect(eventsDocumentId()).toBe('versions.rArchived.doc-1')
  })

  it('is the variant document when the variant target is ready', () => {
    mockUseTargetDocumentState.mockReturnValue({
      status: 'ready',
      targetDocument: VARIANT_DOCUMENT,
      scopeId: 'scope-alpha',
      variant: VARIANT,
      siblings: {...NO_SIBLINGS, draft: VARIANT_DOCUMENT},
    })

    renderDocumentHistory()

    expect(eventsDocumentId()).toBe('versions.scope-alpha.doc-1')
  })

  it('is the id a missing variant will be created at, when it is creatable', () => {
    mockUseTargetDocumentState.mockReturnValue({
      status: 'variant-missing',
      variant: VARIANT,
      bundle: 'drafts',
      siblings: NO_SIBLINGS,
      creatableTarget: {id: 'versions.scope-alpha.doc-1', scopeId: 'scope-alpha'},
    })

    renderDocumentHistory()

    expect(eventsDocumentId()).toBe('versions.scope-alpha.doc-1')
  })

  it('is missing when the variant document is missing and cannot be created', () => {
    mockUseTargetDocumentState.mockReturnValue({
      status: 'variant-missing',
      variant: VARIANT,
      bundle: 'published',
      siblings: NO_SIBLINGS,
    })

    renderDocumentHistory()

    expect(mockUseEventsStore).toHaveBeenLastCalledWith(
      expect.objectContaining({documentId: undefined}),
    )
  })
})

describe('the history store props', () => {
  it('map an older revision from the events store', () => {
    const error = new Error('Could not load the events')
    const store = eventsStore({
      events: [editDocumentVersionEvent({revisionId: 'rev-2'})],
      error,
      revision: {revisionId: 'rev-2', loading: false, document: sanityDocument('revision')},
      sinceRevision: {revisionId: 'rev-0', loading: false, document: sanityDocument('since')},
      lastNonDeletedRevId: 'rev-1',
    })
    mockUseEventsStore.mockReturnValue(store)

    const {result} = renderDocumentHistory({params: {rev: 'rev-2', since: 'rev-0'}})

    expect(mockUseEventsStore).toHaveBeenLastCalledWith({
      documentId: 'drafts.doc-1',
      documentType: 'article',
      rev: 'rev-2',
      since: 'rev-0',
    })
    expect(result.current.eventsStore).toBe(store)
    expect(result.current.historyStore).toEqual({
      error,
      revisionId: 'rev-2',
      onOlderRevision: true,
      revisionDocument: sanityDocument('revision'),
      sinceDocument: sanityDocument('since'),
      ready: true,
      isPristine: false,
      lastNonDeletedRevId: 'rev-1',
    })
  })

  it('are not ready and pristine while the events load', () => {
    mockUseEventsStore.mockReturnValue(eventsStore({loading: true}))

    const {result} = renderDocumentHistory()

    expect(result.current.historyStore).toEqual({
      error: null,
      revisionId: null,
      onOlderRevision: false,
      revisionDocument: null,
      sinceDocument: null,
      ready: false,
      isPristine: true,
      lastNonDeletedRevId: null,
    })
  })

  it('are not on an older revision while the requested revision loads', () => {
    mockUseEventsStore.mockReturnValue(
      eventsStore({revision: {revisionId: 'rev-2', loading: true}}),
    )

    const {result} = renderDocumentHistory({params: {rev: 'rev-2'}})

    expect(result.current.historyStore.onOlderRevision).toBe(false)
  })
})

describe('the last revision document', () => {
  it.each([
    ['its draft was deleted', deleteDocumentVersionEvent()],
    ['the document was deleted', deleteDocumentGroupEvent()],
  ])('is what the restore brings back when %s', async (_, deleteEvent) => {
    mockUseEventsStore.mockReturnValue(eventsStore({events: [deleteEvent]}))

    const {result} = renderDocumentHistory()

    await waitFor(() =>
      expect(result.current.lastRevisionDocument).toEqual(sanityDocument('last-revision')),
    )
    expect(getDocumentAtRevision).toHaveBeenCalledExactlyOnceWith('doc-1', 'lastRevision')
  })

  it('is the revision the events resolve to, when there is one', () => {
    const revision = {document: sanityDocument('revision'), loading: false, revisionId: 'revision'}
    mockUseEventsStore.mockReturnValue(
      eventsStore({events: [editDocumentVersionEvent()], revision}),
    )

    const {result} = renderDocumentHistory()

    expect(result.current.lastRevisionDocument).toEqual(revision.document)
    expect(getDocumentAtRevision).not.toHaveBeenCalled()
  })

  it('is not loaded when only the draft of a published document was discarded', () => {
    mockUseEventsStore.mockReturnValue(eventsStore({events: [deleteDocumentVersionEvent()]}))
    mockUseDocumentVersions.mockReturnValue({
      data: ['doc-1'],
      versions: [{...VARIANT_DOCUMENT, _id: 'doc-1'}],
      loading: false,
    })

    const {result} = renderDocumentHistory()

    expect(result.current.lastRevisionDocument).toBeNull()
    expect(getDocumentAtRevision).not.toHaveBeenCalled()
  })

  it('is not loaded before it is known which versions exist', () => {
    mockUseEventsStore.mockReturnValue(eventsStore({events: [deleteDocumentVersionEvent()]}))
    mockUseDocumentVersions.mockReturnValue({data: [], versions: [], loading: true})

    renderDocumentHistory()

    expect(getDocumentAtRevision).not.toHaveBeenCalled()
  })

  it('is missing when it cannot be loaded', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    getDocumentAtRevision.mockRejectedValue(new Error('Could not load the revision'))
    mockUseEventsStore.mockReturnValue(eventsStore({events: [deleteDocumentVersionEvent()]}))

    const {result} = renderDocumentHistory()

    await waitFor(() => expect(consoleError).toHaveBeenCalled())
    expect(result.current.lastRevisionDocument).toBeNull()
    consoleError.mockRestore()
  })
})
