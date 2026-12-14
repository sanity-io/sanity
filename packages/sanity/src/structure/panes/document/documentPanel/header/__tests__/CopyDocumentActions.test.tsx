import {LayerProvider as AstryxLayerProvider} from '@astryxdesign/core/Layer'
import {type ReleaseDocument} from '@sanity/client'
import {render, screen} from '@testing-library/react'
import {userEvent} from '@testing-library/user-event'
import noop from 'lodash-es/noop.js'
import {usePerspective} from 'sanity'
import {route, RouterProvider, type SearchParam} from 'sanity/router'
import {type Mock, beforeAll, beforeEach, describe, expect, it, vi} from 'vitest'

import {createTestProvider} from '../../../../../../../test/testUtils/TestProvider'
import {useTargetDocumentState} from '../../../../../../core/hooks/useTargetDocumentState'
import {activeCardinalityOneRelease} from '../../../../../../core/releases/__fixtures__/release.fixture'
import {usePaneRouter} from '../../../../../components/paneRouter/usePaneRouter'
import {structureUsEnglishLocaleBundle} from '../../../../../i18n'
import {useDocumentPaneInfo} from '../../../useDocumentPaneInfo'
import {CopyDocumentActions} from '../CopyDocumentActions'

const mockBuildIntentUrl = vi.hoisted(() =>
  vi.fn((intentLink: string) => `http://localhost:3333${intentLink}`),
)
const mockTelemetryLog = vi.hoisted(() => vi.fn())
const mockClipboardWriteText = vi.hoisted(() => vi.fn((_text: string) => Promise.resolve()))

const DEFAULT_PERSPECTIVE = {
  selectedPerspectiveName: undefined,
  selectedReleaseId: undefined,
  selectedPerspective: 'drafts' as const,
  perspectiveStack: ['drafts'],
  excludedPerspectives: [],
  selectedVariantNames: [] as string[],
}

const DRAFT_SIBLING = {_id: 'drafts.doc-123'}
const PUBLISHED_SIBLING = {_id: 'doc-123'}
const RELEASE_SIBLING = {_id: 'versions.rMyRelease.doc-123'}
const SCHEDULED_DRAFT = activeCardinalityOneRelease.name
const SCHEDULED_SIBLING = {_id: `versions.${SCHEDULED_DRAFT}.doc-123`}

/** The perspective `DocumentPerspectiveProvider` exposes for a release document. */
function releasePerspective(release: ReleaseDocument) {
  return {
    ...DEFAULT_PERSPECTIVE,
    selectedPerspectiveName: release.name,
    selectedReleaseId: release.name,
    selectedPerspective: release,
    perspectiveStack: [release.name, 'drafts'],
  }
}

function readyTarget(
  siblings: {
    published?: {
      _id: string
      _system?: {draft?: {_ref: string}; variants?: {_ref: string; _key: string}[]}
    }
    draft?: {_id: string}
    version?: {_id: string}
  } = {},
) {
  return {
    status: 'ready' as const,
    targetDocument: siblings.draft ?? siblings.published ?? siblings.version,
    scopeId: undefined,
    variant: undefined,
    siblings: {
      published: undefined,
      draft: undefined,
      version: undefined,
      ...siblings,
    },
  }
}

vi.mock('sanity', async (importOriginal) => ({
  ...(await importOriginal()),
  usePerspective: vi.fn(() => DEFAULT_PERSPECTIVE),
}))

vi.mock('sanity/i18n', async (importOriginal) => ({
  ...(await importOriginal()),
  useTranslation: vi.fn(() => ({
    t: (key: string) => key,
  })),
}))
vi.mock('../../../../../../core/hooks/useTargetDocumentState', async (importOriginal) => ({
  ...(await importOriginal()),
  useTargetDocumentState: vi.fn(() => readyTarget({draft: DRAFT_SIBLING})),
}))
vi.mock('../../../../../../core/hooks/useStudioUrl', async (importOriginal) => ({
  ...(await importOriginal()),
  useStudioUrl: vi.fn(() => ({
    studioUrl: 'http://localhost:3333',
    buildIntentUrl: mockBuildIntentUrl,
  })),
}))
vi.mock('../../../../../components/paneRouter/usePaneRouter', () => ({
  usePaneRouter: vi.fn(),
}))

vi.mock('../../../useDocumentPaneInfo')

vi.mock('@sanity/telemetry/react', () => ({
  useTelemetry: vi.fn(() => ({log: mockTelemetryLog})),
}))

const mockUsePerspective = usePerspective as Mock
const mockUseDocumentPaneInfo = useDocumentPaneInfo as Mock
const mockUseTargetDocumentState = useTargetDocumentState as Mock
const mockUsePaneRouter = usePaneRouter as Mock

const router = route.create('/', [route.intents('/intent')])

let TestProvider: React.ComponentType<{children: React.ReactNode}>

/** Renders the actions under a router whose URL carries `stickyParams` and a pane with `paneParams`. */
function renderActions(
  options: {stickyParams?: SearchParam[]; paneParams?: Record<string, string>} = {},
) {
  mockUsePaneRouter.mockReturnValue({params: options.paneParams ?? {}})

  return render(
    <TestProvider>
      <AstryxLayerProvider>
        <RouterProvider
          router={router}
          state={{_searchParams: options.stickyParams ?? []}}
          onNavigate={noop}
        >
          <CopyDocumentActions />
        </RouterProvider>
      </AstryxLayerProvider>
    </TestProvider>,
  )
}

async function clickMenuItem(testId: string) {
  await userEvent.click(screen.getByTestId('copy-document-actions-button'))
  await userEvent.click(await screen.findByTestId(testId))
}

function copiedUrl(): URL {
  return new URL(mockClipboardWriteText.mock.lastCall![0])
}

beforeAll(async () => {
  TestProvider = await createTestProvider({
    resources: [structureUsEnglishLocaleBundle],
  })
})

describe('CopyDocumentActions', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    Object.assign(navigator, {
      clipboard: {writeText: mockClipboardWriteText},
    })

    mockUsePerspective.mockReturnValue(DEFAULT_PERSPECTIVE)
    mockUseDocumentPaneInfo.mockReturnValue({
      documentType: 'article',
      documentId: 'doc-123',
      schemaType: {liveEdit: false},
    })
    mockUseTargetDocumentState.mockReturnValue(
      readyTarget({draft: DRAFT_SIBLING, published: PUBLISHED_SIBLING}),
    )
  })

  describe('Copy link to document', () => {
    it('copies an edit intent link for the document', async () => {
      renderActions()
      await clickMenuItem('copy-link-to-document')

      expect(copiedUrl().pathname).toBe('/intent/edit/id=doc-123;type=article/')
      expect([...copiedUrl().searchParams]).toEqual([])
    })

    it('keeps the perspective of the current URL', async () => {
      renderActions({stickyParams: [['perspective', 'rMyRelease']]})
      await clickMenuItem('copy-link-to-document')

      expect(copiedUrl().searchParams.get('perspective')).toBe('rMyRelease')
    })

    describe('with several variants selected', () => {
      const MULTI_VARIANT = 'language:Fr12,variant:alpha-audience'

      beforeEach(() => {
        mockUsePerspective.mockReturnValue({
          ...DEFAULT_PERSPECTIVE,
          selectedVariantNames: ['Fr12', 'alpha-audience'],
        })
      })

      it('keeps every selected variant with its type', async () => {
        renderActions({stickyParams: [['variant', MULTI_VARIANT]]})
        await clickMenuItem('copy-link-to-document')

        expect(copiedUrl().searchParams.getAll('variant')).toEqual([MULTI_VARIANT])
      })

      it('keeps every selected variant alongside a release perspective', async () => {
        renderActions({
          stickyParams: [
            ['perspective', 'rMyRelease'],
            ['variant', MULTI_VARIANT],
          ],
        })
        await clickMenuItem('copy-link-to-document')

        expect(copiedUrl().searchParams.get('perspective')).toBe('rMyRelease')
        expect(copiedUrl().searchParams.getAll('variant')).toEqual([MULTI_VARIANT])
      })

      it('keeps every selected variant alongside a scheduled draft', async () => {
        renderActions({
          stickyParams: [['variant', MULTI_VARIANT]],
          paneParams: {scheduledDraft: SCHEDULED_DRAFT},
        })
        await clickMenuItem('copy-link-to-document')

        expect(copiedUrl().pathname).toBe(
          `/intent/edit/id=doc-123;type=article;scheduledDraft=${SCHEDULED_DRAFT}/`,
        )
        expect(copiedUrl().searchParams.getAll('variant')).toEqual([MULTI_VARIANT])
      })
    })

    it('keeps the scheduled draft the pane is opened at', async () => {
      renderActions({
        stickyParams: [['variant', 'variant:alpha-audience']],
        paneParams: {scheduledDraft: SCHEDULED_DRAFT},
      })
      await clickMenuItem('copy-link-to-document')

      expect(copiedUrl().pathname).toBe(
        `/intent/edit/id=doc-123;type=article;scheduledDraft=${SCHEDULED_DRAFT}/`,
      )
      expect(copiedUrl().searchParams.get('variant')).toBe('variant:alpha-audience')
    })

    it('ignores pane params other than the scheduled draft', async () => {
      renderActions({paneParams: {view: 'preview', inspect: 'sanity/comments'}})
      await clickMenuItem('copy-link-to-document')

      expect(copiedUrl().pathname).toBe('/intent/edit/id=doc-123;type=article/')
    })

    it('shows a toast after copying the URL', async () => {
      renderActions()
      await clickMenuItem('copy-link-to-document')

      // The toast and its live-region announcement both carry the text
      expect(
        (await screen.findAllByText('panes.document-operation-results.operation-success_copy-url'))
          .length,
      ).toBeGreaterThan(0)
    })

    it('logs DocumentURLCopied telemetry event', async () => {
      renderActions()
      await clickMenuItem('copy-link-to-document')

      expect(mockTelemetryLog).toHaveBeenCalledWith(
        expect.objectContaining({name: 'Document URL Copied'}),
      )
    })
  })

  describe('Copy document ID', () => {
    it('copies the draft sibling id on the drafts perspective', async () => {
      renderActions()
      await clickMenuItem('copy-document-id')

      expect(mockClipboardWriteText).toHaveBeenCalledWith('drafts.doc-123')
    })

    it('copies the published sibling id for live edit document types', async () => {
      mockUseDocumentPaneInfo.mockReturnValue({
        documentType: 'settings',
        documentId: 'doc-123',
        schemaType: {liveEdit: true},
      })

      renderActions()
      await clickMenuItem('copy-document-id')

      expect(mockClipboardWriteText).toHaveBeenCalledWith('doc-123')
    })

    it('copies the published sibling id on the published perspective', async () => {
      mockUsePerspective.mockReturnValue({
        ...DEFAULT_PERSPECTIVE,
        selectedPerspectiveName: 'published',
        selectedPerspective: 'published',
        perspectiveStack: ['published'],
      })

      renderActions()
      await clickMenuItem('copy-document-id')

      expect(mockClipboardWriteText).toHaveBeenCalledWith('doc-123')
    })

    it('copies the version sibling id on a release perspective', async () => {
      mockUsePerspective.mockReturnValue({
        ...DEFAULT_PERSPECTIVE,
        selectedPerspectiveName: 'rMyRelease',
        selectedReleaseId: 'rMyRelease',
        selectedPerspective: 'rMyRelease',
        perspectiveStack: ['rMyRelease', 'drafts'],
      })
      mockUseTargetDocumentState.mockReturnValue(readyTarget({version: RELEASE_SIBLING}))

      renderActions()
      await clickMenuItem('copy-document-id')

      expect(mockClipboardWriteText).toHaveBeenCalledWith('versions.rMyRelease.doc-123')
    })

    it('copies the version sibling id for a scheduled draft', async () => {
      mockUsePerspective.mockReturnValue(releasePerspective(activeCardinalityOneRelease))
      mockUseTargetDocumentState.mockReturnValue(readyTarget({version: SCHEDULED_SIBLING}))

      renderActions({paneParams: {scheduledDraft: SCHEDULED_DRAFT}})
      await clickMenuItem('copy-document-id')

      expect(mockClipboardWriteText).toHaveBeenCalledWith(SCHEDULED_SIBLING._id)
    })

    it('copies the constructed drafts id when published is shown on the draft perspective', async () => {
      mockUseTargetDocumentState.mockReturnValue(readyTarget({published: PUBLISHED_SIBLING}))

      renderActions()
      await clickMenuItem('copy-document-id')

      expect(mockClipboardWriteText).toHaveBeenCalledWith('drafts.doc-123')
    })

    it('copies the advertised draft id when a published variant is shown on the draft perspective', async () => {
      const advertisedDraftId = 'versions.varscope.doc-123'
      mockUseTargetDocumentState.mockReturnValue(
        readyTarget({
          published: {
            _id: 'versions.varscopePub.doc-123',
            _system: {
              variants: [{_ref: 'variant-1', _key: 'variant-1'}],
              draft: {_ref: advertisedDraftId},
            },
          },
        }),
      )

      renderActions()
      await clickMenuItem('copy-document-id')

      expect(mockClipboardWriteText).toHaveBeenCalledWith(advertisedDraftId)
    })

    it('copies the lane draft sibling id when a variant draft exists', async () => {
      const variantDraftId = 'versions.varscope.doc-123'
      mockUseTargetDocumentState.mockReturnValue(readyTarget({draft: {_id: variantDraftId}}))

      renderActions()
      await clickMenuItem('copy-document-id')

      expect(mockClipboardWriteText).toHaveBeenCalledWith(variantDraftId)
    })

    it('copies the lane published sibling id when a variant is published', async () => {
      const variantPublishedId = 'versions.varscopePub.doc-123'
      mockUsePerspective.mockReturnValue({
        ...DEFAULT_PERSPECTIVE,
        selectedPerspectiveName: 'published',
        selectedPerspective: 'published',
        perspectiveStack: ['published'],
      })
      mockUseTargetDocumentState.mockReturnValue(
        readyTarget({published: {_id: variantPublishedId}}),
      )

      renderActions()
      await clickMenuItem('copy-document-id')

      expect(mockClipboardWriteText).toHaveBeenCalledWith(variantPublishedId)
    })

    it('copies the lane version sibling id when a variant exists in a release', async () => {
      const variantVersionId = 'versions.varscopeRel.doc-123'
      mockUsePerspective.mockReturnValue({
        ...DEFAULT_PERSPECTIVE,
        selectedPerspectiveName: 'rMyRelease',
        selectedReleaseId: 'rMyRelease',
        selectedPerspective: 'rMyRelease',
        perspectiveStack: ['rMyRelease', 'drafts'],
      })
      mockUseTargetDocumentState.mockReturnValue(readyTarget({version: {_id: variantVersionId}}))

      renderActions()
      await clickMenuItem('copy-document-id')

      expect(mockClipboardWriteText).toHaveBeenCalledWith(variantVersionId)
    })

    it('shows a toast after copying the ID', async () => {
      renderActions()
      await clickMenuItem('copy-document-id')

      expect(
        (await screen.findAllByText('panes.document-operation-results.operation-success_copy-id'))
          .length,
      ).toBeGreaterThan(0)
    })

    it('logs DocumentIDCopied telemetry event', async () => {
      renderActions()
      await clickMenuItem('copy-document-id')

      expect(mockTelemetryLog).toHaveBeenCalledWith(
        expect.objectContaining({name: 'Document ID Copied'}),
      )
    })
  })

  describe('Visibility', () => {
    const pinRelease = (releaseId: string) =>
      mockUsePerspective.mockReturnValue({
        ...DEFAULT_PERSPECTIVE,
        selectedPerspectiveName: releaseId,
        selectedReleaseId: releaseId,
        selectedPerspective: releaseId,
        perspectiveStack: [releaseId, 'drafts'],
      })

    it('hides the button when the current lane sibling does not exist', () => {
      pinRelease('rMyRelease')
      mockUseTargetDocumentState.mockReturnValue(
        readyTarget({published: PUBLISHED_SIBLING, draft: DRAFT_SIBLING}),
      )

      renderActions()

      expect(screen.queryByTestId('copy-document-actions-button')).not.toBeInTheDocument()
    })

    it('shows the button when the current lane sibling exists', () => {
      pinRelease('rMyRelease')
      mockUseTargetDocumentState.mockReturnValue(readyTarget({version: RELEASE_SIBLING}))

      renderActions()

      expect(screen.getByTestId('copy-document-actions-button')).toBeInTheDocument()
    })

    it('hides the button when the selected variant has no siblings', () => {
      mockUseTargetDocumentState.mockReturnValue({
        status: 'variant-missing',
        variant: {_id: 'variant-1'},
        bundle: 'published',
        siblings: {published: undefined, draft: undefined, version: undefined},
      })

      renderActions()

      expect(screen.queryByTestId('copy-document-actions-button')).not.toBeInTheDocument()
    })

    it('hides the button when the selected variant definition is not found', () => {
      mockUseTargetDocumentState.mockReturnValue({
        status: 'variant-definition-document-not-found',
        requestedVariantName: 'unknown-variant',
      })

      renderActions()

      expect(screen.queryByTestId('copy-document-actions-button')).not.toBeInTheDocument()
    })

    it('hides the button while the target is still resolving', () => {
      mockUseTargetDocumentState.mockReturnValue({status: 'resolving'})

      renderActions()

      expect(screen.queryByTestId('copy-document-actions-button')).not.toBeInTheDocument()
    })

    it('hides the button for a new unpublished document with no siblings', () => {
      mockUseTargetDocumentState.mockReturnValue(readyTarget())

      renderActions()

      expect(screen.queryByTestId('copy-document-actions-button')).not.toBeInTheDocument()
    })

    it('shows the button when published is shown on the draft perspective', () => {
      mockUseTargetDocumentState.mockReturnValue(readyTarget({published: PUBLISHED_SIBLING}))

      renderActions()

      expect(screen.getByTestId('copy-document-actions-button')).toBeInTheDocument()
    })

    it('hides the button when a published variant has no advertised draft id', () => {
      mockUseTargetDocumentState.mockReturnValue(
        readyTarget({
          published: {
            _id: 'versions.varscopePub.doc-123',
            _system: {variants: [{_ref: 'variant-1', _key: 'variant-1'}]},
          },
        }),
      )

      renderActions()

      expect(screen.queryByTestId('copy-document-actions-button')).not.toBeInTheDocument()
    })
  })
})
