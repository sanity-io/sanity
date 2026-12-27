import {type ReleaseDocument} from '@sanity/client'
import {render, screen, waitFor} from '@testing-library/react'
import {type PerspectiveContextValue, usePerspective} from 'sanity'
import {beforeEach, describe, expect, it, type Mock, vi} from 'vitest'

import {createTestProvider} from '../../../../../../../test/testUtils/TestProvider'
import {useArchivedReleases} from '../../../../../../core/releases/store/useArchivedReleases'
import {structureUsEnglishLocaleBundle} from '../../../../../i18n'
import {useArchivedReleaseDocumentBanner} from '../ArchivedReleaseDocumentBanner'
import {DocumentBannerView} from '../DocumentBanner'

vi.mock('sanity', async () => {
  const sanity = await vi.importActual('sanity')
  return {...sanity, usePerspective: vi.fn()}
})

vi.mock('../../../../../../core/releases/store/useArchivedReleases', async (importOriginal) => ({
  ...(await importOriginal()),
  useArchivedReleases: vi.fn(),
}))

// NOTE: the banner imports `usePaneRouter` directly from
// `../../../../components/paneRouter/usePaneRouter`, so the mock must target that
// exact module specifier — mocking the `../components` barrel does not intercept it.
vi.mock('../../../../../components/paneRouter/usePaneRouter', () => ({
  usePaneRouter: vi.fn(() => ({
    params: {},
    setParams: vi.fn(),
  })),
}))

const {usePaneRouter} = vi.mocked(
  await import('../../../../../components/paneRouter/usePaneRouter'),
)

const mockUseArchivedReleases = useArchivedReleases as Mock<typeof useArchivedReleases>
const mockUsePerspective = usePerspective as Mock<typeof usePerspective>

function ArchivedReleaseDocumentBanner() {
  return <DocumentBannerView banner={useArchivedReleaseDocumentBanner()} />
}

function selectPerspective(selectedPerspectiveName: string | undefined) {
  mockUsePerspective.mockReturnValue({selectedPerspectiveName} as PerspectiveContextValue)
}

// @ts-expect-error -- pre-existing, fix later
const archivedScheduledDraft: ReleaseDocument = {
  _rev: 'rev1',
  _id: '_.releases.rScheduledDraft',
  _type: 'system.release',
  _createdAt: '2023-10-10T08:00:00Z',
  _updatedAt: '2023-10-10T09:00:00Z',
  state: 'archived',
  metadata: {
    title: 'My Scheduled Draft',
    releaseType: 'scheduled',
    intendedPublishAt: '2023-10-10T10:00:00.000Z',
    description: 'A scheduled draft that was archived',
    cardinality: 'one',
  },
}

// @ts-expect-error -- pre-existing, fix later
const archivedRelease: ReleaseDocument = {
  _rev: 'rev2',
  _id: '_.releases.rArchivedRelease',
  _type: 'system.release',
  _createdAt: '2023-10-10T08:00:00Z',
  _updatedAt: '2023-10-10T09:00:00Z',
  state: 'archived',
  metadata: {
    title: 'My Archived Release',
    releaseType: 'asap',
    description: 'A release that was archived',
  },
}

describe('ArchivedReleaseDocumentBanner', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    selectPerspective(undefined)
  })

  it('finds the archived release using the historyVersion param', async () => {
    mockUseArchivedReleases.mockReturnValue({
      data: [archivedRelease],
      loading: false,
    })

    usePaneRouter.mockReturnValue({
      params: {historyVersion: 'rArchivedRelease'},
      setParams: vi.fn(),
    } as any)

    const wrapper = await createTestProvider({resources: [structureUsEnglishLocaleBundle]})
    render(<ArchivedReleaseDocumentBanner />, {wrapper})

    // Assert on the specific release title so the test proves the release was
    // actually resolved via the historyVersion param — the generic archived-release
    // fallback text also contains "archived" and would pass even without a match.
    await waitFor(() => {
      expect(screen.getByText(/My Archived Release/)).toBeInTheDocument()
    })
  })

  it('finds an archived scheduled draft selected as the perspective', async () => {
    mockUseArchivedReleases.mockReturnValue({
      data: [archivedScheduledDraft],
      loading: false,
    })
    selectPerspective('rScheduledDraft')

    usePaneRouter.mockReturnValue({
      params: {scheduledDraft: 'rScheduledDraft'},
      setParams: vi.fn(),
    } as any)

    const wrapper = await createTestProvider({resources: [structureUsEnglishLocaleBundle]})
    render(<ArchivedReleaseDocumentBanner />, {wrapper})

    await waitFor(() => {
      expect(screen.getByText(/scheduled draft is archived/i)).toBeInTheDocument()
    })
  })

  it('prefers the historyVersion param over an archived scheduled draft in the perspective', async () => {
    mockUseArchivedReleases.mockReturnValue({
      data: [archivedScheduledDraft, archivedRelease],
      loading: false,
    })
    selectPerspective('rScheduledDraft')

    usePaneRouter.mockReturnValue({
      params: {historyVersion: 'rArchivedRelease'},
      setParams: vi.fn(),
    } as any)

    const wrapper = await createTestProvider({resources: [structureUsEnglishLocaleBundle]})
    render(<ArchivedReleaseDocumentBanner />, {wrapper})

    await waitFor(() => {
      expect(screen.getByText(/My Archived Release/)).toBeInTheDocument()
    })
    expect(screen.queryByText(/scheduled draft is archived/i)).not.toBeInTheDocument()
  })

  it('shows nothing without a history version or an archived scheduled draft', async () => {
    mockUseArchivedReleases.mockReturnValue({data: [archivedRelease], loading: false})
    const paneRouter: Partial<ReturnType<typeof usePaneRouter>> = {params: {}, setParams: vi.fn()}
    usePaneRouter.mockReturnValue(paneRouter as ReturnType<typeof usePaneRouter>)

    const wrapper = await createTestProvider({resources: [structureUsEnglishLocaleBundle]})
    render(<ArchivedReleaseDocumentBanner />, {wrapper})

    expect(screen.queryByText(/My Archived Release/)).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', {name: 'Go back to published version'}),
    ).not.toBeInTheDocument()
  })
})
