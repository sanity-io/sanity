import {type ReleaseDocument, type SanityDocument} from '@sanity/client'
import {render, screen, waitFor} from '@testing-library/react'
import {type PerspectiveContextValue, usePerspective} from 'sanity'
import {beforeEach, describe, expect, it, type Mock, vi} from 'vitest'

import {createTestProvider} from '../../../../../../../test/testUtils/TestProvider'
import {useFilteredReleases} from '../../../../../../core/hooks/useFilteredReleases'
import {type TargetDocumentState} from '../../../../../../core/hooks/useTargetDocumentState'
import {useDocumentVersions} from '../../../../../../core/releases/hooks/useDocumentVersions'
import {type VersionInfoDocumentStub} from '../../../../../../core/releases/store/types'
import {useScheduledDraftDocument} from '../../../../../../core/singleDocRelease/hooks/useScheduledDraftDocument'
import {structureUsEnglishLocaleBundle} from '../../../../../i18n'
import {useDocumentPane} from '../../../useDocumentPane'
import {DocumentBannerView} from '../DocumentBanner'
import {
  isScheduledDraftOverridden,
  useScheduledDraftOverrideBanner,
} from '../ScheduledDraftOverrideBanner'

vi.mock('../../../useDocumentPane', () => ({useDocumentPane: vi.fn()}))
vi.mock('sanity', async () => {
  const sanity = await vi.importActual('sanity')
  return {...sanity, usePerspective: vi.fn()}
})
vi.mock('../../../../../components/paneRouter/usePaneRouter', () => ({
  usePaneRouter: vi.fn(() => ({params: {}})),
}))
vi.mock('../../../../../../core/hooks/useFilteredReleases', async (importOriginal) => ({
  ...(await importOriginal()),
  useFilteredReleases: vi.fn(),
}))
vi.mock('../../../../../../core/releases/hooks/useDocumentVersions', async (importOriginal) => ({
  ...(await importOriginal()),
  useDocumentVersions: vi.fn(),
}))
vi.mock(
  '../../../../../../core/singleDocRelease/hooks/useScheduledDraftDocument',
  async (importOriginal) => ({
    ...(await importOriginal()),
    useScheduledDraftDocument: vi.fn(),
  }),
)

const mockUseDocumentPane = useDocumentPane as Mock<typeof useDocumentPane>
const mockUsePerspective = usePerspective as Mock<typeof usePerspective>
const mockUseFilteredReleases = useFilteredReleases as Mock<typeof useFilteredReleases>
const mockUseDocumentVersions = useDocumentVersions as Mock<typeof useDocumentVersions>
const mockUseScheduledDraftDocument = useScheduledDraftDocument as Mock<
  typeof useScheduledDraftDocument
>

const DOCUMENT_ID = 'doc1'
const RELEASE_NAME = 'rScheduledDraft'

const scheduledDraftRelease = {
  _id: `_.releases.${RELEASE_NAME}`,
  _type: 'system.release',
  name: RELEASE_NAME,
  state: 'scheduled',
  metadata: {title: 'Scheduled draft', releaseType: 'scheduled', cardinality: 'one'},
} as ReleaseDocument

const scheduledVersion = {
  _id: `versions.${RELEASE_NAME}.${DOCUMENT_ID}`,
  _system: {bundleId: RELEASE_NAME, release: {_ref: scheduledDraftRelease._id}},
} as VersionInfoDocumentStub

function createDraft(id: string, rev: string): Partial<SanityDocument> {
  return {_id: `drafts.${id}`, _rev: rev}
}

function createScheduledDraft(id: string, baseRev: string): SanityDocument {
  return {
    _id: `versions.${RELEASE_NAME}.${id}`,
    _type: 'article',
    _rev: 'rev-scheduled',
    _createdAt: '2025-01-02T12:00:00Z',
    _updatedAt: '2025-01-03T12:00:00Z',
    _system: {base: {id, rev: baseRev}},
  }
}

function ScheduledDraftOverrideBanner() {
  return <DocumentBannerView banner={useScheduledDraftOverrideBanner()} />
}

async function renderBanner({
  selectedPerspective = 'drafts',
  draft = createDraft(DOCUMENT_ID, 'rev-different'),
  scheduledDraft = createScheduledDraft(DOCUMENT_ID, 'rev-base'),
}: {
  selectedPerspective?: PerspectiveContextValue['selectedPerspective']
  draft?: Partial<SanityDocument>
  scheduledDraft?: SanityDocument
} = {}) {
  const pane: Partial<ReturnType<typeof useDocumentPane>> = {
    documentId: DOCUMENT_ID,
    displayed: draft,
    targetDocumentState: {status: 'ready', variant: undefined} as TargetDocumentState,
    views: [],
    activeViewId: null,
    isPermissionsLoading: false,
  }
  mockUseDocumentPane.mockReturnValue(pane as ReturnType<typeof useDocumentPane>)
  mockUsePerspective.mockReturnValue({selectedPerspective} as PerspectiveContextValue)
  mockUseScheduledDraftDocument.mockImplementation((releaseDocumentId) => ({
    firstDocument: releaseDocumentId ? scheduledDraft : undefined,
    firstDocumentPreview: undefined,
    firstDocumentValidation: undefined,
    documentsCount: releaseDocumentId ? 1 : 0,
    loading: false,
    error: null,
    previewLoading: false,
  }))

  const wrapper = await createTestProvider({resources: [structureUsEnglishLocaleBundle]})
  return render(<ScheduledDraftOverrideBanner />, {wrapper})
}

describe('isScheduledDraftOverridden', () => {
  it('holds when the draft moved on from the revision the schedule is based on', () => {
    expect(
      isScheduledDraftOverridden({
        draftDocument: createDraft(DOCUMENT_ID, 'rev-different'),
        scheduledDraftDocument: createScheduledDraft(DOCUMENT_ID, 'rev-base'),
      }),
    ).toBe(true)
  })

  it('does not hold when the draft is the revision the schedule is based on', () => {
    expect(
      isScheduledDraftOverridden({
        draftDocument: createDraft(DOCUMENT_ID, 'rev-same'),
        scheduledDraftDocument: createScheduledDraft(DOCUMENT_ID, 'rev-same'),
      }),
    ).toBe(false)
  })

  it('does not hold without a draft or a scheduled draft', () => {
    expect(
      isScheduledDraftOverridden({draftDocument: null, scheduledDraftDocument: undefined}),
    ).toBe(false)
  })

  it('does not hold when the scheduled draft is of another document', () => {
    expect(
      isScheduledDraftOverridden({
        draftDocument: createDraft(DOCUMENT_ID, 'rev-base'),
        scheduledDraftDocument: createScheduledDraft('doc2', 'rev-base'),
      }),
    ).toBe(false)
  })
})

describe('ScheduledDraftOverrideBanner', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUseFilteredReleases.mockReturnValue({
      currentReleases: [scheduledDraftRelease],
      notCurrentReleases: [],
      inCreation: null,
    })
    mockUseDocumentVersions.mockReturnValue({
      data: [scheduledVersion._id],
      versions: [scheduledVersion],
      loading: false,
      error: null,
    })
  })

  it('shows the banner when the draft moved on from the scheduled draft', async () => {
    await renderBanner()

    await waitFor(() => {
      expect(screen.getByText(/a scheduled draft for this document exists/i)).toBeInTheDocument()
    })
    expect(mockUseScheduledDraftDocument).toHaveBeenCalledWith(scheduledDraftRelease._id)
  })

  it('hides the banner when the draft is the revision the schedule is based on', async () => {
    await renderBanner({
      draft: createDraft(DOCUMENT_ID, 'rev-same'),
      scheduledDraft: createScheduledDraft(DOCUMENT_ID, 'rev-same'),
    })

    expect(
      screen.queryByText(/a scheduled draft for this document exists/i),
    ).not.toBeInTheDocument()
  })

  it('does not fetch the scheduled draft outside the drafts perspective', async () => {
    await renderBanner({selectedPerspective: 'published'})

    expect(
      screen.queryByText(/a scheduled draft for this document exists/i),
    ).not.toBeInTheDocument()
    expect(mockUseScheduledDraftDocument).not.toHaveBeenCalledWith(scheduledDraftRelease._id)
  })
})
