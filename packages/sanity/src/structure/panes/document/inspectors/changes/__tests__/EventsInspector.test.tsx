import {defineField, defineType, type ObjectSchemaType, type SanityDocument} from '@sanity/types'
import {render, screen} from '@testing-library/react'
import {of} from 'rxjs'
import {UserColorManagerContext} from 'sanity/_singletons'
import {beforeAll, beforeEach, describe, expect, it, vi} from 'vitest'

import {createTestProvider} from '../../../../../../../test/testUtils/TestProvider'
import {createSchema} from '../../../../../../core/schema/createSchema'
import {
  createDocumentVersionEvent,
  editDocumentVersionEvent,
  minutesAfterBase,
  publishDocumentVersionEvent,
} from '../../../../../../core/store/events/__fixtures__/events.fixture'
import {type EventsStore} from '../../../../../../core/store/events/types'
import {createUserColorManager} from '../../../../../../core/user-color/manager'
import {type DocumentPaneContextValue} from '../../../DocumentPaneContext'
import type * as EventsTimelineMenuModule from '../../../timeline/events/EventsTimelineMenu'
import {EventsInspector} from '../EventsInspector'

const mockPaneParams = vi.hoisted(() => ({
  current: {} as Record<string, string | undefined>,
}))
const mockDocumentPane = vi.hoisted(() => ({
  current: {} as Partial<DocumentPaneContextValue>,
}))
const mockEventsStore = vi.hoisted(() => ({
  current: {} as Partial<EventsStore>,
}))
const mockPerspective = vi.hoisted(() => ({
  current: {
    selectedPerspective: 'drafts' as unknown,
    selectedPerspectiveName: undefined as string | undefined,
    selectedReleaseId: undefined as string | undefined,
  },
}))
const mockEditState = vi.hoisted(() => ({
  current: {
    draft: null as SanityDocument | null,
    published: null as SanityDocument | null,
    version: null as SanityDocument | null,
    ready: true,
    id: 'doc-1',
    type: 'article',
    transactionSyncLock: null,
    liveEdit: false,
    liveEditSchemaType: false,
    release: undefined,
    scopeId: undefined,
  },
}))

vi.mock('../../../../../components/paneRouter/usePaneRouter', () => ({
  usePaneRouter: () => ({params: mockPaneParams.current, setParams: vi.fn()}),
}))

vi.mock('../../../useDocumentPane', () => ({
  useDocumentPane: () => mockDocumentPane.current,
}))

const mockSinceMenuEvents = vi.hoisted(() => ({current: [] as {id: string}[][]}))

vi.mock('../../../timeline/events/EventsTimelineMenu', async (importOriginal) => {
  const actual = await importOriginal<typeof EventsTimelineMenuModule>()
  return {
    ...actual,
    EventsTimelineMenu: (props: Parameters<typeof actual.EventsTimelineMenu>[0]) => {
      if (props.mode === 'since') mockSinceMenuEvents.current.push(props.events)
      return <actual.EventsTimelineMenu {...props} />
    },
  }
})

vi.mock('../../../../../../core/store/events/EventsProvider', () => ({
  useEvents: () => mockEventsStore.current,
}))

vi.mock('../../../../../../core/hooks/useEditState', () => ({
  useEditState: () => mockEditState.current,
}))

vi.mock('sanity', async (importOriginal) => {
  const actual = await importOriginal<Record<string, unknown>>()
  return {
    ...actual,
    usePerspective: () => mockPerspective.current,
  }
})

const articleType = defineType({
  name: 'article',
  type: 'document',
  fields: [
    defineField({name: 'title', type: 'string'}),
    defineField({name: 'body', type: 'string'}),
  ],
})

const schema = createSchema({
  name: 'test',
  types: [articleType],
})

const articleSchemaType = schema.get('article') as ObjectSchemaType

const publishedDoc: SanityDocument = {
  _id: 'doc-1',
  _type: 'article',
  _rev: 'pub-rev-1',
  _createdAt: '2026-01-01T00:00:00Z',
  _updatedAt: '2026-01-02T00:00:00Z',
  title: 'Published title',
  body: 'Original body',
}

const draftDoc: SanityDocument = {
  _id: 'drafts.doc-1',
  _type: 'article',
  _rev: 'draft-rev-1',
  _createdAt: '2026-01-01T00:00:00Z',
  _updatedAt: '2026-01-03T00:00:00Z',
  title: 'Updated draft title',
  body: 'Original body',
}

let wrapper: React.ComponentType<{children: React.ReactNode}>

beforeAll(async () => {
  const BaseProvider = await createTestProvider({
    config: {
      name: 'default',
      projectId: 'test',
      dataset: 'test',
      schema: {types: [articleType]},
    },
  })
  const userColorManager = createUserColorManager({scheme: 'light'})
  wrapper = function TestWrapper({children}: {children: React.ReactNode}) {
    return (
      <BaseProvider>
        <UserColorManagerContext.Provider value={userColorManager}>
          {children}
        </UserColorManagerContext.Provider>
      </BaseProvider>
    )
  }
})

beforeEach(() => {
  vi.clearAllMocks()
  mockPaneParams.current = {since: '@lastPublished'}
  mockPerspective.current = {
    selectedPerspective: 'drafts',
    selectedPerspectiveName: undefined,
    selectedReleaseId: undefined,
  }
  mockEditState.current = {
    draft: draftDoc,
    published: publishedDoc,
    version: null,
    ready: true,
    id: 'doc-1',
    type: 'article',
    transactionSyncLock: null,
    liveEdit: false,
    liveEditSchemaType: false,
    release: undefined,
    scopeId: undefined,
  }
  mockDocumentPane.current = {
    documentId: 'doc-1',
    documentType: 'article',
    schemaType: articleSchemaType,
    editState: mockEditState.current,
    displayed: draftDoc,
    value: draftDoc,
    timelineError: null,
    formState: {readOnly: false} as DocumentPaneContextValue['formState'],
    targetDocumentState: {status: 'resolving'},
    setTimelineRange: vi.fn(),
  }
  mockEventsStore.current = {
    events: [],
    nextCursor: null,
    loading: false,
    error: null,
    revision: null,
    sinceRevision: null,
    findRangeForRevision: vi.fn((): [string | null, string | null] => [null, null]),
    findRangeForSince: vi.fn((nextSince: string): [string | null, string | null] => [
      nextSince,
      null,
    ]),
    loadMoreEvents: vi.fn(),
    expandEvent: vi.fn(async () => {}),
    getChangesList: () => of({diff: null, loading: false, error: null}),
    getDocumentAtRevision: () => of(null),
    lastNonDeletedRevId: null,
  }
})

describe('EventsInspector', () => {
  it('compares draft against published when no publish event exists in draft history', async () => {
    const createEvent = createDocumentVersionEvent({
      id: 'draft-rev-1',
      versionRevisionId: 'draft-rev-1',
      timestamp: minutesAfterBase(10),
    })

    mockEventsStore.current = {
      ...mockEventsStore.current,
      events: [createEvent],
      revision: null,
      // resolveSinceId fell back to createEvent when no publishDocumentVersion existed
      sinceRevision: {revisionId: 'draft-rev-1', loading: false, document: draftDoc},
    }

    render(<EventsInspector showChanges />, {wrapper})

    // Should render the diff between published and draft instead of "Same revision selected"
    expect(await screen.findByText('Published')).toBeInTheDocument()
    expect(screen.getByText('Updated draft')).toBeInTheDocument()
    expect(screen.queryByText('Same revision selected')).not.toBeInTheDocument()
    // "From" button should show Published and remain enabled
    const menuButtons = screen.getAllByTestId('timeline-menu-open-button')
    expect(menuButtons[0].textContent).toMatch(/Published/)
    expect(menuButtons[0]).not.toBeDisabled()
  })

  it('compares draft against published instead of draft creation when edits exist without a publish event', async () => {
    const createEvent = createDocumentVersionEvent({
      id: 'draft-rev-1',
      versionRevisionId: 'draft-rev-1',
      timestamp: minutesAfterBase(10),
    })
    const editEvent = editDocumentVersionEvent({
      id: 'draft-rev-2',
      revisionId: 'draft-rev-2',
      timestamp: minutesAfterBase(20),
    })

    mockEventsStore.current = {
      ...mockEventsStore.current,
      events: [editEvent, createEvent],
      revision: null,
      sinceRevision: {revisionId: 'draft-rev-1', loading: false, document: draftDoc},
    }

    render(<EventsInspector showChanges />, {wrapper})

    expect(await screen.findByText('Published')).toBeInTheDocument()
    expect(screen.getByText('Updated draft')).toBeInTheDocument()
    const menuButtons = screen.getAllByTestId('timeline-menu-open-button')
    expect(menuButtons[0].textContent).toMatch(/Published/)
  })

  it('keeps showing Same revision selected when no published version exists', () => {
    const createEvent = createDocumentVersionEvent({
      id: 'draft-rev-1',
      versionRevisionId: 'draft-rev-1',
      timestamp: minutesAfterBase(10),
    })

    mockEditState.current = {...mockEditState.current, published: null}
    mockDocumentPane.current = {
      ...mockDocumentPane.current,
      editState: mockEditState.current,
    }
    mockEventsStore.current = {
      ...mockEventsStore.current,
      events: [createEvent],
      revision: null,
      sinceRevision: {revisionId: 'draft-rev-1', loading: false, document: draftDoc},
    }

    render(<EventsInspector showChanges />, {wrapper})

    expect(screen.getByText('Same revision selected')).toBeInTheDocument()
  })

  it('uses the events store diff when a publish event exists in draft history', () => {
    const publishEvent = publishDocumentVersionEvent({
      id: 'pub-rev-1',
      revisionId: 'pub-rev-1',
      versionRevisionId: 'pub-rev-1',
      timestamp: minutesAfterBase(5),
    })
    const createEvent = createDocumentVersionEvent({
      id: 'draft-rev-1',
      versionRevisionId: 'draft-rev-1',
      timestamp: minutesAfterBase(10),
    })

    mockEventsStore.current = {
      ...mockEventsStore.current,
      events: [createEvent, publishEvent],
      revision: null,
      sinceRevision: {revisionId: 'pub-rev-1', loading: false, document: publishedDoc},
      // Returns null diff to verify we didn't bypass the events store
      getChangesList: () => of({diff: null, loading: false, error: null}),
    }

    render(<EventsInspector showChanges />, {wrapper})

    expect(screen.queryByText('Same revision selected')).not.toBeInTheDocument()
    // Did not fall back to publishedComparisonBase diff
    expect(screen.queryByText('Updated draft')).not.toBeInTheDocument()
  })

  it('does not offer the published fallback in From while an older revision is selected', () => {
    const createEvent = createDocumentVersionEvent({
      id: 'draft-rev-1',
      versionRevisionId: 'draft-rev-1',
      timestamp: minutesAfterBase(10),
    })
    const editEvent = editDocumentVersionEvent({
      id: 'draft-rev-2',
      revisionId: 'draft-rev-2',
      timestamp: minutesAfterBase(20),
    })

    mockEventsStore.current = {
      ...mockEventsStore.current,
      events: [editEvent, createEvent],
      revision: {revisionId: 'draft-rev-1', loading: false, document: draftDoc},
      sinceRevision: null,
    }
    mockSinceMenuEvents.current = []

    render(<EventsInspector showChanges />, {wrapper})

    const lastSinceMenuEvents = mockSinceMenuEvents.current.at(-1) ?? []
    expect(lastSinceMenuEvents.map((event) => event.id)).not.toContain('@lastPublished')
  })

  it('respects an explicit since revision instead of forcing the published fallback', () => {
    const createEvent = createDocumentVersionEvent({
      id: 'draft-rev-1',
      versionRevisionId: 'draft-rev-1',
      timestamp: minutesAfterBase(10),
    })
    const editEvent = editDocumentVersionEvent({
      id: 'draft-rev-2',
      revisionId: 'draft-rev-2',
      timestamp: minutesAfterBase(20),
    })

    mockPaneParams.current = {since: 'draft-rev-1'}
    mockEventsStore.current = {
      ...mockEventsStore.current,
      events: [editEvent, createEvent],
      revision: null,
      sinceRevision: {revisionId: 'draft-rev-1', loading: false, document: draftDoc},
      getChangesList: () => of({diff: null, loading: false, error: null}),
    }

    render(<EventsInspector showChanges />, {wrapper})

    // Uses the explicit draft-rev-1 since event rather than the published fallback
    expect(screen.queryByText('Published')).not.toBeInTheDocument()
    const menuButtons = screen.getAllByTestId('timeline-menu-open-button')
    expect(menuButtons[0].textContent).toMatch(/Draft created/)
  })
})
