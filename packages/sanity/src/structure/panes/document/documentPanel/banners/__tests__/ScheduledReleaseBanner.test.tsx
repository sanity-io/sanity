import {render, screen} from '@testing-library/react'
import {userEvent} from '@testing-library/user-event'
import {type PerspectiveContextValue, type ReleaseDocument, usePerspective} from 'sanity'
import {afterEach, beforeEach, describe, expect, it, type Mock, vi} from 'vitest'

import {createTestProvider} from '../../../../../../../test/testUtils/TestProvider'
import {type TargetDocumentState} from '../../../../../../core/hooks/useTargetDocumentState'
import {usePauseToEditScheduledDraft} from '../../../../../../core/singleDocRelease/hooks/usePauseToEditScheduledDraft'
import {useDocumentPane} from '../../../useDocumentPane'
import {DocumentBannerView} from '../DocumentBanner'
import {useScheduledReleaseBanner} from '../ScheduledReleaseBanner'

vi.mock('../../../useDocumentPane', () => ({useDocumentPane: vi.fn()}))
vi.mock('sanity', async () => {
  const sanity = await vi.importActual('sanity')
  return {...sanity, usePerspective: vi.fn()}
})

vi.mock('../../../../../../document-editor/hooks/useDocumentTitle', () => ({
  useDocumentTitle: () => ({title: 'Test document'}),
}))

// The banner imports the hook relatively (it is an internal), so the source module is mocked
vi.mock('../../../../../../core/singleDocRelease/hooks/usePauseToEditScheduledDraft', () => ({
  usePauseToEditScheduledDraft: vi.fn(),
}))

const mockUsePauseToEditScheduledDraft = usePauseToEditScheduledDraft as Mock<
  typeof usePauseToEditScheduledDraft
>
const mockUseDocumentPane = useDocumentPane as Mock<typeof useDocumentPane>
const mockUsePerspective = usePerspective as Mock<typeof usePerspective>

const pauseToEdit = vi.fn()

// Matches `scheduledRelease` in core/releases/__fixtures__/release.fixture.ts
const scheduledRelease: ReleaseDocument = {
  _rev: 'scheduledRev',
  _id: '_.releases.rScheduled',
  name: 'rScheduled',
  _type: 'system.release',
  _createdAt: '2023-10-10T08:00:00Z',
  _updatedAt: '2023-10-10T09:00:00Z',
  state: 'scheduled',
  publishAt: '2023-10-10T10:00:00Z',
  metadata: {
    title: 'scheduled Release',
    releaseType: 'scheduled',
    intendedPublishAt: '2023-10-10T10:00:00Z',
    description: 'scheduled Release description',
    cardinality: undefined,
  },
}

const scheduledCardinalityOneRelease: ReleaseDocument = {
  ...scheduledRelease,
  metadata: {
    ...scheduledRelease.metadata,
    cardinality: 'one',
  },
}

function ScheduledReleaseBanner() {
  return <DocumentBannerView banner={useScheduledReleaseBanner()} />
}

async function renderBanner(
  currentRelease: ReleaseDocument,
  displayedId = `versions.${currentRelease.name}.doc1`,
) {
  mockUsePerspective.mockReturnValue({
    selectedPerspective: currentRelease,
    selectedReleaseId: currentRelease.name,
  } as PerspectiveContextValue)
  mockUseDocumentPane.mockReturnValue({
    displayed: {_id: displayedId},
    targetDocumentState: {status: 'ready', variant: undefined} as TargetDocumentState,
  } as ReturnType<typeof useDocumentPane>)

  const wrapper = await createTestProvider()
  return render(<ScheduledReleaseBanner />, {wrapper})
}

describe('ScheduledReleaseBanner', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUsePauseToEditScheduledDraft.mockReturnValue({
      pauseToEdit,
      isPausing: false,
    })
  })

  it('shows a Pause to edit button for a cardinality-one scheduled release', async () => {
    await renderBanner(scheduledCardinalityOneRelease)

    expect(screen.getByTestId('scheduled-release-banner')).toBeInTheDocument()
    expect(screen.getByRole('button', {name: 'Pause to edit'})).toBeInTheDocument()
    expect(mockUsePauseToEditScheduledDraft).toHaveBeenCalledWith({
      release: scheduledCardinalityOneRelease,
      documentTitle: 'Test document',
    })
  })

  it('does not show a Pause to edit button for a multi-doc scheduled release', async () => {
    await renderBanner(scheduledRelease)

    expect(screen.getByTestId('scheduled-release-banner')).toBeInTheDocument()
    expect(screen.getByText(/scheduled to be published/i)).toBeInTheDocument()
    expect(screen.queryByRole('button', {name: 'Pause to edit'})).not.toBeInTheDocument()
    expect(mockUsePauseToEditScheduledDraft).not.toHaveBeenCalled()
  })

  describe('publish date copy', () => {
    beforeEach(() => {
      vi.useFakeTimers({toFake: ['Date'], now: new Date('2023-10-10T15:00:00Z')})
    })

    afterEach(() => {
      vi.useRealTimers()
    })

    it('reads naturally with a relative date for a release later today', async () => {
      await renderBanner({...scheduledRelease, publishAt: '2023-10-10T22:00:00Z'})

      expect(screen.getByTestId('scheduled-release-banner')).toHaveTextContent(
        'Scheduled to be published today at 3:00 PM',
      )
    })

    it('keeps "on" before an absolute date for a release weeks away', async () => {
      await renderBanner({...scheduledRelease, publishAt: '2023-11-15T22:00:00Z'})
      const expectedDate = new Date('2023-11-15T22:00:00Z').toLocaleDateString(undefined, {
        timeZone: 'America/Los_Angeles',
      })

      expect(screen.getByTestId('scheduled-release-banner')).toHaveTextContent(
        `Scheduled to be published on ${expectedDate}`,
      )
    })
  })

  it('shows nothing when the displayed document is not the version in the release', async () => {
    await renderBanner(scheduledRelease, 'drafts.doc1')

    expect(screen.queryByTestId('scheduled-release-banner')).not.toBeInTheDocument()
  })

  it('calls pauseToEdit when Pause to edit is clicked', async () => {
    await renderBanner(scheduledCardinalityOneRelease)

    await userEvent.click(screen.getByRole('button', {name: 'Pause to edit'}))

    expect(pauseToEdit).toHaveBeenCalled()
  })
})
