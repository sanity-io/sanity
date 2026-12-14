import {type ReleaseDocument} from '@sanity/client'
import {render, screen, waitFor} from '@testing-library/react'
import {userEvent} from '@testing-library/user-event'
import {beforeEach, describe, expect, it, vi} from 'vitest'

import {flushMicrotasksThisIsACodeSmell} from '../../../../../test/testUtils/flushMicrotasks'
import {createTestProvider} from '../../../../../test/testUtils/TestProvider'
import {Menu} from '../../../../ui-components/menu/Menu'
import {
  activeASAPRelease,
  activeScheduledRelease,
  activeUndecidedRelease,
} from '../../../releases/__fixtures__/release.fixture'
import {useReleasesUpsellMockReturn} from '../../../releases/contexts/upsell/__mocks__/useReleasesUpsell.mock'
import {
  mockUseActiveReleases,
  useActiveReleasesMockReturn,
} from '../../../releases/store/__tests__/__mocks/useActiveReleases.mock'
import {
  mockUseReleasePermissions,
  useReleasePermissionsMockReturn,
  useReleasesPermissionsMockReturnFalse,
  useReleasesPermissionsMockReturnTrue,
} from '../../../releases/store/__tests__/__mocks/useReleasePermissions.mock'
import {ReleasesList} from '../releases/ReleasesList'

vi.mock('../../../releases/contexts/upsell/useReleasesUpsell', () => ({
  useReleasesUpsell: vi.fn(() => useReleasesUpsellMockReturn),
}))

vi.mock('../../../releases/store/useReleasePermissions', () => ({
  useReleasePermissions: vi.fn(() => useReleasePermissionsMockReturn),
}))

vi.mock('../../../releases/store/useActiveReleases', () => ({
  useActiveReleases: vi.fn(() => useActiveReleasesMockReturn),
}))

vi.mock('../releases/ViewContentReleasesMenuItem', () => ({
  ViewContentReleasesMenuItem: () => null,
}))

vi.mock('../releases/ScheduledDraftsMenuItem', () => ({
  ScheduledDraftsMenuItem: () => null,
}))

const handleOpenBundleDialog = vi.fn()

describe('ReleasesList', () => {
  describe('when releases are enabled', () => {
    beforeEach(async () => {
      mockUseActiveReleases.mockReturnValue({
        ...useActiveReleasesMockReturn,
        data: [activeASAPRelease, activeScheduledRelease, activeUndecidedRelease],
      })
      mockUseReleasePermissions.mockReturnValue(useReleasesPermissionsMockReturnTrue)
    })

    it('renders releases when not loading', async () => {
      const wrapper = await createTestProvider()
      render(
        <Menu>
          <ReleasesList
            setScrollContainer={vi.fn()}
            isRangeVisible={false}
            selectedPerspectiveName={undefined}
            handleOpenBundleDialog={handleOpenBundleDialog}
            scrollElementRef={{current: null}}
            areReleasesEnabled
          />
        </Menu>,
        {wrapper},
      )
      await flushMicrotasksThisIsACodeSmell()

      expect(screen.getByText('active asap Release')).toBeInTheDocument()
      expect(screen.getByText('active Release')).toBeInTheDocument()
      expect(screen.getByText('undecided Release')).toBeInTheDocument()
    })

    it('calls handleOpenBundleDialog when create new release button is clicked', async () => {
      const wrapper = await createTestProvider()
      render(
        <Menu>
          <ReleasesList
            setScrollContainer={vi.fn()}
            isRangeVisible={false}
            selectedPerspectiveName={undefined}
            handleOpenBundleDialog={handleOpenBundleDialog}
            scrollElementRef={{current: null}}
            areReleasesEnabled
          />
        </Menu>,
        {wrapper},
      )
      await flushMicrotasksThisIsACodeSmell()

      await waitFor(() =>
        expect(screen.getByTestId('create-new-release-button')).not.toHaveAttribute(
          'aria-disabled',
        ),
      )

      await userEvent.click(screen.getByTestId('create-new-release-button'))
      expect(handleOpenBundleDialog).toHaveBeenCalled()
    })

    it('shows a message when the filter matches nothing', async () => {
      const wrapper = await createTestProvider()
      render(
        <Menu>
          <ReleasesList
            setScrollContainer={vi.fn()}
            isRangeVisible={false}
            selectedPerspectiveName={undefined}
            handleOpenBundleDialog={handleOpenBundleDialog}
            scrollElementRef={{current: null}}
            areReleasesEnabled
            filterQuery="zzzz"
          />
        </Menu>,
        {wrapper},
      )
      await flushMicrotasksThisIsACodeSmell()

      expect(screen.getByTestId('perspective-filter-no-matches')).toHaveTextContent(
        'Nothing matches "zzzz"',
      )
      expect(screen.queryByText('Published')).not.toBeInTheDocument()
      expect(screen.queryByText('active asap Release')).not.toBeInTheDocument()
    })

    it('keeps a perspective whose label matches the filter', async () => {
      const wrapper = await createTestProvider()
      render(
        <Menu>
          <ReleasesList
            setScrollContainer={vi.fn()}
            isRangeVisible={false}
            selectedPerspectiveName={undefined}
            handleOpenBundleDialog={handleOpenBundleDialog}
            scrollElementRef={{current: null}}
            areReleasesEnabled
            filterQuery="pub"
          />
        </Menu>,
        {wrapper},
      )
      await flushMicrotasksThisIsACodeSmell()

      expect(screen.getByText('Published')).toBeInTheDocument()
      expect(screen.queryByText('Drafts')).not.toBeInTheDocument()
      expect(screen.queryByTestId('perspective-filter-no-matches')).not.toBeInTheDocument()
    })
  })

  describe('when releases with cardinality filtering are enabled', () => {
    beforeEach(async () => {
      const releaseWithCardinalityOne: ReleaseDocument = {
        ...activeASAPRelease,
        _id: '_.releases.rCardinalityOne',
        metadata: {
          ...activeASAPRelease.metadata,
          title: 'Cardinality One Release',
          cardinality: 'one',
        },
      }

      mockUseActiveReleases.mockReturnValue({
        ...useActiveReleasesMockReturn,
        data: [
          activeASAPRelease,
          activeScheduledRelease,
          activeUndecidedRelease,
          releaseWithCardinalityOne,
        ],
      })

      mockUseReleasePermissions.mockReturnValue(useReleasesPermissionsMockReturnTrue)
    })

    it('filters out releases with cardinality "one"', async () => {
      const wrapper = await createTestProvider()
      render(
        <Menu>
          <ReleasesList
            setScrollContainer={vi.fn()}
            isRangeVisible={false}
            selectedPerspectiveName={undefined}
            handleOpenBundleDialog={handleOpenBundleDialog}
            scrollElementRef={{current: null}}
            areReleasesEnabled
          />
        </Menu>,
        {wrapper},
      )
      await flushMicrotasksThisIsACodeSmell()

      expect(screen.getByText('active asap Release')).toBeInTheDocument()
      expect(screen.getByText('active Release')).toBeInTheDocument()
      expect(screen.getByText('undecided Release')).toBeInTheDocument()

      expect(screen.queryByText('Cardinality One Release')).not.toBeInTheDocument()
    })
  })

  describe('when releases are disabled', () => {
    beforeEach(async () => {
      mockUseActiveReleases.mockReturnValue({
        ...useActiveReleasesMockReturn,
        data: [activeASAPRelease, activeScheduledRelease, activeUndecidedRelease],
      })
    })

    it('should hide the releases list, but show publish and draft', async () => {
      const wrapper = await createTestProvider()
      render(
        <Menu>
          <ReleasesList
            setScrollContainer={vi.fn()}
            isRangeVisible={false}
            selectedPerspectiveName={undefined}
            handleOpenBundleDialog={handleOpenBundleDialog}
            scrollElementRef={{current: null}}
            areReleasesEnabled={false}
          />
        </Menu>,
        {wrapper},
      )
      await flushMicrotasksThisIsACodeSmell()

      await waitFor(() => {
        expect(screen.getByTestId('release-drafts')).toBeInTheDocument()
        expect(screen.queryByTestId('release-rASAP')).not.toBeInTheDocument()
        expect(screen.queryByTestId('release-rScheduled')).not.toBeInTheDocument()
        expect(screen.queryByTestId('release-rActive')).not.toBeInTheDocument()
      })
      expect(screen.getByTestId('release-drafts')).toBeInTheDocument()
    })

    it('should hide the create new release', async () => {
      const wrapper = await createTestProvider()
      render(
        <Menu>
          <ReleasesList
            setScrollContainer={vi.fn()}
            isRangeVisible={false}
            selectedPerspectiveName={undefined}
            handleOpenBundleDialog={handleOpenBundleDialog}
            scrollElementRef={{current: null}}
            areReleasesEnabled={false}
          />
        </Menu>,
        {wrapper},
      )
      await flushMicrotasksThisIsACodeSmell()

      expect(screen.queryByTestId('create-new-release-button')).toBeNull()
    })
  })

  describe('when releases are enabled without permissions', () => {
    beforeEach(async () => {
      mockUseActiveReleases.mockReturnValue({
        ...useActiveReleasesMockReturn,
        data: [activeASAPRelease, activeScheduledRelease, activeUndecidedRelease],
      })
      mockUseReleasePermissions.mockReturnValue(useReleasesPermissionsMockReturnFalse)
    })

    it('calls doesnt open the create dialog user has no permissions', async () => {
      const wrapper = await createTestProvider()
      render(
        <Menu>
          <ReleasesList
            setScrollContainer={vi.fn()}
            isRangeVisible={false}
            selectedPerspectiveName={undefined}
            handleOpenBundleDialog={handleOpenBundleDialog}
            scrollElementRef={{current: null}}
            areReleasesEnabled
          />
        </Menu>,
        {wrapper},
      )
      await flushMicrotasksThisIsACodeSmell()
      await waitFor(() =>
        expect(screen.getByTestId('create-new-release-button')).toHaveAttribute(
          'aria-disabled',
          'true',
        ),
      )
    })
  })

  describe('when the workspace release limit is reached', () => {
    beforeEach(() => {
      mockUseActiveReleases.mockReturnValue({
        ...useActiveReleasesMockReturn,
        data: [activeASAPRelease, activeScheduledRelease],
      })
      mockUseReleasePermissions.mockReturnValue(useReleasesPermissionsMockReturnTrue)
    })

    it('disables creating a release and explains the limit', async () => {
      const wrapper = await createTestProvider({config: {releases: {limit: 2}}})
      render(
        <Menu>
          <ReleasesList
            setScrollContainer={vi.fn()}
            isRangeVisible={false}
            selectedPerspectiveName={undefined}
            handleOpenBundleDialog={handleOpenBundleDialog}
            scrollElementRef={{current: null}}
            areReleasesEnabled
          />
        </Menu>,
        {wrapper},
      )
      await flushMicrotasksThisIsACodeSmell()

      const createReleaseButton = screen.getByTestId('create-new-release-button')
      expect(createReleaseButton).toHaveAttribute('aria-disabled', 'true')

      await userEvent.hover(createReleaseButton)
      expect(await screen.findByText('This workspace is limited to 2 releases')).toBeInTheDocument()
    })
  })
})
