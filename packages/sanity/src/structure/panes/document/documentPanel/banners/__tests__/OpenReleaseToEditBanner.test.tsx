import {render, screen} from '@testing-library/react'
import {userEvent} from '@testing-library/user-event'
import {type PerspectiveContextValue, type ReleaseDocument, usePerspective} from 'sanity'
import {beforeEach, describe, expect, it, type Mock, vi} from 'vitest'

import {createTestProvider} from '../../../../../../../test/testUtils/TestProvider'
import {useSetPerspective} from '../../../../../../core/perspective/useSetPerspective'
import {useDocumentVersions} from '../../../../../../core/releases/hooks/useDocumentVersions'
import {useOnlyHasVersions} from '../../../../../../core/releases/hooks/useOnlyHasVersions'
import {useActiveReleases} from '../../../../../../core/releases/store/useActiveReleases'
import {getReleaseIdFromReleaseDocumentId} from '../../../../../../core/releases/util/getReleaseIdFromReleaseDocumentId'
import {structureUsEnglishLocaleBundle} from '../../../../../i18n'
import {useDocumentPane} from '../../../useDocumentPane'
import {DocumentBannerView} from '../DocumentBanner'
import {useOpenReleaseToEditBanner} from '../OpenReleaseToEditBanner'

vi.mock('../../../useDocumentPane', () => ({
  useDocumentPane: vi.fn(),
}))
vi.mock('sanity', async () => {
  const sanity = await vi.importActual('sanity')
  return {...sanity, usePerspective: vi.fn()}
})
vi.mock('../../../../../../core/releases/hooks/useOnlyHasVersions', async (importOriginal) => ({
  ...(await importOriginal()),
  useOnlyHasVersions: vi.fn(),
}))
vi.mock('../../../../../../core/releases/hooks/useDocumentVersions', async (importOriginal) => ({
  ...(await importOriginal()),
  useDocumentVersions: vi.fn(),
}))
vi.mock('../../../../../../core/releases/store/useActiveReleases', async (importOriginal) => ({
  ...(await importOriginal()),
  useActiveReleases: vi.fn(),
}))
vi.mock('../../../../../../core/perspective/useSetPerspective', async (importOriginal) => ({
  ...(await importOriginal()),
  useSetPerspective: vi.fn(),
}))

const mockUseDocumentPane = useDocumentPane as Mock<typeof useDocumentPane>
const mockUsePerspective = usePerspective as Mock<typeof usePerspective>
const mockUseActiveReleases = useActiveReleases as Mock<typeof useActiveReleases>
const mockUseOnlyHasVersions = useOnlyHasVersions as Mock<typeof useOnlyHasVersions>
const mockUseDocumentVersions = useDocumentVersions as Mock<typeof useDocumentVersions>
const mockUseSetPerspective = useSetPerspective as Mock<typeof useSetPerspective>

// @ts-expect-error -- pre-existing, fix later
const release1: ReleaseDocument = {
  _rev: 'activeRev',
  _id: '_.releases.rActive',
  _type: 'system.release',
  _createdAt: '2023-10-10T08:00:00Z',
  _updatedAt: '2023-10-10T09:00:00Z',
  state: 'active',
  metadata: {
    title: 'active Release',
    releaseType: 'scheduled',
    intendedPublishAt: '2023-10-10T10:00:00.000Z',
    description: 'active Release description',
  },
}

const versionId = `versions.${getReleaseIdFromReleaseDocumentId(release1._id)}.test`

function OpenReleaseToEditBanner() {
  return <DocumentBannerView banner={useOpenReleaseToEditBanner()} />
}

async function renderBanner({
  displayedId,
  selectedPerspective,
  onlyHasVersions,
}: {
  displayedId: string
  selectedPerspective: PerspectiveContextValue['selectedPerspective']
  onlyHasVersions: boolean
}) {
  const pane: Partial<ReturnType<typeof useDocumentPane>> = {
    documentId: 'test',
    displayed: {_id: displayedId},
    views: [],
    activeViewId: null,
    isPermissionsLoading: false,
  }
  mockUseDocumentPane.mockReturnValue(pane as ReturnType<typeof useDocumentPane>)
  mockUsePerspective.mockReturnValue({selectedPerspective} as PerspectiveContextValue)
  mockUseOnlyHasVersions.mockReturnValue(onlyHasVersions)

  const wrapper = await createTestProvider({resources: [structureUsEnglishLocaleBundle]})
  return render(<OpenReleaseToEditBanner />, {wrapper})
}

describe('OpenReleaseToEditbanner', () => {
  const setPerspective = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
    mockUseActiveReleases.mockReturnValue({
      data: [release1],
      byId: new Map([[release1._id, release1]]),
      dispatch: vi.fn(),
      loading: false,
    })
    mockUseDocumentVersions.mockReturnValue({
      data: [versionId],
      versions: [],
      loading: false,
      error: null,
    })
    mockUseSetPerspective.mockReturnValue(setPerspective)
  })

  it('does not show when is draft', async () => {
    await renderBanner({
      displayedId: 'drafts.test',
      selectedPerspective: 'drafts',
      onlyHasVersions: false,
    })

    expect(screen.queryByTestId('open-release-to-edit-banner')).toBeNull()
  })

  it('does not show when is published', async () => {
    await renderBanner({
      displayedId: 'test',
      selectedPerspective: 'published',
      onlyHasVersions: false,
    })

    expect(screen.queryByTestId('open-release-to-edit-banner')).toBeNull()
  })

  it('does not show if it only has versions, no draft or publish but is showing a version', async () => {
    await renderBanner({
      displayedId: versionId,
      selectedPerspective: release1,
      onlyHasVersions: true,
    })

    expect(screen.queryByTestId('open-release-to-edit-banner')).toBeNull()
  })

  it('opens the release of the displayed version from the drafts perspective', async () => {
    await renderBanner({
      displayedId: versionId,
      selectedPerspective: 'drafts',
      onlyHasVersions: true,
    })

    expect(await screen.findByTestId('open-release-to-edit-banner')).toHaveTextContent(
      'active Release',
    )
    await userEvent.click(screen.getByRole('button', {name: 'Open release to edit'}))
    expect(setPerspective).toHaveBeenCalledWith('rActive')
  })
})
