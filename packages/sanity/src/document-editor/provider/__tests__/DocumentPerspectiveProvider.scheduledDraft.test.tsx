import {renderHook} from '@testing-library/react'
import noop from 'lodash-es/noop.js'
import {type ComponentType, type ReactNode} from 'react'
import {type PerspectiveContextValue, usePerspective} from 'sanity'
import {PaneRouterContext, PerspectiveContext} from 'sanity/_singletons'
import {route, RouterProvider, type RouterState} from 'sanity/router'
import {afterEach, beforeAll, beforeEach, describe, expect, it, vi} from 'vitest'

import {createTestProvider} from '../../../../test/testUtils/TestProvider'
import {perspectiveContextValueMock} from '../../../core/perspective/__mocks__/usePerspective.mock'
import {activeCardinalityOneRelease} from '../../../core/releases/__fixtures__/release.fixture'
import {useDocumentVersions} from '../../../core/releases/hooks/useDocumentVersions'
import {type VersionInfoDocumentStub} from '../../../core/releases/store/types'
import {createMockVariant} from '../../../core/variants/__fixtures__/createMockVariant'
import {type DocumentEditorPaneRouterValue} from '../../hooks/usePaneRouter'
import {DocumentPerspectiveProvider} from '../DocumentPerspectiveProvider'

vi.mock('../../../core/releases/hooks/useDocumentVersions', async (importOriginal) => ({
  ...(await importOriginal()),
  useDocumentVersions: vi.fn(),
}))

const mockUseDocumentVersions = vi.mocked(useDocumentVersions)

const SCHEDULED_DRAFT = activeCardinalityOneRelease.name
const ALPHA_VARIANT = createMockVariant('alpha-audience')

/** The only version of the scheduled draft, of the base document and not of any variant. */
const BASE_SCHEDULED_VERSION: VersionInfoDocumentStub = {
  _id: `versions.${SCHEDULED_DRAFT}.doc-1`,
  _rev: 'rev',
  _createdAt: '2026-01-01T00:00:00.000Z',
  _updatedAt: '2026-01-01T00:00:00.000Z',
  _type: 'article',
  _system: {group: {_ref: 'doc-1', _weak: true}, bundleId: SCHEDULED_DRAFT},
}

let TestProvider: ComponentType<{children?: ReactNode}>

beforeAll(async () => {
  TestProvider = await createTestProvider()
})

beforeEach(() => {
  mockUseDocumentVersions.mockReturnValue({
    data: [BASE_SCHEDULED_VERSION._id],
    versions: [BASE_SCHEDULED_VERSION],
    loading: false,
  })
})

afterEach(() => {
  vi.clearAllMocks()
})

function paneRouter(params: Record<string, string | undefined>): DocumentEditorPaneRouterValue {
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

function renderPerspective(options: {
  params: Record<string, string | undefined>
  outerPerspective?: Partial<PerspectiveContextValue>
}) {
  const router = route.create('/', [route.intents('/intent')])
  const routerState: RouterState = {_searchParams: []}
  const perspective = {...perspectiveContextValueMock, ...options.outerPerspective}
  const paneRouterValue = paneRouter(options.params)

  return renderHook(() => usePerspective(), {
    wrapper: function PaneWrapper({children}: {children: ReactNode}) {
      return (
        <TestProvider>
          <RouterProvider router={router} state={routerState} onNavigate={noop}>
            <PerspectiveContext.Provider value={perspective}>
              <PaneRouterContext.Provider value={paneRouterValue}>
                <DocumentPerspectiveProvider documentId="doc-1">
                  {children}
                </DocumentPerspectiveProvider>
              </PaneRouterContext.Provider>
            </PerspectiveContext.Provider>
          </RouterProvider>
        </TestProvider>
      )
    },
  })
}

const ALPHA_SELECTED: Partial<PerspectiveContextValue> = {
  selectedVariantNames: ['alpha-audience'],
  selectedVariants: [ALPHA_VARIANT],
}

describe('the scheduled draft a document pane opens', () => {
  it('is the `scheduledDraft` param when its version belongs to the selected variant', () => {
    const {result} = renderPerspective({params: {scheduledDraft: SCHEDULED_DRAFT}})

    expect(result.current.selectedPerspectiveName).toBe(SCHEDULED_DRAFT)
  })

  it('is ignored when its version belongs to another variant than the selected one', () => {
    const {result} = renderPerspective({
      params: {scheduledDraft: SCHEDULED_DRAFT},
      outerPerspective: ALPHA_SELECTED,
    })

    expect(result.current.selectedPerspectiveName).toBeUndefined()
  })

  it('is kept while the document versions load', () => {
    mockUseDocumentVersions.mockReturnValue({data: [], versions: [], loading: true})

    const {result} = renderPerspective({
      params: {scheduledDraft: SCHEDULED_DRAFT},
      outerPerspective: ALPHA_SELECTED,
    })

    expect(result.current.selectedPerspectiveName).toBe(SCHEDULED_DRAFT)
  })
})
