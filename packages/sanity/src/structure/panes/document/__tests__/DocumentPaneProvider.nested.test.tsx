import {type SanityClient} from '@sanity/client'
import {render, screen} from '@testing-library/react'
import {userEvent} from '@testing-library/user-event'
import {type ComponentType, type ReactNode} from 'react'
import {of} from 'rxjs'
import {defineConfig, defineField, defineType} from 'sanity'
import {PaneRouterContext, StructureToolContext} from 'sanity/_singletons'
import {afterEach, beforeAll, beforeEach, describe, expect, it, vi} from 'vitest'

import {createMockSanityClient} from '../../../../../test/mocks/mockSanityClient'
import {createTestProvider} from '../../../../../test/testUtils/TestProvider'
import {useDocumentVersions} from '../../../../core/releases/hooks/useDocumentVersions'
import {type EventsStore} from '../../../../core/store/events/types'
import {useEventsStore} from '../../../../core/store/events/useEventsStore'
import {administrator} from '../../../../core/store/grants/debug/exampleGrants'
import {type PaneRouterContextValue} from '../../../components/paneRouter/types'
import {DocumentPaneProvider} from '../../../publicComponents.lazy'
import {type StructureToolContextValue} from '../../../types'
import {type DocumentPaneProviderProps} from '../types'
import {useDocumentPane} from '../useDocumentPane'

vi.mock('../../../../core/releases/hooks/useDocumentVersions', async (importOriginal) => ({
  ...(await importOriginal()),
  useDocumentVersions: vi.fn(),
}))
vi.mock('../../../../core/store/events/useEventsStore', () => ({useEventsStore: vi.fn()}))

const mockUseDocumentVersions = vi.mocked(useDocumentVersions)
const mockUseEventsStore = vi.mocked(useEventsStore)

const config = defineConfig({
  projectId: 'test',
  dataset: 'test',
  schema: {
    types: [
      defineType({
        name: 'article',
        type: 'document',
        fields: [defineField({name: 'title', type: 'string'})],
      }),
    ],
  },
})

const STRUCTURE_TOOL = {
  features: {
    backButton: true,
    resizablePanes: true,
    reviewChanges: true,
    splitPanes: true,
    splitViews: true,
  },
} as StructureToolContextValue

let TestProvider: ComponentType<{children?: ReactNode}>

beforeAll(async () => {
  // The permission checks behind the form's `readOnly` state read the dataset ACL.
  const client = createMockSanityClient({requests: {'/acl': administrator}})
  TestProvider = await createTestProvider({client: client as unknown as SanityClient, config})
})

beforeEach(() => {
  mockUseDocumentVersions.mockReturnValue({data: [], versions: [], loading: false})
  mockUseEventsStore.mockReturnValue(eventsStore())
})

afterEach(() => {
  vi.clearAllMocks()
})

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

function paneRouter(
  params: Record<string, string | undefined>,
  closeCurrent: () => void,
): PaneRouterContextValue {
  return {
    index: 0,
    groupIndex: 0,
    siblingIndex: 0,
    payload: undefined,
    params,
    hasGroupSiblings: false,
    groupLength: 1,
    routerPanesState: [],
    ChildLink: ({children}) => <>{children}</>,
    ReferenceChildLink: ({children}) => <>{children}</>,
    handleEditReference: () => {},
    ParameterizedLink: () => null,
    replaceCurrent: () => {},
    closeCurrent,
    closeCurrentAndAfter: () => {},
    duplicateCurrent: () => {},
    setView: () => {},
    setParams: () => {},
    setPayload: () => {},
    createPathWithParams: () => '',
    navigateIntent: () => {},
  }
}

const NESTED_PANE: DocumentPaneProviderProps = {
  paneKey: 'nested-document-pane',
  index: 1,
  itemId: 'nested-doc',
  pane: {
    id: 'nested-doc',
    type: 'document',
    title: 'Nested article',
    options: {id: 'nested-doc', type: 'article'},
    views: [
      {id: 'editor', type: 'form', title: 'Editor'},
      {id: 'preview', type: 'form', title: 'Preview'},
    ],
  },
}

function NestedDocumentProbe() {
  const {activeViewId, documentId, host, onPaneClose, paneKey} = useDocumentPane()

  return (
    <div>
      <output data-testid="document-id">{documentId}</output>
      <output data-testid="pane-key">{paneKey}</output>
      <output data-testid="active-view">{activeViewId}</output>
      <output data-testid="back-button">{String(host.features.backButton)}</output>
      <button onClick={onPaneClose} type="button">
        Close
      </button>
    </div>
  )
}

// A plugin renders a document inside another pane: it wraps the exported `DocumentPaneProvider` in
// a `PaneRouterContext.Provider` that overrides the pane's params.
describe('the exported DocumentPaneProvider nested inside another pane', () => {
  function renderNested() {
    const outerCloseCurrent = vi.fn()
    const nestedCloseCurrent = vi.fn()

    render(
      <TestProvider>
        <StructureToolContext value={STRUCTURE_TOOL}>
          <PaneRouterContext.Provider value={paneRouter({view: 'editor'}, outerCloseCurrent)}>
            <PaneRouterContext.Provider value={paneRouter({view: 'preview'}, nestedCloseCurrent)}>
              <DocumentPaneProvider {...NESTED_PANE}>
                <NestedDocumentProbe />
              </DocumentPaneProvider>
            </PaneRouterContext.Provider>
          </PaneRouterContext.Provider>
        </StructureToolContext>
      </TestProvider>,
    )

    return {nestedCloseCurrent, outerCloseCurrent}
  }

  it('edits the nested document with the params of the overriding pane router', () => {
    renderNested()

    expect(screen.getByTestId('document-id')).toHaveTextContent('nested-doc')
    expect(screen.getByTestId('pane-key')).toHaveTextContent('nested-document-pane')
    expect(screen.getByTestId('active-view')).toHaveTextContent('preview')
  })

  it('gets the host from the Structure tool around it', () => {
    renderNested()

    expect(screen.getByTestId('back-button')).toHaveTextContent('true')
  })

  it('closes the nested pane, not the pane around it', async () => {
    const {nestedCloseCurrent, outerCloseCurrent} = renderNested()

    await userEvent.click(screen.getByRole('button', {name: 'Close'}))

    expect(nestedCloseCurrent).toHaveBeenCalledTimes(1)
    expect(outerCloseCurrent).not.toHaveBeenCalled()
  })
})
