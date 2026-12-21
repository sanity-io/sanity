import {PortalProvider} from '@sanity/ui'
import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {type ReactElement, type Ref} from 'react'
import {type PerspectiveContextValue, type ReleaseDocument, type SystemVariant} from 'sanity'
import {DocumentPaneInfoContext, PerspectiveContext} from 'sanity/_singletons'
import {test as baseTest, beforeEach, describe, expect, it, vi} from 'vitest'

import {createTestProvider} from '../../../../../../test/testUtils/TestProvider'
import {documentEditorUsEnglishLocaleBundle} from '../../../../../document-editor/i18n'
import {perspectiveContextValueMock} from '../../../../__mocks__/usePerspective.mock'
import {usePaneRouter} from '../../../../components/paneRouter/usePaneRouter'
import {structureUsEnglishLocaleBundle} from '../../../../i18n'
import {useStructureTool} from '../../../../useStructureTool'
import {mockDocumentEditorHost} from '../../__mocks__/documentEditorHost.mock'
import {DOCUMENT_GROUP_INSPECTOR_NAME} from '../../constants'
import {useDocumentPane} from '../../useDocumentPane'
import {DocumentPanel} from '../DocumentPanel'

vi.mock('../../../../components/pane/usePane', () => ({
  usePane: vi.fn(() => ({collapsed: false})),
}))

vi.mock('../../../../components/pane/usePaneLayout', () => ({
  usePaneLayout: vi.fn(() => ({collapsed: false})),
}))

vi.mock('../../../../components/paneRouter/usePaneRouter', () => ({
  usePaneRouter: vi.fn(() => ({params: {}, groupIndex: 0, routerPanesState: []})),
}))

vi.mock('../../../../useStructureTool', () => ({
  useStructureTool: vi.fn(() => ({features: {resizablePanes: true, splitPanes: true}})),
}))

vi.mock('../../useDocumentPane', () => ({
  useDocumentPane: vi.fn(),
}))

vi.mock('../../../../../document-editor/hooks/useDocumentEditor', async () => {
  const {useDocumentPane: mockedUseDocumentPane} = await import('../../useDocumentPane')
  return {useDocumentEditor: mockedUseDocumentPane}
})

vi.mock('../../../../../document-editor/banners/hasObsoleteDraft', () => ({
  hasObsoleteDraft: vi.fn(() => ({result: false})),
}))

vi.mock('../../../../../document-editor/header/DocumentPanelSubHeader', () => ({
  DocumentPanelSubHeader: () => null,
}))

vi.mock('../../../../../document-editor/footer/statusBar/DocumentStatusBar', () => ({
  DocumentStatusBar: (props: {actionsBoxRef?: Ref<HTMLDivElement>}) => (
    <div data-testid="document-status-bar" ref={props.actionsBoxRef} />
  ),
}))

vi.mock('../../../../../document-editor/hooks/useDocumentTitle', () => ({
  useDocumentTitle: () => ({title: 'Test document'}),
}))

const portalBoundaryCapture = vi.hoisted(() => ({current: null as HTMLElement | null}))

vi.mock('../../../../../document-editor/body/form/FormView', async () => {
  const {useState} = await import('react')
  const {createPortal} = await import('react-dom')
  const {usePortal} = await import('@sanity/ui')
  const {usePortalBoundary} =
    await import('../../../../../core/components/portalBoundary/usePortalBoundary')

  return {
    FormView: function MockFormView() {
      const [count, setCount] = useState(0)
      const portal = usePortal()
      portalBoundaryCapture.current = usePortalBoundary()
      return (
        <div data-testid="document-panel-scroller">
          <button
            type="button"
            data-testid="form-state"
            onClick={() => setCount((value) => value + 1)}
          >
            {count}
          </button>
          {portal.element
            ? createPortal(<div data-testid="fullscreen-pte">fullscreen</div>, portal.element)
            : null}
        </div>
      )
    },
  }
})

// A portal element named by a provider above the document panel.
const ANCESTOR_PORTAL_ELEMENT = vi.hoisted(() => 'test-ancestor-portal')

// Portals by name, as `ConfirmDeleteDialog` in the document group inspector does, and reads the
// pane's banner, as the document group inspector does to step its Create variant down.
vi.mock('../../../../../document-editor/inspectors/DocumentInspectorPanel', async () => {
  const {Portal} = await import('@sanity/ui')
  const {DOCUMENT_PANEL_PORTAL_ELEMENT} = await import('../../../../constants')
  const {usePerspective} = await import('sanity')
  const {useDocumentBanner} =
    await import('../../../../../document-editor/banners/useDocumentBanner')
  const {bannerOffersAddToRelease} =
    await import('../../../../../document-editor/inspectors/documentGroup/bannerOffersAddToRelease')

  function InspectorBanner() {
    const banner = useDocumentBanner()
    const {selectedPerspective} = usePerspective()
    return (
      <output
        data-testid="inspector-banner"
        data-banner-id={banner?.id ?? 'none'}
        data-adds-to-release={String(bannerOffersAddToRelease(banner?.id, selectedPerspective))}
      />
    )
  }

  return {
    DocumentInspectorPanel: () => (
      <aside data-ui="DocumentInspectorPanel">
        Inspector
        <InspectorBanner />
        <Portal __unstable_name={DOCUMENT_PANEL_PORTAL_ELEMENT}>
          <div data-testid="inspector-dialog">Inspector dialog</div>
        </Portal>
        <Portal __unstable_name={ANCESTOR_PORTAL_ELEMENT}>
          <div data-testid="inspector-ancestor-portal-content">Ancestor portal content</div>
        </Portal>
      </aside>
    ),
  }
})

vi.mock('../../../../../core/releases/store/useArchivedReleases', async (importOriginal) => ({
  ...(await importOriginal()),
  useArchivedReleases: vi.fn(() => ({data: []})),
}))
vi.mock('../../../../../core/hooks/useFilteredReleases', async (importOriginal) => ({
  ...(await importOriginal()),
  useFilteredReleases: vi.fn(() => ({currentReleases: [], notCurrentReleases: []})),
}))
vi.mock(
  '../../../../../core/singleDocRelease/hooks/usePausedScheduledDraft',
  async (importOriginal) => ({
    ...(await importOriginal()),
    usePausedScheduledDraft: vi.fn(() => ({isPaused: false})),
  }),
)

const mockUseDocumentPane = vi.mocked(useDocumentPane)
const mockUseStructureTool = vi.mocked(useStructureTool)
const mockUsePaneRouter = vi.mocked(usePaneRouter)

const publishedPerspectiveContextValue = {
  ...perspectiveContextValueMock,
  selectedPerspective: 'published' as const,
}

const splitPanesFeatures = {resizablePanes: true, splitPanes: true}
const collapsedLayoutFeatures = {resizablePanes: false, splitPanes: false}

const host = mockDocumentEditorHost()

function documentPaneValue() {
  return {
    activeViewId: 'form',
    host,
    displayed: {_id: 'doc-1', _type: 'simpleBlock'},
    documentId: 'doc-1',
    editState: {ready: true, draft: null, published: null, version: undefined},
    inspector: {name: 'sanity/comments', component: () => null},
    value: {_id: 'doc-1', _type: 'simpleBlock', _createdAt: '2020-01-01T00:00:00Z'},
    views: [{id: 'form', type: 'form'}],
    ready: true,
    schemaType: {name: 'simpleBlock'},
    permissions: {granted: true},
    isPermissionsLoading: true,
    targetDocumentState: {status: 'ready', targetDocument: {_id: 'doc-1'}},
  } as unknown as ReturnType<typeof useDocumentPane>
}

// The footer and the usual banners read the pane's info context, as they do inside a document pane
function renderDocumentPanel(setActionsBoxElement = vi.fn(), paneInfo: object = {host}) {
  return (
    <DocumentPaneInfoContext.Provider value={paneInfo as never}>
      <DocumentPanel
        headerHeight={0}
        rootElement={null}
        setActionsBoxElement={setActionsBoxElement}
      />
    </DocumentPaneInfoContext.Provider>
  )
}

async function renderPanel(ui: ReactElement = renderDocumentPanel()) {
  mockUseDocumentPane.mockReturnValue(documentPaneValue())
  const wrapper = await createTestProvider({
    resources: [structureUsEnglishLocaleBundle, documentEditorUsEnglishLocaleBundle],
  })
  return render(ui, {wrapper})
}

describe('DocumentPanel form persistence', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUseStructureTool.mockReturnValue({
      features: splitPanesFeatures,
    } as ReturnType<typeof useStructureTool>)
  })

  it('keeps the form mounted when an inspector takes over a collapsed layout', async () => {
    const {rerender} = await renderPanel()

    await userEvent.click(screen.getByTestId('form-state'))
    expect(screen.getByTestId('form-state')).toHaveTextContent('1')
    expect(screen.getByTestId('document-panel-form-view')).toBeVisible()

    mockUseStructureTool.mockReturnValue({
      features: collapsedLayoutFeatures,
    } as ReturnType<typeof useStructureTool>)
    rerender(renderDocumentPanel())

    const formView = screen.getByTestId('document-panel-form-view')
    expect(formView).not.toBeVisible()
    expect(formView).toHaveAttribute('hidden')
    expect(screen.getByTestId('form-state')).toHaveTextContent('1')
    expect(screen.getByText('Inspector')).toBeVisible()

    const fullscreenPte = screen.getByTestId('fullscreen-pte')
    expect(formView).toContainElement(fullscreenPte)
    expect(fullscreenPte).not.toBeVisible()

    mockUseStructureTool.mockReturnValue({
      features: splitPanesFeatures,
    } as ReturnType<typeof useStructureTool>)
    rerender(renderDocumentPanel())

    expect(screen.getByTestId('document-panel-form-view')).toBeVisible()
    expect(screen.getByTestId('form-state')).toHaveTextContent('1')
    expect(screen.getByTestId('fullscreen-pte')).toBeVisible()
  })
})

describe('DocumentPanel footer', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUseStructureTool.mockReturnValue({
      features: splitPanesFeatures,
    } as ReturnType<typeof useStructureTool>)
  })

  it('renders the document footer below the form, beside the inspector', async () => {
    await renderPanel()

    const footer = screen.getByTestId('pane-footer')
    expect(screen.getByTestId('document-panel-form-view')).toContainElement(footer)
    expect(footer).toContainElement(screen.getByTestId('document-status-bar'))
    expect(screen.getByText('Inspector').closest('[data-testid="document-panel-form-view"]')).toBe(
      null,
    )
  })

  it("passes the footer's actions box to the layout", async () => {
    const setActionsBoxElement = vi.fn()
    await renderPanel(renderDocumentPanel(setActionsBoxElement))

    expect(setActionsBoxElement).toHaveBeenLastCalledWith(screen.getByTestId('document-status-bar'))
  })
})

describe('DocumentPanel portal boundary', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    portalBoundaryCapture.current = null
    mockUseStructureTool.mockReturnValue({
      features: splitPanesFeatures,
    } as ReturnType<typeof useStructureTool>)
  })

  it('declares the document scroll container as the boundary for portaled popovers', async () => {
    await renderPanel()

    // The real scroller wraps the (mocked) form view's stand-in, so it is the first match.
    const [scroller] = screen.getAllByTestId('document-panel-scroller')
    expect(portalBoundaryCapture.current).toBe(scroller)
  })
})

const inspectorPortalTest = baseTest
  .extend('features', () => splitPanesFeatures)
  .extend('renderPanelWithFeatures', ({features}) => {
    mockUseStructureTool.mockReturnValue({features} as ReturnType<typeof useStructureTool>)
    return renderPanel
  })

describe('DocumentPanel inspector portal', () => {
  inspectorPortalTest(
    'renders dialogs portaled from an inspector into the document panel portal',
    async ({renderPanelWithFeatures}) => {
      await renderPanelWithFeatures()

      expect(screen.getByTestId('document-panel-portal')).toContainElement(
        screen.getByTestId('inspector-dialog'),
      )
    },
  )

  inspectorPortalTest(
    'keeps portal elements named above the document panel reachable from an inspector',
    async ({renderPanelWithFeatures, onTestFinished}) => {
      const ancestorPortalElement = document.createElement('div')
      document.body.append(ancestorPortalElement)
      onTestFinished(() => ancestorPortalElement.remove())

      await renderPanelWithFeatures(
        <PortalProvider __unstable_elements={{[ANCESTOR_PORTAL_ELEMENT]: ancestorPortalElement}}>
          {renderDocumentPanel()}
        </PortalProvider>,
      )

      expect(ancestorPortalElement).toContainElement(
        screen.getByTestId('inspector-ancestor-portal-content'),
      )
      expect(screen.getByTestId('document-panel-portal')).toContainElement(
        screen.getByTestId('inspector-dialog'),
      )
    },
  )

  describe('in a collapsed layout', () => {
    inspectorPortalTest.override('features', () => collapsedLayoutFeatures)

    inspectorPortalTest(
      'renders dialogs portaled from an inspector outside the hidden form view when the inspector takes over a collapsed layout',
      async ({renderPanelWithFeatures}) => {
        await renderPanelWithFeatures()

        const inspectorDialog = screen.getByTestId('inspector-dialog')
        expect(screen.getByTestId('document-panel-form-view')).not.toContainElement(inspectorDialog)
        expect(inspectorDialog).toBeVisible()
      },
    )
  })
})

describe('DocumentPanel banners', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUseStructureTool.mockReturnValue({
      features: splitPanesFeatures,
    } as ReturnType<typeof useStructureTool>)
  })

  function deletedDocumentPaneValue({isDeleted}: {isDeleted: boolean}) {
    return {
      ...documentPaneValue(),
      editState: {ready: true, draft: null, published: null, version: null},
      isDeleted,
      isDeleting: false,
    } as unknown as ReturnType<typeof useDocumentPane>
  }

  async function renderBanners() {
    const wrapper = await createTestProvider({
      resources: [structureUsEnglishLocaleBundle, documentEditorUsEnglishLocaleBundle],
    })
    return render(
      <PerspectiveContext.Provider value={publishedPerspectiveContextValue}>
        {renderDocumentPanel()}
      </PerspectiveContext.Provider>,
      {wrapper},
    )
  }

  it('shows the deleted document banner instead of the choose destination banner', async () => {
    mockUseDocumentPane.mockReturnValue(deletedDocumentPaneValue({isDeleted: true}))

    await renderBanners()

    // Restore is the only way back to a document that only ever existed as published
    expect(screen.getByTestId('deleted-document-banner')).toBeInTheDocument()
    expect(screen.queryByTestId('choose-new-document-destination-banner')).toBeNull()
  })

  it('shows only the choose destination banner when the document was never created', async () => {
    mockUseDocumentPane.mockReturnValue(deletedDocumentPaneValue({isDeleted: false}))

    await renderBanners()

    expect(screen.getByTestId('choose-new-document-destination-banner')).toBeInTheDocument()
    expect(screen.queryByTestId('deleted-document-banner')).toBeNull()
  })
})

const loyalVariant: SystemVariant = {
  _id: '_.variants.loyal',
  _type: 'system.variant',
  _createdAt: '2026-01-01T00:00:00Z',
  _updatedAt: '2026-01-01T00:00:00Z',
  _rev: 'rev-loyal',
  conditions: [{_key: 'audience', name: 'audience', value: 'loyal'}],
  priority: 0,
  metadata: {title: 'Loyal'},
}

const scheduledDraftRelease: ReleaseDocument = {
  _id: '_.releases.rScheduled',
  _type: 'system.release',
  _rev: 'rev-scheduled',
  _createdAt: '2026-01-01T00:00:00Z',
  _updatedAt: '2026-01-01T00:00:00Z',
  name: 'rScheduled',
  state: 'scheduled',
  publishAt: '2026-12-01T10:00:00Z',
  metadata: {
    title: 'Scheduled publish',
    releaseType: 'scheduled',
    intendedPublishAt: '2026-12-01T10:00:00Z',
    cardinality: 'one',
  },
}

describe('DocumentPanel scheduled draft banners', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUseStructureTool.mockReturnValue({
      features: splitPanesFeatures,
    } as ReturnType<typeof useStructureTool>)
  })

  function renderInPerspective(perspective: Partial<PerspectiveContextValue>) {
    return renderBannersIn({...perspectiveContextValueMock, ...perspective})
  }

  async function renderBannersIn(perspective: PerspectiveContextValue) {
    const wrapper = await createTestProvider({
      resources: [structureUsEnglishLocaleBundle, documentEditorUsEnglishLocaleBundle],
    })
    return render(
      <PerspectiveContext.Provider value={perspective}>
        {renderDocumentPanel()}
      </PerspectiveContext.Provider>,
      {wrapper},
    )
  }

  function versionPaneValue(version: {_id: string; _system: object}, variant?: SystemVariant) {
    const document = {...version, _type: 'simpleBlock', _createdAt: '2026-01-01T00:00:00Z'}
    return {
      ...documentPaneValue(),
      displayed: document,
      value: document,
      editState: {ready: true, draft: null, published: null, version: document},
      targetDocumentState: {
        status: 'ready',
        targetDocument: version,
        scopeId: version._id.split('.')[1],
        variant,
        siblings: {published: undefined, draft: undefined, version},
      },
    } as unknown as ReturnType<typeof useDocumentPane>
  }

  const scheduledDraftPerspective: Partial<PerspectiveContextValue> = {
    selectedPerspective: scheduledDraftRelease,
    selectedPerspectiveName: 'rScheduled',
    selectedReleaseId: 'rScheduled',
    perspectiveStack: ['rScheduled', 'drafts'],
    bundle: 'rScheduled',
  }

  it('shows the scheduled banner for the scheduled version of the base document', async () => {
    mockUseDocumentPane.mockReturnValue(
      versionPaneValue({
        _id: 'versions.rScheduled.doc-1',
        _system: {bundleId: 'rScheduled', group: {_ref: 'doc-1', _weak: true}},
      }),
    )

    await renderInPerspective(scheduledDraftPerspective)

    expect(screen.getByTestId('scheduled-release-banner')).toBeInTheDocument()
  })

  it('shows the scheduled banner for the scheduled version of a variant', async () => {
    mockUseDocumentPane.mockReturnValue(
      versionPaneValue(
        {
          _id: 'versions.scope-loyal.doc-1',
          _system: {
            bundleId: 'rScheduled',
            scopeId: 'scope-loyal',
            group: {_ref: 'doc-1', _weak: true},
            release: {_ref: scheduledDraftRelease._id, _weak: true},
            variants: [{_ref: loyalVariant._id, _key: 'loyal'}],
          },
        },
        loyalVariant,
      ),
    )

    await renderInPerspective({
      ...scheduledDraftPerspective,
      selectedVariantNames: ['loyal'],
      selectedVariants: [loyalVariant],
    })

    expect(screen.getByTestId('scheduled-release-banner')).toBeInTheDocument()
  })
})

const summerRelease: ReleaseDocument = {
  _id: '_.releases.rSummer',
  _type: 'system.release',
  _rev: 'rev-summer',
  _createdAt: '2026-01-01T00:00:00Z',
  _updatedAt: '2026-01-01T00:00:00Z',
  name: 'rSummer',
  state: 'active',
  metadata: {title: 'Summer sale', releaseType: 'asap'},
}

/**
 * With an open release selected and the document (or the selected variant of it) not in that
 * release, the pane always shows an enabled, filled Add to release, whether or not the document
 * inventory is open: it is the view's one filled button, and the inventory's Create variant steps
 * down to a secondary button while it shows.
 */
describe('DocumentPanel Add to release', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUseStructureTool.mockReturnValue({
      features: splitPanesFeatures,
    } as ReturnType<typeof useStructureTool>)
  })

  const releasePerspective: PerspectiveContextValue = {
    ...perspectiveContextValueMock,
    selectedPerspective: summerRelease,
    selectedPerspectiveName: 'rSummer',
    selectedReleaseId: 'rSummer',
    perspectiveStack: ['rSummer', 'drafts'],
    bundle: 'rSummer',
  }

  const draft = {
    _id: 'drafts.doc-1',
    _type: 'simpleBlock',
    _rev: 'rev-draft',
    _createdAt: '2026-01-01T00:00:00Z',
    _updatedAt: '2026-01-01T00:00:00Z',
  }
  const published = {...draft, _id: 'doc-1', _rev: 'rev-published'}
  const variantDraftStub = {
    _id: 'versions.scope-loyal-drafts.doc-1',
    _rev: 'rev-loyal-draft',
    _system: {
      bundleId: 'drafts',
      scopeId: 'scope-loyal-drafts',
      group: {_ref: 'doc-1', _weak: true},
      variants: [{_ref: loyalVariant._id, _key: 'loyal'}],
    },
  }

  type Lane = 'base' | 'variant'
  type Content = 'draft' | 'no draft'
  type Extra = 'none' | 'live edit' | 'no update permission'

  function paneValue({lane, content, extra}: {lane: Lane; content: Content; extra: Extra}) {
    const displayed = content === 'draft' ? draft : published
    const siblings = {
      published: undefined,
      draft: lane === 'variant' && content === 'draft' ? variantDraftStub : undefined,
      version: undefined,
    }
    return {
      ...documentPaneValue(),
      displayed,
      value: displayed,
      editState: {
        ready: true,
        draft: content === 'draft' ? draft : null,
        published: content === 'draft' ? null : published,
        version: null,
      },
      schemaType: {name: 'simpleBlock', liveEdit: extra === 'live edit'},
      permissions: {granted: extra !== 'no update permission'},
      isPermissionsLoading: false,
      targetDocumentState:
        lane === 'base'
          ? {
              status: 'ready',
              targetDocument: undefined,
              scopeId: undefined,
              variant: undefined,
              siblings,
            }
          : {status: 'variant-missing', variant: loyalVariant, bundle: 'rSummer', siblings},
    } as unknown as ReturnType<typeof useDocumentPane>
  }

  const cases: {lane: Lane; content: Content; extra: Extra; inventoryOpen: boolean}[] = []
  for (const lane of ['base', 'variant'] as const) {
    for (const content of ['draft', 'no draft'] as const) {
      for (const extra of ['none', 'live edit', 'no update permission'] as const) {
        for (const inventoryOpen of [false, true]) {
          cases.push({lane, content, extra, inventoryOpen})
        }
      }
    }
  }

  it.each(cases)(
    '$lane document, $content, extra: $extra, inventory open: $inventoryOpen',
    async ({lane, content, extra, inventoryOpen}) => {
      mockUseDocumentPane.mockReturnValue(paneValue({lane, content, extra}))
      mockUsePaneRouter.mockReturnValue({
        params: inventoryOpen ? {inspect: DOCUMENT_GROUP_INSPECTOR_NAME} : {},
        setParams: vi.fn(),
        groupIndex: 0,
        routerPanesState: [],
      } as unknown as ReturnType<typeof usePaneRouter>)

      const wrapper = await createTestProvider({
        resources: [structureUsEnglishLocaleBundle, documentEditorUsEnglishLocaleBundle],
        // The open beta banner layout (one filled action) only shows with Variants on
        config: {beta: {variants: {enabled: true}}},
      })
      render(
        <PerspectiveContext.Provider
          value={
            lane === 'variant'
              ? {
                  ...releasePerspective,
                  selectedVariantNames: ['loyal'],
                  selectedVariants: [loyalVariant],
                }
              : releasePerspective
          }
        >
          {renderDocumentPanel()}
        </PerspectiveContext.Provider>,
        {wrapper},
      )

      const buttons = await screen.findAllByRole('button', {name: 'Add to release'})
      expect(buttons).toHaveLength(1)
      expect(buttons[0]).toBeEnabled()
      expect(buttons[0]).toHaveAttribute('data-mode', 'default')
      expect(screen.queryByRole('button', {name: 'Create variant'})).toBeNull()
      expect(
        screen.queryByRole('button', {name: 'Create it in the document inventory.'}),
      ).toBeNull()
      // The inventory reads the shown banner, and steps its Create variant down
      expect(screen.getByTestId('inspector-banner')).toHaveAttribute('data-adds-to-release', 'true')
    },
  )

  it('tells the inventory that nothing can be added to a scheduled release', async () => {
    mockUseDocumentPane.mockReturnValue(paneValue({lane: 'base', content: 'draft', extra: 'none'}))
    const wrapper = await createTestProvider({
      resources: [structureUsEnglishLocaleBundle, documentEditorUsEnglishLocaleBundle],
      config: {beta: {variants: {enabled: true}}},
    })
    render(
      <PerspectiveContext.Provider
        value={{
          ...releasePerspective,
          selectedPerspective: {
            ...summerRelease,
            state: 'scheduled',
            metadata: {...summerRelease.metadata, releaseType: 'scheduled'},
          },
        }}
      >
        {renderDocumentPanel()}
      </PerspectiveContext.Provider>,
      {wrapper},
    )

    const inspectorBanner = await screen.findByTestId('inspector-banner')
    expect(inspectorBanner).toHaveAttribute('data-banner-id', 'document-not-in-release')
    expect(inspectorBanner).toHaveAttribute('data-adds-to-release', 'false')
    expect(screen.queryByRole('button', {name: 'Add to release'})).toBeNull()
  })
})

describe('DocumentPanel variant published without a draft', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUseStructureTool.mockReturnValue({
      features: splitPanesFeatures,
    } as ReturnType<typeof useStructureTool>)
    // The usual banners below the variant ones read the router's pane state too
    mockUsePaneRouter.mockReturnValue({
      params: {},
      setParams: vi.fn(),
      groupIndex: 0,
      routerPanesState: [],
    } as unknown as ReturnType<typeof usePaneRouter>)
  })

  it('shows the usual banners, such as missing permissions, and no variant banner', async () => {
    const published = {
      _id: 'versions.scope-loyal.doc-1',
      _type: 'simpleBlock',
      _rev: 'rev-loyal-published',
      _createdAt: '2026-01-01T00:00:00Z',
      _updatedAt: '2026-01-01T00:00:00Z',
    }
    const paneValue = {
      ...documentPaneValue(),
      displayed: published,
      value: published,
      editState: {ready: true, draft: null, published: null, version: null},
      permissions: {granted: false},
      isPermissionsLoading: false,
      // Typing would create the draft at the id the published variant advertises
      targetDocumentState: {
        status: 'variant-missing',
        variant: loyalVariant,
        bundle: 'drafts',
        siblings: {published: undefined, draft: undefined, version: undefined},
        creatableTarget: {id: 'versions.scope-loyal-drafts.doc-1', scopeId: 'scope-loyal-drafts'},
      },
    } as unknown as ReturnType<typeof useDocumentPane>
    mockUseDocumentPane.mockReturnValue(paneValue)

    const wrapper = await createTestProvider({
      resources: [structureUsEnglishLocaleBundle, documentEditorUsEnglishLocaleBundle],
      config: {beta: {variants: {enabled: true}}},
    })
    render(
      <PerspectiveContext.Provider
        value={{
          ...perspectiveContextValueMock,
          selectedPerspective: 'drafts',
          selectedVariantNames: ['loyal'],
          selectedVariants: [loyalVariant],
        }}
      >
        {renderDocumentPanel(undefined, paneValue)}
      </PerspectiveContext.Provider>,
      {wrapper},
    )

    expect(await screen.findByTestId('permission-check-banner')).toBeInTheDocument()
    expect(screen.queryByTestId('document-not-in-variant-banner')).toBeNull()
  })
})
