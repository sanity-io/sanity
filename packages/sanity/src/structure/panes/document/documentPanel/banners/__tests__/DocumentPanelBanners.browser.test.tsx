import {takeSnapshot} from '@chromatic-com/vitest'
import {type ReleaseDocument, type SanityDocument} from '@sanity/client'
import {defineField, defineType, type ObjectSchemaType} from '@sanity/types'
import {ThemeColorProvider} from '@sanity/ui'
import {type ReactNode, useMemo, useState} from 'react'
import {BehaviorSubject} from 'rxjs'
import {
  type EditStateFor,
  type PerspectiveContextValue,
  type SystemVariant,
  useWorkspace,
} from 'sanity'
import {
  ActiveWorkspaceMatcherContext,
  DiffViewContext,
  DocumentPaneContext,
  DocumentPaneInfoContext,
  PaneRouterContext,
  PerspectiveContext,
  ResolvedPanesContext,
  WorkspaceContext,
} from 'sanity/_singletons'
import {afterEach, describe, expect, it, vi} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {testHelpers} from '../../../../../../../test/browser/testHelpers'
import {TestWrapper} from '../../../../../../../test/browser/TestWrapper'
import {useCanvasCompanionDoc} from '../../../../../../core/canvas/actions/useCanvasCompanionDoc'
import {useCanvasNavigate} from '../../../../../../core/canvas/useCanvasNavigate'
import {type WorkspaceSummary} from '../../../../../../core/config/types'
import {useSchema} from '../../../../../../core/hooks/useSchema'
import {type TargetDocumentState} from '../../../../../../core/hooks/useTargetDocumentState'
import {useDocumentVersions} from '../../../../../../core/releases/hooks/useDocumentVersions'
import {useOnlyHasVersions} from '../../../../../../core/releases/hooks/useOnlyHasVersions'
import {type VersionInfoDocumentStub} from '../../../../../../core/releases/store/types'
import {useActiveReleases} from '../../../../../../core/releases/store/useActiveReleases'
import {useArchivedReleases} from '../../../../../../core/releases/store/useArchivedReleases'
import {useScheduledDraftDocument} from '../../../../../../core/singleDocRelease/hooks/useScheduledDraftDocument'
import {useDocumentStore} from '../../../../../../core/store/datastores'
import {useArchivedReleaseDocumentBanner} from '../../../../../../document-editor/banners/ArchivedReleaseDocumentBanner'
import {useCanvasLinkedBanner} from '../../../../../../document-editor/banners/CanvasLinkedBanner'
import {useChooseNewDocumentDestinationBanner} from '../../../../../../document-editor/banners/ChooseNewDocumentDestinationBanner'
import {
  useArchivedSelectedReleaseBanner,
  useDeletedDocumentBanner,
} from '../../../../../../document-editor/banners/DeletedDocumentBanners'
import {useDeprecatedDocumentTypeBanner} from '../../../../../../document-editor/banners/DeprecatedDocumentTypeBanner'
import {DocumentBannerView} from '../../../../../../document-editor/banners/DocumentBanner'
import {useDocumentNotInReleaseBanner} from '../../../../../../document-editor/banners/DocumentNotInReleaseBanner'
import {
  type NotInVariantBannerCase,
  useNotInVariantBanner,
} from '../../../../../../document-editor/banners/DocumentNotInVariantBanner'
import {useInsufficientPermissionBanner} from '../../../../../../document-editor/banners/InsufficientPermissionBanner'
import {useObsoleteDraftBanner} from '../../../../../../document-editor/banners/ObsoleteDraftBanner'
import {useOpenReleaseToEditBanner} from '../../../../../../document-editor/banners/OpenReleaseToEditBanner'
import {useRevisionNotFoundBanner} from '../../../../../../document-editor/banners/RevisionNotFoundBanner'
import {useScheduledDraftOverrideBanner} from '../../../../../../document-editor/banners/ScheduledDraftOverrideBanner'
import {useScheduledReleaseBanner} from '../../../../../../document-editor/banners/ScheduledReleaseBanner'
import {useSeeDraftBanner} from '../../../../../../document-editor/banners/SeeDraftBanner'
import {useUnpublishedDocumentBanner} from '../../../../../../document-editor/banners/UnpublishedDocumentBanner'
import {useVariantDefinitionNotFoundBanner} from '../../../../../../document-editor/banners/VariantDefinitionNotFoundBanner'
import {type PaneRouterContextValue} from '../../../../../components/paneRouter/types'
import {type Panes} from '../../../../../structureResolvers/useResolvedPanes'
import {type PaneNode} from '../../../../../types'
import {CREATE_VARIANT_PARAM, DOCUMENT_GROUP_INSPECTOR_NAME} from '../../../constants'
import {type DocumentPaneContextValue} from '../../../DocumentPaneContext'
import {useReferenceChangedBanner} from '../ReferenceChangedBanner'

// Mocked at the source modules: the banners import the internals among these relatively, and the
// `sanity` barrel re-exports the public ones from the same modules, so both paths see the fixtures.
vi.mock('../../../../../../core/releases/store/useActiveReleases', async (importOriginal) => {
  const actual = await importOriginal<{useActiveReleases: typeof useActiveReleases}>()
  return {...actual, useActiveReleases: vi.fn(actual.useActiveReleases)}
})
vi.mock('../../../../../../core/releases/store/useArchivedReleases', async (importOriginal) => {
  const actual = await importOriginal<{useArchivedReleases: typeof useArchivedReleases}>()
  return {...actual, useArchivedReleases: vi.fn(actual.useArchivedReleases)}
})
vi.mock('../../../../../../core/canvas/actions/useCanvasCompanionDoc', async (importOriginal) => {
  const actual = await importOriginal<{useCanvasCompanionDoc: typeof useCanvasCompanionDoc}>()
  return {...actual, useCanvasCompanionDoc: vi.fn(actual.useCanvasCompanionDoc)}
})
vi.mock('../../../../../../core/canvas/useCanvasNavigate', async (importOriginal) => {
  const actual = await importOriginal<{useCanvasNavigate: typeof useCanvasNavigate}>()
  return {...actual, useCanvasNavigate: vi.fn(actual.useCanvasNavigate)}
})
vi.mock('../../../../../../core/store/datastores', async (importOriginal) => {
  const actual = await importOriginal<{useDocumentStore: typeof useDocumentStore}>()
  return {...actual, useDocumentStore: vi.fn(actual.useDocumentStore)}
})
vi.mock('../../../../../../core/releases/hooks/useDocumentVersions', async (importOriginal) => {
  const actual = await importOriginal<{useDocumentVersions: typeof useDocumentVersions}>()
  return {...actual, useDocumentVersions: vi.fn(actual.useDocumentVersions)}
})
vi.mock('../../../../../../core/releases/hooks/useOnlyHasVersions', async (importOriginal) => {
  const actual = await importOriginal<{useOnlyHasVersions: typeof useOnlyHasVersions}>()
  return {...actual, useOnlyHasVersions: vi.fn(actual.useOnlyHasVersions)}
})
vi.mock(
  '../../../../../../core/singleDocRelease/hooks/useScheduledDraftDocument',
  async (importOriginal) => {
    const actual = await importOriginal<{
      useScheduledDraftDocument: typeof useScheduledDraftDocument
    }>()
    return {...actual, useScheduledDraftDocument: vi.fn(actual.useScheduledDraftDocument)}
  },
)

const {settleChromaticEndState} = testHelpers()

const article = defineType({
  name: 'article',
  type: 'document',
  title: 'Article',
  fields: [defineField({name: 'title', type: 'string'})],
})

const legacyArticle = defineType({
  name: 'legacyArticle',
  type: 'document',
  title: 'Legacy article',
  deprecated: {reason: 'Use the Article type instead.'},
  fields: [defineField({name: 'title', type: 'string'})],
})

/** A live-edit type: a draft of it is left over while the draft model is on. */
const liveEditArticle = defineType({
  name: 'liveEditArticle',
  type: 'document',
  title: 'Article',
  liveEdit: true,
  fields: [defineField({name: 'title', type: 'string'})],
})

const schemaTypes = [article, legacyArticle, liveEditArticle]

/** The open beta banners (layout, neutral primary actions, copy) only show with Variants on. */
const VARIANTS_ON = {variants: {enabled: true}}

const DOCUMENT_ID = 'article-1'
const CREATED_AT = '2025-01-02T12:00:00Z'
const UPDATED_AT = '2025-01-03T12:00:00Z'
const FAR_FUTURE = '2099-06-15T12:00:00.000Z'

function release(
  id: string,
  metadata: Partial<ReleaseDocument['metadata']> & {title: string},
  overrides: Partial<ReleaseDocument> = {},
): ReleaseDocument {
  return {
    _id: `_.releases.${id}`,
    _type: 'system.release',
    _rev: `rev-${id}`,
    _createdAt: CREATED_AT,
    _updatedAt: UPDATED_AT,
    name: id,
    state: 'active',
    metadata: {releaseType: 'asap', ...metadata},
    ...overrides,
  }
}

const springRelease = release('rSpring', {title: 'Spring launch'})
const summerRelease = release('rSummer', {title: 'Summer sale'})
const autumnRelease = release('rAutumn', {title: 'Autumn refresh'})
const scheduledRelease = release(
  'rScheduled',
  {title: 'Holiday campaign', releaseType: 'scheduled', intendedPublishAt: FAR_FUTURE},
  {state: 'scheduled', publishAt: FAR_FUTURE},
)
const scheduledDraftRelease = release(
  'rScheduledDraft',
  {
    title: 'Scheduled draft',
    releaseType: 'scheduled',
    intendedPublishAt: FAR_FUTURE,
    cardinality: 'one',
  },
  {state: 'scheduled', publishAt: FAR_FUTURE},
)
const archivedRelease = release('rWinter', {title: 'Winter campaign'}, {state: 'archived'})
const publishedRelease = release('rLaunch', {title: 'Product launch'}, {state: 'published'})
const archivedScheduledDraft = release(
  'rArchivedDraft',
  {title: 'Archived scheduled draft', cardinality: 'one'},
  {state: 'archived'},
)

const alphaVariant = {
  _id: '_.variants.alpha-audience',
  _type: 'system.variant',
  _createdAt: CREATED_AT,
  _updatedAt: CREATED_AT,
  _rev: 'rev-alpha-audience',
  conditions: [
    {_key: 'audience', name: 'audience', value: 'alpha'},
    {_key: 'locale', name: 'locale', value: 'en-US'},
  ],
  priority: 2,
  metadata: {title: 'Alpha audience', description: []},
} as SystemVariant

function stub(id: string, bundleId: string): VersionInfoDocumentStub {
  return {
    _id: id,
    _rev: `rev-${bundleId}`,
    _type: 'article',
    _createdAt: CREATED_AT,
    _updatedAt: UPDATED_AT,
    _system: {bundleId, group: {_ref: DOCUMENT_ID, _weak: true}},
  } as VersionInfoDocumentStub
}

function readyState(siblings: {
  published?: VersionInfoDocumentStub
  draft?: VersionInfoDocumentStub
}): TargetDocumentState {
  return {
    status: 'ready',
    targetDocument: siblings.draft ?? siblings.published,
    scopeId: undefined,
    variant: undefined,
    siblings: {published: siblings.published, draft: siblings.draft, version: undefined},
  }
}

const publishedStub = stub(DOCUMENT_ID, 'published')
const draftStub = stub(`drafts.${DOCUMENT_ID}`, 'drafts')

const draftsPerspective: PerspectiveContextValue = {
  selectedPerspectiveName: undefined,
  selectedReleaseId: undefined,
  selectedPerspective: 'drafts',
  perspectiveStack: ['drafts'],
  excludedPerspectives: [],
  selectedVariantNames: [],
  selectedVariants: [],
  // oxlint-disable-next-line typescript/no-deprecated -- the context value still carries it
  selectedVariantName: undefined,
  // oxlint-disable-next-line typescript/no-deprecated -- the context value still carries it
  selectedVariant: undefined,
  bundle: 'drafts',
}

const publishedPerspective: PerspectiveContextValue = {
  ...draftsPerspective,
  selectedPerspectiveName: 'published',
  selectedPerspective: 'published',
  perspectiveStack: ['published'],
  bundle: 'published',
}

function releasePerspective(releaseDocument: ReleaseDocument): PerspectiveContextValue {
  const releaseId = releaseDocument.name
  return {
    ...draftsPerspective,
    selectedPerspectiveName: releaseId,
    selectedReleaseId: releaseId,
    selectedPerspective: releaseDocument,
    perspectiveStack: [releaseId, 'drafts'],
    bundle: releaseId,
  }
}

function noop() {}

function BackLink({children}: {children?: ReactNode}) {
  return <a href="#back">{children}</a>
}

const paneRouter: PaneRouterContextValue = {
  index: 1,
  groupIndex: 1,
  siblingIndex: 0,
  payload: undefined,
  params: {},
  hasGroupSiblings: false,
  groupLength: 1,
  routerPanesState: [],
  BackLink,
  ChildLink: () => null,
  ReferenceChildLink: () => null,
  handleEditReference: noop,
  ParameterizedLink: () => null,
  replaceCurrent: noop,
  closeCurrentAndAfter: noop,
  closeCurrent: noop,
  duplicateCurrent: noop,
  setView: noop,
  setParams: noop,
  setPayload: noop,
  navigateIntent: noop,
  createPathWithParams: () => '',
}

interface BannerHarnessProps {
  children: ReactNode
  typeName?: string
  pane?: Partial<DocumentPaneContextValue>
  perspective?: PerspectiveContextValue
  router?: Partial<PaneRouterContextValue>
  panes?: Panes
  /** Whether the workspace has the draft model on. */
  draftsEnabled?: boolean
}

function BannerHarness(props: BannerHarnessProps) {
  const {
    children,
    typeName = 'article',
    pane,
    perspective,
    router,
    panes,
    draftsEnabled = true,
  } = props
  const schemaType = useSchema().get(typeName) as ObjectSchemaType
  const mockWorkspace = useWorkspace()
  const workspace = useMemo(
    () =>
      draftsEnabled
        ? mockWorkspace
        : {
            ...mockWorkspace,
            document: {
              ...mockWorkspace.document,
              drafts: {...mockWorkspace.document.drafts, enabled: false},
            },
          },
    [draftsEnabled, mockWorkspace],
  )
  // The banners' history and URL hooks only read these fields of the active workspace.
  const activeWorkspace = {
    type: 'workspace-summary',
    name: workspace.name,
    basePath: workspace.basePath,
    projectId: workspace.projectId,
    dataset: workspace.dataset,
  } as WorkspaceSummary
  const value = {
    documentId: DOCUMENT_ID,
    documentType: typeName,
    schemaType,
    ready: true,
    value: {_id: DOCUMENT_ID, _type: typeName, _createdAt: CREATED_AT, _rev: 'rev-1'},
    displayed: {_id: DOCUMENT_ID, _type: typeName},
    editState: {ready: true, draft: null, published: publishedStub, version: null},
    targetDocumentState: readyState({published: publishedStub}),
    // The form view, with the permissions loaded and granted
    views: [],
    activeViewId: null,
    isPermissionsLoading: false,
    permissions: {granted: true, reason: ''},
    ...pane,
  } as DocumentPaneContextValue

  return (
    <WorkspaceContext value={workspace}>
      <ActiveWorkspaceMatcherContext value={{activeWorkspace, setActiveWorkspace: noop}}>
        <PerspectiveContext value={perspective ?? draftsPerspective}>
          <PaneRouterContext value={{...paneRouter, ...router}}>
            <ResolvedPanesContext value={panes ?? null}>
              <DocumentPaneInfoContext value={value}>
                <DocumentPaneContext value={value}>{children}</DocumentPaneContext>
              </DocumentPaneInfoContext>
            </ResolvedPanesContext>
          </PaneRouterContext>
        </PerspectiveContext>
      </ActiveWorkspaceMatcherContext>
    </WorkspaceContext>
  )
}

// Each banner as the pane renders it, from its hook in the pane's contexts
function ArchivedReleaseDocumentBanner() {
  return <DocumentBannerView banner={useArchivedReleaseDocumentBanner()} />
}
function CanvasLinkedBanner() {
  return <DocumentBannerView banner={useCanvasLinkedBanner()} />
}
function ChooseNewDocumentDestinationBanner() {
  return <DocumentBannerView banner={useChooseNewDocumentDestinationBanner()} />
}
function DeletedDocumentBanners() {
  const deleted = useDeletedDocumentBanner()
  const archived = useArchivedSelectedReleaseBanner()
  return <DocumentBannerView banner={deleted ?? archived} />
}
function DeprecatedDocumentTypeBanner() {
  return <DocumentBannerView banner={useDeprecatedDocumentTypeBanner()} />
}
function DocumentNotInReleaseBanner() {
  return <DocumentBannerView banner={useDocumentNotInReleaseBanner()} />
}
function DocumentNotInVariantBanner({bannerCase}: {bannerCase: NotInVariantBannerCase}) {
  return <DocumentBannerView banner={useNotInVariantBanner(bannerCase)} />
}
function InsufficientPermissionBanner() {
  return <DocumentBannerView banner={useInsufficientPermissionBanner()} />
}
function ObsoleteDraftBanner() {
  return <DocumentBannerView banner={useObsoleteDraftBanner()} />
}
function OpenReleaseToEditBanner() {
  return <DocumentBannerView banner={useOpenReleaseToEditBanner()} />
}
function ReferenceChangedBanner() {
  return <DocumentBannerView banner={useReferenceChangedBanner()} />
}
function RevisionNotFoundBanner() {
  return <DocumentBannerView banner={useRevisionNotFoundBanner()} />
}
function ScheduledDraftOverrideBanner() {
  return <DocumentBannerView banner={useScheduledDraftOverrideBanner()} />
}
function ScheduledReleaseBanner() {
  return <DocumentBannerView banner={useScheduledReleaseBanner()} />
}
function SeeDraftBanner() {
  return <DocumentBannerView banner={useSeeDraftBanner()} />
}
function UnpublishedDocumentBanner() {
  return <DocumentBannerView banner={useUnpublishedDocumentBanner()} />
}
function VariantDefinitionNotFoundBanner() {
  return <DocumentBannerView banner={useVariantDefinitionNotFoundBanner()} />
}

function mockReleases(active: ReleaseDocument[], archived: ReleaseDocument[] = []) {
  vi.mocked(useActiveReleases).mockReturnValue({
    data: active,
    byId: new Map(active.map((item) => [item._id, item])),
    error: undefined,
    loading: false,
    dispatch: noop,
  })
  vi.mocked(useArchivedReleases).mockReturnValue({
    data: archived,
    error: undefined,
    loading: false,
  })
}

afterEach(() => {
  vi.mocked(useActiveReleases).mockReset()
  vi.mocked(useArchivedReleases).mockReset()
  vi.mocked(useCanvasCompanionDoc).mockReset()
  vi.mocked(useCanvasNavigate).mockReset()
  vi.mocked(useDocumentStore).mockReset()
  vi.mocked(useDocumentVersions).mockReset()
  vi.mocked(useOnlyHasVersions).mockReset()
  vi.mocked(useScheduledDraftDocument).mockReset()
})

/** The word before a chip in a banner's sentence ("variant", "release") and where it is drawn. */
function leadBefore(chip: HTMLElement): {text: string; rect: DOMRect} {
  let node = chip.previousSibling
  // `trim` drops the no-break space that joins the word to the chip
  while (node && !(node.nodeType === Node.TEXT_NODE && node.textContent?.trim())) {
    node = node.previousSibling
  }
  if (!node) throw new Error('The chip has no word before it')
  const range = document.createRange()
  range.selectNodeContents(node)
  return {text: node.textContent?.trim() ?? '', rect: range.getBoundingClientRect()}
}

function withVariant(perspective: PerspectiveContextValue): PerspectiveContextValue {
  return {
    ...perspective,
    selectedVariantNames: ['alpha-audience'],
    selectedVariants: [alphaVariant],
  }
}

describe('document panel banners', () => {
  it('flags a deprecated type and a missing revision', async () => {
    await render(
      <TestWrapper schemaTypes={schemaTypes}>
        <BannerHarness typeName="legacyArticle" pane={{revisionNotFound: true}}>
          <DeprecatedDocumentTypeBanner />
          <RevisionNotFoundBanner />
        </BannerHarness>
      </TestWrapper>,
    )

    await expect.element(page.getByText('Use the Article type instead.')).toBeVisible()
    await expect
      .element(page.getByText(/couldn't find the document revision selected/))
      .toBeVisible()
    await settleChromaticEndState()
  })

  it('describes archived, published and archived scheduled-draft releases', async () => {
    mockReleases([], [archivedRelease, publishedRelease, archivedScheduledDraft])

    await render(
      <TestWrapper schemaTypes={schemaTypes}>
        <BannerHarness router={{params: {historyVersion: 'rWinter'}}}>
          <ArchivedReleaseDocumentBanner />
        </BannerHarness>
        <BannerHarness router={{params: {historyVersion: 'rLaunch'}}}>
          <ArchivedReleaseDocumentBanner />
        </BannerHarness>
        <BannerHarness
          perspective={{...draftsPerspective, selectedPerspectiveName: 'rArchivedDraft'}}
          router={{params: {archivedRelease: 'true'}}}
        >
          <ArchivedReleaseDocumentBanner />
        </BannerHarness>
      </TestWrapper>,
    )

    await expect.element(page.getByText('Winter campaign')).toBeVisible()
    await expect.element(page.getByText('Product launch')).toBeVisible()
    await expect.element(page.getByText('This scheduled draft is archived')).toBeVisible()
    await expect
      .element(page.getByRole('button', {name: 'Go back to published version'}).first())
      .toBeVisible()
    await settleChromaticEndState()
  })

  it('asks for a new destination when the perspective cannot hold a new document', async () => {
    mockReleases([springRelease, scheduledRelease])

    // A document that does not exist yet
    const newDocument: Partial<DocumentPaneContextValue> = {
      editState: {ready: true, draft: null, published: null, version: null} as EditStateFor,
    }

    await render(
      <TestWrapper schemaTypes={schemaTypes}>
        <BannerHarness perspective={publishedPerspective} pane={newDocument}>
          <ChooseNewDocumentDestinationBanner />
        </BannerHarness>
        <BannerHarness draftsEnabled={false} pane={newDocument}>
          <ChooseNewDocumentDestinationBanner />
        </BannerHarness>
        <BannerHarness perspective={releasePerspective(scheduledRelease)} pane={newDocument}>
          <ChooseNewDocumentDestinationBanner />
        </BannerHarness>
      </TestWrapper>,
    )

    await expect
      .poll(() => page.getByTestId('choose-new-document-destination-banner').elements().length)
      .toBe(3)
    // The inactive release, named in the sentence and in the perspective picker beside it
    await expect.element(page.getByText('Holiday campaign').first()).toBeVisible()
    await settleChromaticEndState()
  })

  it('shows the deleted document and archived release banners', async () => {
    await render(
      <TestWrapper schemaTypes={schemaTypes}>
        <BannerHarness pane={{isDeleted: true, isDeleting: false}}>
          <DeletedDocumentBanners />
        </BannerHarness>
        <BannerHarness perspective={releasePerspective(archivedRelease)}>
          <DeletedDocumentBanners />
        </BannerHarness>
      </TestWrapper>,
    )

    await expect.element(page.getByTestId('deleted-document-banner')).toBeVisible()
    await expect.element(page.getByTestId('deleted-release-banner')).toBeVisible()
    await settleChromaticEndState()
  })

  it('offers to add the document to an active release but not a scheduled one', async () => {
    // The published document has no version in the selected release
    const notInRelease: Partial<DocumentPaneContextValue> = {
      targetDocumentState: {
        status: 'ready',
        targetDocument: undefined,
        scopeId: undefined,
        variant: undefined,
        siblings: {published: publishedStub, draft: undefined, version: undefined},
      },
    }

    await render(
      <TestWrapper schemaTypes={schemaTypes}>
        <BannerHarness perspective={releasePerspective(springRelease)} pane={notInRelease}>
          <DocumentNotInReleaseBanner />
        </BannerHarness>
        <BannerHarness perspective={releasePerspective(scheduledRelease)} pane={notInRelease}>
          <DocumentNotInReleaseBanner />
        </BannerHarness>
      </TestWrapper>,
    )

    await expect.element(page.getByText('Spring launch')).toBeVisible()
    await expect.element(page.getByText('Holiday campaign')).toBeVisible()
    await expect
      .poll(() => page.getByRole('button', {name: 'Add to release'}).elements().length)
      .toBe(1)
    await settleChromaticEndState()
  })

  it('explains a missing variant version in each perspective', async () => {
    vi.mocked(useDocumentVersions).mockReturnValue({
      data: [],
      versions: [],
      loading: false,
      error: null,
    })

    await render(
      <TestWrapper schemaTypes={schemaTypes} betaFeatures={VARIANTS_ON}>
        <BannerHarness perspective={withVariant(draftsPerspective)}>
          <DocumentNotInVariantBanner bannerCase={{kind: 'create', perspective: 'drafts'}} />
        </BannerHarness>
        <BannerHarness perspective={withVariant(releasePerspective(springRelease))}>
          <DocumentNotInVariantBanner bannerCase={{kind: 'create', perspective: 'release'}} />
        </BannerHarness>
        <BannerHarness perspective={withVariant(releasePerspective(scheduledRelease))}>
          <DocumentNotInVariantBanner bannerCase={{kind: 'locked-release'}} />
        </BannerHarness>
        <BannerHarness perspective={withVariant(publishedPerspective)}>
          <DocumentNotInVariantBanner bannerCase={{kind: 'create-in-drafts'}} />
          <DocumentNotInVariantBanner bannerCase={{kind: 'switch-to-drafts'}} />
        </BannerHarness>
        <BannerHarness
          perspective={withVariant(draftsPerspective)}
          pane={{
            targetDocumentState: {
              status: 'variant-definition-document-not-found',
              requestedVariantName: 'alpha-audience',
            } as TargetDocumentState,
          }}
        >
          <VariantDefinitionNotFoundBanner />
        </BannerHarness>
      </TestWrapper>,
    )

    await expect
      .poll(
        () =>
          // The chips of the sentences on screen; a banner with a create action also keeps the
          // sentences of its other states, hidden
          [...document.querySelectorAll('[data-testid="variant-banner-variant-chip"]')].filter(
            (chip) => getComputedStyle(chip).visibility === 'visible',
          ).length,
      )
      .toBe(5)
    await expect
      .poll(() => page.getByRole('button', {name: 'Create variant'}).elements().length)
      .toBe(2)
    // In an open release the action is Add to release, as on the not-in-release banner
    await expect.element(page.getByRole('button', {name: 'Add to release'})).toBeEnabled()
    await expect.element(page.getByRole('button', {name: 'Open release'})).toBeEnabled()
    await expect.element(page.getByRole('button', {name: 'Switch to Drafts'})).toBeEnabled()
    await expect.element(page.getByText('The selected variant no longer exists.')).toBeVisible()
    await expect.element(page.getByRole('button', {name: 'Back to Default'})).toBeEnabled()
    await settleChromaticEndState()
  })

  it('truncates a long variant or release name inside the banner, next to the word before it', async () => {
    vi.mocked(useDocumentVersions).mockReturnValue({
      data: [],
      versions: [],
      loading: false,
      error: null,
    })
    const longVariant = {
      ...alphaVariant,
      metadata: {
        title: 'Returning customers in the northern region who signed up last spring',
        description: [],
      },
    } as SystemVariant
    const longRelease = release('rLong', {
      title: 'Spring campaign for returning customers in every northern market',
    })

    await render(
      <TestWrapper schemaTypes={schemaTypes} betaFeatures={VARIANTS_ON}>
        <div style={{width: 360}}>
          <BannerHarness
            perspective={{
              ...releasePerspective(longRelease),
              selectedVariantNames: ['alpha-audience'],
              selectedVariants: [longVariant],
            }}
          >
            <DocumentNotInVariantBanner bannerCase={{kind: 'create', perspective: 'release'}} />
          </BannerHarness>
        </div>
      </TestWrapper>,
    )

    const $sentence = page.getByTestId('document-not-in-variant-banner')
    await expect.element($sentence).toBeVisible()
    const sentence = $sentence.element() as HTMLElement
    const box = sentence.getBoundingClientRect()
    const chips = [...sentence.querySelectorAll<HTMLElement>('[data-inline-chip]')]
    // The variant's chip and the release's chip, each after its lead word
    expect(chips.map((chip) => leadBefore(chip).text)).toEqual(['variant', 'release'])

    for (const chip of chips) {
      const name = chip.querySelector<HTMLElement>('[data-inline-chip-name]')
      if (!name) throw new Error('The chip has no name')
      expect(name.scrollWidth).toBeGreaterThan(name.clientWidth)

      const rect = chip.getBoundingClientRect()
      expect(rect.right).toBeLessThanOrEqual(box.right + 0.5)

      const lead = leadBefore(chip).rect
      expect(lead.left).toBeGreaterThanOrEqual(box.left - 0.5)
      expect(lead.right).toBeLessThanOrEqual(rect.left + 0.5)
      expect(lead.top).toBeLessThan(rect.bottom)
      expect(lead.bottom).toBeGreaterThan(rect.top)
    }
    expect(sentence.scrollWidth).toBeLessThanOrEqual(sentence.clientWidth)
    await settleChromaticEndState()
  })

  it.each([420, 900])(
    'follows the document inventory and its form opening and closing while it is on screen, %ipx wide',
    async (width) => {
      vi.mocked(useDocumentVersions).mockReturnValue({
        data: [],
        versions: [],
        loading: false,
        error: null,
      })
      type Step = 'closed' | 'open' | 'form'
      const paramsFor: Record<Step, Record<string, string>> = {
        closed: {},
        open: {inspect: DOCUMENT_GROUP_INSPECTOR_NAME},
        form: {inspect: DOCUMENT_GROUP_INSPECTOR_NAME, [CREATE_VARIANT_PARAM]: alphaVariant._id},
      }
      function Toggling() {
        const [step, setStep] = useState<Step>('closed')
        return (
          <BannerHarness
            perspective={withVariant(draftsPerspective)}
            router={{params: paramsFor[step]}}
          >
            <div data-testid="banner-host">
              <DocumentNotInVariantBanner bannerCase={{kind: 'create', perspective: 'drafts'}} />
            </div>
            {(['closed', 'open', 'form'] as const).map((next) => (
              <button key={next} type="button" onClick={() => setStep(next)}>
                {`Go ${next}`}
              </button>
            ))}
          </BannerHarness>
        )
      }
      await render(
        <TestWrapper schemaTypes={schemaTypes} betaFeatures={VARIANTS_ON}>
          <div style={{width}}>
            <Toggling />
          </div>
        </TestWrapper>,
      )

      const $host = page.getByTestId('banner-host')
      const $filled = $host.getByRole('button', {name: 'Create variant'})
      const $link = $host.getByRole('button', {name: 'Create it in the document inventory.'})
      const $pointer = $host.getByTestId('document-not-in-variant-banner-hand-off')
      for (const step of ['closed', 'open', 'closed', 'open', 'form', 'open', 'closed'] as const) {
        await page.getByRole('button', {name: `Go ${step}`}).click()
        if (step === 'closed') {
          await expect.element($filled).toBeVisible()
          await expect.element($link).not.toBeInTheDocument()
        } else if (step === 'open') {
          await expect.element($link).toBeVisible()
          await expect.element($filled).not.toBeInTheDocument()
        } else {
          await expect.element($pointer).toBeVisible()
          await expect.element($link).not.toBeInTheDocument()
          await expect.element($filled).not.toBeInTheDocument()
        }
      }
      await settleChromaticEndState()
    },
  )

  it('keeps Add to release in an open release while the document inventory and its form open and close', async () => {
    vi.mocked(useDocumentVersions).mockReturnValue({
      data: [],
      versions: [],
      loading: false,
      error: null,
    })
    type Step = 'closed' | 'open' | 'form'
    const paramsFor: Record<Step, Record<string, string>> = {
      closed: {},
      open: {inspect: DOCUMENT_GROUP_INSPECTOR_NAME},
      form: {inspect: DOCUMENT_GROUP_INSPECTOR_NAME, [CREATE_VARIANT_PARAM]: alphaVariant._id},
    }
    function Toggling() {
      const [step, setStep] = useState<Step>('closed')
      return (
        <BannerHarness
          perspective={withVariant(releasePerspective(springRelease))}
          router={{params: paramsFor[step]}}
        >
          <div data-testid="banner-host">
            <DocumentNotInVariantBanner bannerCase={{kind: 'create', perspective: 'release'}} />
          </div>
          {(['closed', 'open', 'form'] as const).map((next) => (
            <button key={next} type="button" onClick={() => setStep(next)}>
              {`Go ${next}`}
            </button>
          ))}
        </BannerHarness>
      )
    }
    await render(
      <TestWrapper schemaTypes={schemaTypes} betaFeatures={VARIANTS_ON}>
        <Toggling />
      </TestWrapper>,
    )

    const $host = page.getByTestId('banner-host')
    const $add = $host.getByRole('button', {name: 'Add to release'})
    for (const step of ['closed', 'open', 'form', 'open', 'closed'] as const) {
      await page.getByRole('button', {name: `Go ${step}`}).click()
      await expect.element($add).toBeVisible()
      await expect.element($add).toBeEnabled()
      // Filled at every step: the inventory's Create variant is the one that steps down
      await expect.element($add).toHaveAttribute('data-mode', 'default')
      await expect
        .element($host.getByRole('button', {name: 'Create it in the document inventory.'}))
        .not.toBeInTheDocument()
      await expect
        .element($host.getByTestId('document-not-in-variant-banner-hand-off'))
        .not.toBeInTheDocument()
    }
    await settleChromaticEndState()
  })

  it('yields its create action to the open document inventory, in light and dark', async () => {
    vi.mocked(useDocumentVersions).mockReturnValue({
      data: [],
      versions: [],
      loading: false,
      error: null,
    })
    const setParams = vi.fn()
    const draftsBanner = (scheme: 'light' | 'dark', testId: string) => (
      <ThemeColorProvider scheme={scheme}>
        <div data-testid={testId}>
          <BannerHarness
            perspective={withVariant(draftsPerspective)}
            router={{params: {inspect: DOCUMENT_GROUP_INSPECTOR_NAME}, setParams}}
          >
            <DocumentNotInVariantBanner bannerCase={{kind: 'create', perspective: 'drafts'}} />
          </BannerHarness>
        </div>
      </ThemeColorProvider>
    )

    await render(
      <TestWrapper schemaTypes={schemaTypes} betaFeatures={VARIANTS_ON}>
        {/* Closed inventory: the filled button */}
        <BannerHarness perspective={withVariant(draftsPerspective)}>
          <DocumentNotInVariantBanner bannerCase={{kind: 'create', perspective: 'drafts'}} />
        </BannerHarness>
        {/* Open inventory: the link, in both schemes */}
        {draftsBanner('light', 'light-banner')}
        {draftsBanner('dark', 'dark-banner')}
        {/* Open inventory with its Create variant form open: the pointer only */}
        <BannerHarness
          perspective={withVariant(draftsPerspective)}
          router={{
            params: {
              inspect: DOCUMENT_GROUP_INSPECTOR_NAME,
              [CREATE_VARIANT_PARAM]: alphaVariant._id,
            },
          }}
        >
          <DocumentNotInVariantBanner bannerCase={{kind: 'create', perspective: 'drafts'}} />
        </BannerHarness>
      </TestWrapper>,
    )

    const linkName = 'Create it in the document inventory.'
    await expect
      .poll(() => page.getByRole('button', {name: 'Create variant'}).elements().length)
      .toBe(1)
    await expect.poll(() => page.getByRole('button', {name: linkName}).elements().length).toBe(2)
    // The pointer on screen; every stacked banner also keeps it, hidden, for its height
    await expect
      .element(page.getByTestId('document-not-in-variant-banner-hand-off'))
      .toHaveTextContent('Finish creating it in the document inventory.')

    // A real button, reached from the keyboard
    const $lightLink = page.getByTestId('light-banner').getByRole('button', {name: linkName})
    ;($lightLink.element() as HTMLElement).focus()
    await userEvent.keyboard('{Shift>}{Tab}{/Shift}{Tab}')
    await expect.element($lightLink).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    expect(setParams).toHaveBeenCalledWith({
      inspect: DOCUMENT_GROUP_INSPECTOR_NAME,
      [CREATE_VARIANT_PARAM]: alphaVariant._id,
    })
    await settleChromaticEndState()
  })

  it('explains missing update and create permissions', async () => {
    await render(
      <TestWrapper schemaTypes={schemaTypes}>
        <BannerHarness pane={{permissions: {granted: false, reason: ''}}}>
          <InsufficientPermissionBanner />
        </BannerHarness>
        {/* A document that does not exist yet needs the permission to create it */}
        <BannerHarness
          pane={{
            permissions: {granted: false, reason: ''},
            value: {_id: DOCUMENT_ID, _type: 'article'},
          }}
        >
          <InsufficientPermissionBanner />
        </BannerHarness>
      </TestWrapper>,
    )

    await expect.poll(() => page.getByTestId('permission-check-banner').elements().length).toBe(2)
    await expect.element(page.getByText(/permission to edit this document/)).toBeVisible()
    await expect.element(page.getByText(/permission to publish this document/)).toBeVisible()
    await settleChromaticEndState()
  })

  it('offers to resolve an obsolete draft', async () => {
    const leftoverDraft: Partial<DocumentPaneContextValue> = {
      targetDocumentState: readyState({published: publishedStub, draft: draftStub}),
    }

    await render(
      <TestWrapper schemaTypes={schemaTypes}>
        {/* The diff view the `sanity/diff-view` plugin's document layout provides */}
        <DiffViewContext value={{navigateDiffView: noop, compareVersions: undefined}}>
          {/* A draft left over while the draft model is off */}
          <BannerHarness draftsEnabled={false} pane={leftoverDraft}>
            <ObsoleteDraftBanner />
          </BannerHarness>
          {/* A draft of a live-edit type */}
          <BannerHarness typeName="liveEditArticle" pane={leftoverDraft}>
            <ObsoleteDraftBanner />
          </BannerHarness>
        </DiffViewContext>
      </TestWrapper>,
    )

    await expect.poll(() => page.getByTestId('live-edit-type-banner').elements().length).toBe(2)
    await expect.element(page.getByRole('button', {name: 'Compare draft'}).first()).toBeEnabled()

    await settleChromaticEndState()
  })

  it('links to the release that holds the only versions of the document', async () => {
    const versionId = `versions.rSpring.${DOCUMENT_ID}`
    mockReleases([springRelease, summerRelease, autumnRelease])
    vi.mocked(useOnlyHasVersions).mockReturnValue(true)
    vi.mocked(useDocumentVersions).mockImplementation(({documentId}) => ({
      data:
        documentId === versionId
          ? [versionId]
          : [versionId, `versions.rSummer.${DOCUMENT_ID}`, `versions.rAutumn.${DOCUMENT_ID}`],
      versions: [],
      loading: false,
      error: null,
    }))

    await render(
      <TestWrapper schemaTypes={schemaTypes}>
        <BannerHarness pane={{displayed: {_id: versionId, _type: 'article'}}}>
          <OpenReleaseToEditBanner />
        </BannerHarness>
        <BannerHarness
          pane={{displayed: {_id: `versions.rSpring.${DOCUMENT_ID}-other`, _type: 'article'}}}
        >
          <OpenReleaseToEditBanner />
        </BannerHarness>
      </TestWrapper>,
    )

    await expect
      .poll(() => page.getByTestId('open-release-to-edit-banner').elements().length)
      .toBe(2)
    await expect.element(page.getByText(/and 2 more releases/)).toBeVisible()
    await settleChromaticEndState()
  })

  it('warns when the parent document changed or removed the reference', async () => {
    const parentPane = {
      id: 'parent-pane',
      type: 'document',
      options: {id: 'parent-1', type: 'article'},
    } as PaneNode
    const panes = {
      paneDataItems: [
        {
          active: false,
          childItemId: DOCUMENT_ID,
          index: 1,
          itemId: 'parent-1',
          groupIndex: 1,
          key: 'parent',
          pane: parentPane,
          params: {},
          path: 'parent-1',
          payload: undefined,
          selected: false,
          siblingIndex: 0,
          maximized: false,
        },
      ],
      routerPanes: [],
      resolvedPanes: [],
      maximizedPane: null,
      setMaximizedPane: noop,
    } as Panes

    function editStateFor(featured: string | undefined): EditStateFor {
      return {
        id: 'parent-1',
        type: 'article',
        transactionSyncLock: null,
        draft: null,
        published: {
          _id: 'parent-1',
          _type: 'article',
          _rev: 'rev-parent',
          _createdAt: CREATED_AT,
          _updatedAt: UPDATED_AT,
          ...(featured ? {featured: {_type: 'reference', _ref: featured}} : {}),
        } as SanityDocument,
        version: null,
        liveEdit: false,
        liveEditSchemaType: false,
        ready: true,
        release: undefined,
        scopeId: undefined,
      }
    }

    const parentEditState$ = new BehaviorSubject(editStateFor('article-2'))
    const {useDocumentStore: useRealDocumentStore} = await vi.importActual<{
      useDocumentStore: typeof useDocumentStore
    }>('../../../../../../core/store/datastores')
    vi.mocked(useDocumentStore).mockImplementation(function useDocumentStoreWithParent() {
      const store = useRealDocumentStore()
      return useMemo(
        () => ({...store, pair: {...store.pair, editState: () => parentEditState$}}),
        [store],
      )
    })

    await render(
      <TestWrapper schemaTypes={schemaTypes}>
        <BannerHarness
          router={{
            params: {parentRefPath: 'featured'},
            routerPanesState: [[], [{id: DOCUMENT_ID}]],
          }}
          panes={panes}
        >
          <ReferenceChangedBanner />
        </BannerHarness>
      </TestWrapper>,
    )
    await expect.element(page.getByRole('button', {name: 'Reload reference'})).toBeVisible()
    await settleChromaticEndState()
    await takeSnapshot('reference-changed')

    parentEditState$.next(editStateFor(undefined))

    await expect.element(page.getByRole('link', {name: 'Close reference'})).toBeVisible()
    await settleChromaticEndState()
  })

  it('shows scheduled release and scheduled draft override banners', async () => {
    const scheduledDraftVersion = `versions.rScheduledDraft.${DOCUMENT_ID}`
    mockReleases([scheduledRelease, scheduledDraftRelease])
    vi.mocked(useDocumentVersions).mockReturnValue({
      data: [scheduledDraftVersion],
      versions: [
        {
          ...stub(scheduledDraftVersion, 'rScheduledDraft'),
          _system: {
            bundleId: 'rScheduledDraft',
            group: {_ref: DOCUMENT_ID, _weak: true},
            release: {_ref: scheduledDraftRelease._id, _weak: true},
          },
        } as VersionInfoDocumentStub,
      ],
      loading: false,
      error: null,
    })
    // The scheduled draft is based on an earlier revision than the draft in view
    vi.mocked(useScheduledDraftDocument).mockReturnValue({
      firstDocument: {
        _id: scheduledDraftVersion,
        _type: 'article',
        _rev: 'rev-scheduled',
        _createdAt: CREATED_AT,
        _updatedAt: UPDATED_AT,
        _system: {base: {id: DOCUMENT_ID, rev: 'rev-earlier'}},
      } as SanityDocument,
      firstDocumentPreview: undefined,
      firstDocumentValidation: undefined,
      documentsCount: 1,
      loading: false,
      error: null,
      previewLoading: false,
    })

    await render(
      <TestWrapper schemaTypes={schemaTypes}>
        <BannerHarness
          perspective={releasePerspective(scheduledRelease)}
          pane={{displayed: {_id: `versions.rScheduled.${DOCUMENT_ID}`, _type: 'article'}}}
        >
          <ScheduledReleaseBanner />
        </BannerHarness>
        <BannerHarness
          perspective={releasePerspective(scheduledDraftRelease)}
          pane={{displayed: {_id: scheduledDraftVersion, _type: 'article'}}}
        >
          <ScheduledReleaseBanner />
        </BannerHarness>
        <BannerHarness
          pane={{
            displayed: {_id: `drafts.${DOCUMENT_ID}`, _type: 'article', _rev: 'rev-2'},
          }}
        >
          <ScheduledDraftOverrideBanner />
        </BannerHarness>
      </TestWrapper>,
    )

    await expect.poll(() => page.getByTestId('scheduled-release-banner').elements().length).toBe(2)
    await expect
      .poll(() => page.getByRole('button', {name: 'Pause to edit'}).elements().length)
      .toBe(1)
    await expect.element(page.getByText(/A scheduled draft for this document exists/)).toBeVisible()
    await settleChromaticEndState()
  })

  it('points to the draft from the published perspective', async () => {
    await render(
      <TestWrapper schemaTypes={schemaTypes}>
        <BannerHarness
          perspective={publishedPerspective}
          pane={{targetDocumentState: readyState({published: publishedStub, draft: draftStub})}}
        >
          <SeeDraftBanner />
        </BannerHarness>
      </TestWrapper>,
    )

    await expect.element(page.getByTestId('see-draft-banner')).toBeVisible()
    await settleChromaticEndState()
  })

  it('warns that the release will unpublish the document', async () => {
    await render(
      <TestWrapper schemaTypes={schemaTypes}>
        <BannerHarness
          perspective={releasePerspective(springRelease)}
          pane={{
            value: {
              _id: `versions.rSpring.${DOCUMENT_ID}`,
              _type: 'article',
              _createdAt: CREATED_AT,
              _updatedAt: CREATED_AT,
              _rev: 'rev-1',
              _system: {delete: true},
            },
          }}
        >
          <UnpublishedDocumentBanner />
        </BannerHarness>
      </TestWrapper>,
    )

    await expect.element(page.getByText('Spring launch')).toBeVisible()
    await settleChromaticEndState()
  })

  it('shows the canvas link for a locked and an editable document', async () => {
    vi.mocked(useCanvasNavigate).mockReturnValue({isAvailable: true, openCanvas: noop})
    vi.mocked(useCanvasCompanionDoc).mockImplementation((documentId) => ({
      isLinked: true,
      isLockedByCanvas: documentId === DOCUMENT_ID,
      loading: false,
      companionDoc: {
        _id: `companion-${documentId}`,
        canvasDocumentId: 'canvas-1',
        studioDocumentId: documentId,
        isStudioDocumentEditable: documentId !== DOCUMENT_ID,
      },
    }))

    await render(
      <TestWrapper schemaTypes={schemaTypes}>
        <BannerHarness>
          <CanvasLinkedBanner />
        </BannerHarness>
        <BannerHarness pane={{displayed: {_id: 'drafts.article-2', _type: 'article'}}}>
          <CanvasLinkedBanner />
        </BannerHarness>
      </TestWrapper>,
    )

    await expect
      .poll(() => page.getByRole('button', {name: 'Edit in Canvas'}).elements().length)
      .toBe(2)
    await settleChromaticEndState()
  })
})
