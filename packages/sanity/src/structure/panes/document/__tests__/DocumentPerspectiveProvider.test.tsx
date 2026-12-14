import {render, renderHook, screen} from '@testing-library/react'
import noop from 'lodash-es/noop.js'
import {type ComponentType, type ReactNode} from 'react'
import {of} from 'rxjs'
import {
  defineConfig,
  defineField,
  defineType,
  type PerspectiveContextValue,
  usePerspective,
} from 'sanity'
import {CopyPasteContext, PaneRouterContext, PerspectiveContext} from 'sanity/_singletons'
import {route, RouterProvider, type RouterState} from 'sanity/router'
import {afterEach, beforeAll, beforeEach, describe, expect, it, vi} from 'vitest'

import {createTestProvider} from '../../../../../test/testUtils/TestProvider'
import {
  activeCardinalityOneRelease,
  archivedScheduledRelease,
} from '../../../../core/releases/__fixtures__/release.fixture'
import {useDocumentVersions} from '../../../../core/releases/hooks/useDocumentVersions'
import {type EventsStore} from '../../../../core/store/events/types'
import {useEventsStore} from '../../../../core/store/events/useEventsStore'
import {perspectiveContextValueMock} from '../../../__mocks__/usePerspective.mock'
import {type PaneRouterContextValue} from '../../../components/paneRouter/types'
import {DocumentPaneProviderWrapper} from '../DocumentPaneProviderWrapper'
import {DocumentPerspectiveProvider} from '../DocumentPerspectiveProvider'
import {type DocumentPaneProviderProps} from '../types'
import {useDocumentHistory} from '../useDocumentHistory'

vi.mock('../../../../core/releases/hooks/useDocumentVersions', async (importOriginal) => ({
  ...(await importOriginal()),
  useDocumentVersions: vi.fn(),
}))
vi.mock('../../../../core/store/events/useEventsStore', () => ({useEventsStore: vi.fn()}))
// The pane's form state needs the whole document store. The wrapper tests only need the perspective
// the pane renders in, and the copy and paste context the pane reads.
vi.mock('../DocumentPaneProvider', async () => {
  const {usePerspective: usePanePerspective} = await import('sanity')
  const {useCopyPaste} = await import('../../../../core/studio/copyPaste/CopyPasteProvider')
  return {
    DocumentPaneProvider: function DocumentPaneProvider() {
      useCopyPaste()
      const {selectedPerspectiveName} = usePanePerspective()
      return <output data-testid="pane-perspective">{selectedPerspectiveName ?? 'drafts'}</output>
    },
  }
})

const mockUseDocumentVersions = vi.mocked(useDocumentVersions)
const mockUseEventsStore = vi.mocked(useEventsStore)

const SCHEDULED_DRAFT = activeCardinalityOneRelease.name
const HISTORY_VERSION = archivedScheduledRelease.name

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
      defineType({
        name: 'liveArticle',
        type: 'document',
        liveEdit: true,
        fields: [defineField({name: 'title', type: 'string'})],
      }),
    ],
  },
})

let TestProvider: ComponentType<{children?: ReactNode}>

beforeAll(async () => {
  TestProvider = await createTestProvider({config})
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

function paneRouter(params: Record<string, string | undefined>): PaneRouterContextValue {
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
    closeCurrent: () => {},
    closeCurrentAndAfter: () => {},
    duplicateCurrent: () => {},
    setView: () => {},
    setParams: () => {},
    setPayload: () => {},
    createPathWithParams: () => '',
    navigateIntent: () => {},
  }
}

interface PaneOptions {
  params: Record<string, string | undefined>
  variant?: string
  outerPerspective?: Partial<PerspectiveContextValue>
  /** Wraps the children in the provider under test, to read the perspective it exposes. */
  documentPerspective?: boolean
  /** Hides the test provider's copy and paste context, as for a consumer that renders none. */
  withoutCopyPaste?: boolean
}

function perspectiveAround(overrides: Partial<PerspectiveContextValue>): PerspectiveContextValue {
  return {...perspectiveContextValueMock, ...overrides}
}

function paneWrapper({
  params,
  variant,
  outerPerspective = {},
  documentPerspective,
  withoutCopyPaste,
}: PaneOptions) {
  const router = route.create('/', [route.intents('/intent')])
  const routerState: RouterState = {_searchParams: variant ? [['variant', variant]] : []}
  const perspective = perspectiveAround(outerPerspective)
  const paneRouterValue = paneRouter(params)

  return function PaneWrapper({children}: {children: ReactNode}) {
    const content = documentPerspective ? (
      <DocumentPerspectiveProvider documentId="doc-1">{children}</DocumentPerspectiveProvider>
    ) : (
      children
    )
    return (
      <TestProvider>
        <RouterProvider router={router} state={routerState} onNavigate={noop}>
          <PerspectiveContext.Provider value={perspective}>
            <PaneRouterContext.Provider value={paneRouterValue}>
              {withoutCopyPaste ? (
                <CopyPasteContext.Provider value={null}>{content}</CopyPasteContext.Provider>
              ) : (
                content
              )}
            </PaneRouterContext.Provider>
          </PerspectiveContext.Provider>
        </RouterProvider>
      </TestProvider>
    )
  }
}

function renderPerspective(options: PaneOptions) {
  return renderHook(() => usePerspective(), {
    wrapper: paneWrapper({...options, documentPerspective: true}),
  })
}

describe('the perspective of a document pane', () => {
  it('is the perspective around the pane without either param', () => {
    const {result} = renderPerspective({params: {}})

    expect(result.current.selectedPerspectiveName).toBeUndefined()
  })

  it('is the scheduled draft of the `scheduledDraft` param', () => {
    const {result} = renderPerspective({params: {scheduledDraft: SCHEDULED_DRAFT}})

    expect(result.current.selectedPerspectiveName).toBe(SCHEDULED_DRAFT)
  })

  it('is the release of the `historyVersion` param', () => {
    const {result} = renderPerspective({params: {historyVersion: HISTORY_VERSION}})

    expect(result.current.selectedPerspectiveName).toBe(HISTORY_VERSION)
  })

  it('is the `historyVersion` release when both params are set', () => {
    const {result} = renderPerspective({
      params: {scheduledDraft: SCHEDULED_DRAFT, historyVersion: HISTORY_VERSION},
    })

    expect(result.current.selectedPerspectiveName).toBe(HISTORY_VERSION)
  })

  it('keeps the selected variant and excluded perspectives for a scheduled draft', () => {
    const {result} = renderPerspective({
      params: {scheduledDraft: SCHEDULED_DRAFT},
      variant: 'alpha-audience',
      outerPerspective: {excludedPerspectives: ['drafts']},
    })

    expect(result.current.selectedVariantNames).toEqual(['alpha-audience'])
    expect(result.current.excludedPerspectives).toEqual(['drafts'])
  })

  it('drops the selected variant and excluded perspectives for a history version', () => {
    const {result} = renderPerspective({
      params: {historyVersion: HISTORY_VERSION},
      variant: 'alpha-audience',
      outerPerspective: {excludedPerspectives: ['drafts']},
    })

    expect(result.current.selectedVariantNames).toEqual([])
    expect(result.current.excludedPerspectives).toEqual([])
  })
})

const PANE: DocumentPaneProviderProps = {
  paneKey: 'document-pane',
  index: 0,
  itemId: 'doc-1',
  pane: {id: 'doc-1', type: 'document', title: 'Article', options: {id: 'doc-1', type: 'article'}},
}

function renderPane(
  params: Record<string, string | undefined>,
  options: Pick<PaneOptions, 'withoutCopyPaste'> = {},
) {
  render(<DocumentPaneProviderWrapper {...PANE} />, {wrapper: paneWrapper({params, ...options})})
}

function panePerspective() {
  return screen.getByTestId('pane-perspective').textContent
}

// `DocumentPaneProvider` loads the pane's events with `useDocumentHistory`, so the perspective it
// renders in decides which document they load for.
describe('the perspective a document pane renders in', () => {
  it('is the perspective around the pane without either param', () => {
    renderPane({})

    expect(panePerspective()).toBe('drafts')
  })

  it('is the scheduled draft of the `scheduledDraft` param', () => {
    renderPane({scheduledDraft: SCHEDULED_DRAFT})

    expect(panePerspective()).toBe(SCHEDULED_DRAFT)
  })

  it('is the release of the `historyVersion` param', () => {
    renderPane({historyVersion: HISTORY_VERSION})

    expect(panePerspective()).toBe(HISTORY_VERSION)
  })

  it('is the `historyVersion` release when both params are set', () => {
    renderPane({scheduledDraft: SCHEDULED_DRAFT, historyVersion: HISTORY_VERSION})

    expect(panePerspective()).toBe(HISTORY_VERSION)
  })
})

describe('a document pane rendered through the public provider', () => {
  it('provides copy and paste without a `CopyPasteProvider` around it', () => {
    renderPane({}, {withoutCopyPaste: true})

    expect(panePerspective()).toBe('drafts')
  })
})

function renderHistory(documentType: string, params: Record<string, string | undefined>) {
  renderHook(() => useDocumentHistory({documentId: 'doc-1', documentType, params}), {
    wrapper: paneWrapper({params, documentPerspective: true}),
  })
}

function eventsDocumentId() {
  return mockUseEventsStore.mock.lastCall?.[0].documentId
}

describe('the events of a document pane', () => {
  it('load for the draft without either param', () => {
    renderHistory('article', {})

    expect(eventsDocumentId()).toBe('drafts.doc-1')
  })

  it('load for the published document of a live-edit type without either param', () => {
    renderHistory('liveArticle', {})

    expect(eventsDocumentId()).toBe('doc-1')
  })

  it('load for the scheduled draft of the `scheduledDraft` param', () => {
    renderHistory('article', {scheduledDraft: SCHEDULED_DRAFT})

    expect(eventsDocumentId()).toBe(`versions.${SCHEDULED_DRAFT}.doc-1`)
  })

  // The releases store is empty here, so this also covers a link opened before releases load, or
  // to a release that is not in the archived list.
  it('load for the version in the `historyVersion` release, whether or not the release is known', () => {
    renderHistory('article', {historyVersion: HISTORY_VERSION})

    expect(eventsDocumentId()).toBe(`versions.${HISTORY_VERSION}.doc-1`)
  })

  it('load for the version in the `historyVersion` release for a live-edit type', () => {
    renderHistory('liveArticle', {historyVersion: HISTORY_VERSION})

    expect(eventsDocumentId()).toBe(`versions.${HISTORY_VERSION}.doc-1`)
  })

  it('load for the version in the `historyVersion` release when both params are set', () => {
    renderHistory('article', {scheduledDraft: SCHEDULED_DRAFT, historyVersion: HISTORY_VERSION})

    expect(eventsDocumentId()).toBe(`versions.${HISTORY_VERSION}.doc-1`)
  })
})
