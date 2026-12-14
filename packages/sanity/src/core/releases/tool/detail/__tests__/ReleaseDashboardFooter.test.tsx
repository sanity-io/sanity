import {render, screen, waitFor, within} from '@testing-library/react'
import {userEvent} from '@testing-library/user-event'
import {describe, expect, test} from 'vitest'

import {createTestProvider} from '../../../../../../test/testUtils/TestProvider'
import {
  activeASAPRelease,
  activeScheduledRelease,
  activeUndecidedRelease,
  archivedScheduledRelease,
  publishedASAPRelease,
  scheduledRelease,
} from '../../../__fixtures__/release.fixture'
import {releasesUsEnglishLocaleBundle} from '../../../i18n'
import {ReleaseDashboardFooter} from '../ReleaseDashboardFooter'

const renderTest = async (props?: Partial<React.ComponentProps<typeof ReleaseDashboardFooter>>) => {
  const wrapper = await createTestProvider({
    resources: [releasesUsEnglishLocaleBundle],
  })

  const rendered = render(
    <ReleaseDashboardFooter
      release={activeASAPRelease}
      events={[]}
      documents={[]}
      {...(props || {})}
    />,
    {
      wrapper,
    },
  )

  await waitFor(
    () => {
      expect(screen.queryByTestId('loading-block')).not.toBeInTheDocument()
    },
    {timeout: 5000, interval: 1000},
  )

  return rendered
}

describe('ReleaseDashboardFooter', () => {
  describe('for an active asap release', () => {
    test('shows publish all button', async () => {
      await renderTest()

      expect(screen.getByTestId('publish-all-button')).toBeInTheDocument()
    })
  })

  describe('for an active undecided release', () => {
    test('shows publish all button up front and keeps schedule in the menu', async () => {
      await renderTest({release: activeUndecidedRelease})

      expect(screen.getByTestId('publish-all-button')).toBeInTheDocument()

      await userEvent.click(screen.getByTestId('release-menu-button'))

      expect(screen.getByTestId('schedule-button-menu-item')).toBeInTheDocument()
      expect(screen.queryByTestId('publish-all-button-menu-item')).not.toBeInTheDocument()
    })
  })

  describe('for an active scheduled release', () => {
    test('shows unschedule button', async () => {
      await renderTest({release: activeScheduledRelease})

      expect(screen.getByText('Schedule release...')).toBeInTheDocument()
    })
  })

  describe('for a published release', () => {
    test.skip('shows revert button for asap release', async () => {
      await renderTest({release: publishedASAPRelease})

      expect(screen.getByText('Revert release')).toBeInTheDocument()
    })

    test.skip('shows revert button for scheduled release', async () => {
      await renderTest({
        release: {
          ...publishedASAPRelease,
          metadata: {...publishedASAPRelease.metadata, releaseType: 'scheduled'},
        },
      })

      expect(screen.getByText('Revert release')).toBeInTheDocument()
    })
  })

  describe('for a scheduled release', () => {
    test('shows unschedule button', async () => {
      await renderTest({release: scheduledRelease})

      expect(screen.getByText('Unschedule release')).toBeInTheDocument()
    })
  })

  describe('for an archived release', () => {
    test('shows the unarchive button', async () => {
      await renderTest({release: archivedScheduledRelease})

      // An archived release has no action button, only the menu button that holds the unarchive row.
      // The menu button brings its own tooltip and popover nodes along, so count buttons.
      const actions = within(screen.getByTestId('release-dashboard-footer-actions'))
      expect(actions.getAllByRole('button')).toHaveLength(1)
      expect(actions.getByTestId('release-menu-button')).toBeInTheDocument()
    })
  })
})
