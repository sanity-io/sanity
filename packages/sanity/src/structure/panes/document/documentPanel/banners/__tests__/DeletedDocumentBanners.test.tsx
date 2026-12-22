import {render, screen, waitFor} from '@testing-library/react'
import {type ReleaseDocument, usePerspective} from 'sanity'
import {describe, expect, it, type Mock, vi} from 'vitest'

import {createTestProvider} from '../../../../../../../test/testUtils/TestProvider'
import {useActiveReleases} from '../../../../../../core/releases/store/useActiveReleases'
import {useReleasesIds} from '../../../../../../core/releases/store/useReleasesIds'
import {LATEST} from '../../../../../../core/releases/util/const'
import {structureUsEnglishLocaleBundle} from '../../../../../i18n'
import {useDocumentPane} from '../../../useDocumentPane'
import {useArchivedSelectedReleaseBanner, useDeletedDocumentBanner} from '../DeletedDocumentBanners'
import {DocumentBannerView} from '../DocumentBanner'

vi.mock('../../../useDocumentPane', () => ({
  useDocumentPane: vi.fn(),
}))

vi.mock('sanity', async () => {
  const sanity = await vi.importActual('sanity')
  return {
    ...sanity,
    usePerspective: vi.fn(),
  }
})
vi.mock('../../../../../../core/releases/store/useReleasesIds', async (importOriginal) => ({
  ...(await importOriginal()),
  useReleasesIds: vi.fn(),
}))
vi.mock('../../../../../../core/releases/store/useActiveReleases', async (importOriginal) => ({
  ...(await importOriginal()),
  useActiveReleases: vi.fn(),
}))
vi.mock('../../../../../../core/releases/store/useArchivedReleases', async (importOriginal) => ({
  ...(await importOriginal()),
  useArchivedReleases: vi.fn(),
}))

const mockUseDocumentPane = useDocumentPane as Mock<typeof useDocumentPane>
const mockUseReleasesIds = useReleasesIds as Mock<typeof useReleasesIds>
const mockUseActiveReleases = useActiveReleases as Mock<typeof useActiveReleases>
const mockUsePerspective = usePerspective as Mock<typeof usePerspective>

/** The pane values both banners read besides the ones each test sets. */
const PANE: Partial<ReturnType<typeof useDocumentPane>> = {
  ready: true,
  views: [],
  activeViewId: null,
  isPermissionsLoading: false,
  editState: null,
}

function DeletedDocumentBanners() {
  const deleted = useDeletedDocumentBanner()
  const archived = useArchivedSelectedReleaseBanner()
  return <DocumentBannerView banner={deleted ?? archived} />
}

const renderTest = async () => {
  const wrapper = await createTestProvider({resources: [structureUsEnglishLocaleBundle]})

  return render(<DeletedDocumentBanners />, {wrapper})
}

describe('DeletedDocumentBanners', () => {
  it('does not show either banner when document is not deleted', async () => {
    mockUsePerspective.mockReturnValue({selectedPerspective: {_id: 'test'}} as ReturnType<
      typeof usePerspective
    >)
    mockUseActiveReleases.mockReturnValue({
      data: [],
      byId: new Map(),
      dispatch: vi.fn(),
      loading: false,
    })
    mockUseReleasesIds.mockReturnValue({
      releasesIds: [],
    })
    mockUseDocumentPane.mockReturnValue({
      ...PANE,
      isDeleted: false,
      isDeleting: false,
      documentId: 'test',
    } as ReturnType<typeof useDocumentPane>)

    await renderTest()
    expect(screen.queryByTestId('deleted-document-banner')).toBeNull()
    expect(screen.queryByTestId('deleted-release-banner')).toBeNull()
  })

  it('prefers to show release deleted banner when document was in a release', async () => {
    const mockReleaseDocument = {
      _id: '_.releases.rtest',
      _type: 'system.release',
      state: 'archived',
    } as ReleaseDocument
    mockUsePerspective.mockReturnValue({selectedPerspective: mockReleaseDocument} as ReturnType<
      typeof usePerspective
    >)
    mockUseActiveReleases.mockReturnValue({
      data: [mockReleaseDocument],
      byId: new Map([[mockReleaseDocument._id, mockReleaseDocument]]),
      dispatch: vi.fn(),
      loading: false,
    })
    mockUseReleasesIds.mockReturnValue({
      releasesIds: [mockReleaseDocument._id],
    })
    mockUseDocumentPane.mockReturnValue({
      ...PANE,
      documentId: 'foo',
      isDeleted: true,
      isDeleting: false,
    } as ReturnType<typeof useDocumentPane>)

    await renderTest()

    const fallbackBanner = screen.queryByTestId('deleted-document-banner')
    const bundleBanner = screen.queryByTestId('deleted-release-banner')
    expect(fallbackBanner).toBeNull()
    expect(bundleBanner).toBeInTheDocument()
    expect(bundleBanner).toHaveTextContent("The 'Untitled release' release has been archived.")
  })

  it('shows the fallback document deleted banner when document was not in a release', async () => {
    const mockBundleDocument: ReleaseDocument = {_id: 'test', state: 'archived'} as ReleaseDocument

    mockUsePerspective.mockReturnValue({
      selectedPerspective: LATEST,
    } as unknown as ReturnType<typeof usePerspective>)

    mockUseActiveReleases.mockReturnValue({
      data: [mockBundleDocument],
      byId: new Map([[mockBundleDocument._id, mockBundleDocument]]),
      dispatch: vi.fn(),
      loading: false,
    })

    mockUseReleasesIds.mockReturnValue({
      releasesIds: [mockBundleDocument._id],
    })

    mockUseDocumentPane.mockReturnValue({
      ...PANE,
      isDeleted: true,
      isDeleting: false,
      documentId: 'test-document',
    } as ReturnType<typeof useDocumentPane>)

    await renderTest()

    await waitFor(() => {
      expect(screen.getByTestId('deleted-document-banner')).toBeInTheDocument()
    })
    expect(screen.queryByTestId('deleted-release-banner')).toBeNull()
  })

  it('shows the deleted document banner while the permissions load', async () => {
    mockUsePerspective.mockReturnValue({
      selectedPerspective: 'drafts',
    } as ReturnType<typeof usePerspective>)
    mockUseDocumentPane.mockReturnValue({
      ...PANE,
      isPermissionsLoading: true,
      isDeleted: true,
      isDeleting: false,
      documentId: 'test-document',
    } as ReturnType<typeof useDocumentPane>)

    await renderTest()

    await waitFor(() => {
      expect(screen.getByTestId('deleted-document-banner')).toBeInTheDocument()
    })
  })
})
