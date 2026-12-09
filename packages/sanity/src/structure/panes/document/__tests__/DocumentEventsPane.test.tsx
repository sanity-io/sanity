import {render} from '@testing-library/react'
import {type ComponentType, type ReactNode} from 'react'
import {of} from 'rxjs'
import {defineConfig, defineField, defineType} from 'sanity'
import {PaneRouterContext} from 'sanity/_singletons'
import {afterEach, beforeAll, describe, expect, it, vi} from 'vitest'

import {createTestProvider} from '../../../../../test/testUtils/TestProvider'
import {useDocumentVersions} from '../../../../core/releases/hooks/useDocumentVersions'
import {type VersionInfoDocumentStub} from '../../../../core/releases/store/types'
import {type EventsStore} from '../../../../core/store/events/types'
import {useEventsStore} from '../../../../core/store/events/useEventsStore'
import {getPublishedId, isDraftId} from '../../../../core/util/draftUtils'
import {type PaneRouterContextValue} from '../../../components/paneRouter/types'
import {DocumentEventsPane} from '../DocumentEventsPane'
import {type DocumentPaneProviderProps} from '../types'

vi.mock('../../../../core/releases/hooks/useDocumentVersions', async (importOriginal) => ({
  ...(await importOriginal()),
  useDocumentVersions: vi.fn(),
}))
vi.mock('../../../../core/store/events/useEventsStore', () => ({useEventsStore: vi.fn()}))
// The pane's form state needs the whole document store. These tests are only about which
// document the events load for.
vi.mock('../DocumentPaneProvider', () => ({DocumentPaneProvider: () => null}))

const mockUseDocumentVersions = vi.mocked(useDocumentVersions)
const mockUseEventsStore = vi.mocked(useEventsStore)

const config = defineConfig({
  projectId: 'test',
  dataset: 'test',
  schema: {
    types: [
      defineType({
        name: 'liveArticle',
        type: 'document',
        liveEdit: true,
        fields: [defineField({name: 'title', type: 'string'})],
      }),
    ],
  },
})

const PANE: DocumentPaneProviderProps = {
  paneKey: 'document-pane',
  index: 0,
  itemId: 'doc-1',
  pane: {
    id: 'doc-1',
    type: 'document',
    title: 'Article',
    options: {id: 'doc-1', type: 'liveArticle'},
  },
}

const PANE_ROUTER: PaneRouterContextValue = {
  index: 0,
  groupIndex: 0,
  siblingIndex: 0,
  payload: undefined,
  params: {},
  hasGroupSiblings: false,
  groupLength: 1,
  routerPanesState: [],
  ChildLink: ({children}) => <>{children}</>,
  ReferenceChildLink: ({children}) => <>{children}</>,
  handleEditReference: () => {},
  ParameterizedLink: () => null,
  replaceCurrent: () => {},
  closeCurrent: () => {},
  closeCurrentAndAfter: () => {},
  duplicateCurrent: () => {},
  setView: () => {},
  setParams: () => {},
  setPayload: () => {},
  createPathWithParams: () => '',
  navigateIntent: () => {},
}

let TestProvider: ComponentType<{children?: ReactNode}>

beforeAll(async () => {
  TestProvider = await createTestProvider({config})
})

afterEach(() => {
  vi.clearAllMocks()
})

/** A version stub with the `_system` that `useDocumentVersions` builds for a draft or published id. */
function versionStub(id: string): VersionInfoDocumentStub {
  return {
    _id: id,
    _type: 'liveArticle',
    _rev: `${id}-rev`,
    _createdAt: '2026-01-01T00:00:00Z',
    _updatedAt: '2026-01-01T00:00:00Z',
    _system: {
      bundleId: isDraftId(id) ? 'drafts' : undefined,
      group: {_ref: getPublishedId(id), _weak: true},
    },
  }
}

function eventsStore(): EventsStore {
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
  }
}

function renderPane(versionIds: string[]) {
  const versions = versionIds.map(versionStub)
  mockUseDocumentVersions.mockReturnValue({data: versionIds, versions, loading: false})
  mockUseEventsStore.mockReturnValue(eventsStore())

  render(
    <TestProvider>
      <PaneRouterContext.Provider value={PANE_ROUTER}>
        <DocumentEventsPane {...PANE} />
      </PaneRouterContext.Provider>
    </TestProvider>,
  )
}

function eventsDocumentId() {
  return mockUseEventsStore.mock.lastCall?.[0].documentId
}

describe('the events of a live-edit document in the drafts perspective', () => {
  it('load for the leftover draft the pane shows', () => {
    renderPane(['drafts.doc-1', 'doc-1'])

    expect(eventsDocumentId()).toBe('drafts.doc-1')
  })

  it('load for the published document when there is no draft', () => {
    renderPane(['doc-1'])

    expect(eventsDocumentId()).toBe('doc-1')
  })
})
