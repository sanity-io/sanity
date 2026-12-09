import {render, screen} from '@testing-library/react'
import {userEvent} from '@testing-library/user-event'
import {describe, expect, it, vi} from 'vitest'

import {createTestProvider} from '../../../../../../../test/testUtils/TestProvider'
import {structureUsEnglishLocaleBundle} from '../../../../../i18n'
import {EventsTimelineMenu} from '../EventsTimelineMenu'

const {setTimelineRange, findRangeForSince} = vi.hoisted(() => ({
  setTimelineRange: vi.fn(),
  findRangeForSince: vi.fn((since: string) => [since, null]),
}))

vi.mock('../../../useDocumentPane', () => ({
  useDocumentPane: vi.fn(() => ({setTimelineRange})),
}))

vi.mock('../../../../../../core/store/events/EventsProvider', () => ({
  useEvents: vi.fn(() => ({
    nextCursor: '',
    loading: false,
    error: null,
    findRangeForRevision: vi.fn(),
    findRangeForSince,
    loadMoreEvents: vi.fn(),
    expandEvent: vi.fn(),
  })),
}))

const versionBaseLabel = 'Published (when version was created)'

describe('EventsTimelineMenu', () => {
  it('shows the version base label when the base is the selected since', async () => {
    const wrapper = await createTestProvider({resources: [structureUsEnglishLocaleBundle]})

    render(
      <EventsTimelineMenu
        event={null}
        events={[]}
        mode="since"
        versionBase={{label: versionBaseLabel, selected: true}}
      />,
      {wrapper},
    )

    expect(screen.getByRole('button', {name: versionBaseLabel})).toBeEnabled()
  })

  it('writes the `@base` since when the version base entry is picked', async () => {
    const wrapper = await createTestProvider({resources: [structureUsEnglishLocaleBundle]})
    render(
      <EventsTimelineMenu
        event={null}
        events={[]}
        mode="since"
        versionBase={{label: versionBaseLabel, selected: false}}
      />,
      {wrapper},
    )

    await userEvent.click(screen.getByTestId('timeline-menu-open-button'))
    await userEvent.click(screen.getByTestId('timeline-version-base'))

    expect(findRangeForSince).toHaveBeenCalledWith('@base')
    expect(setTimelineRange).toHaveBeenCalledWith('@base', null)
  })

  it('falls back to the default since label without a version base', async () => {
    const wrapper = await createTestProvider({resources: [structureUsEnglishLocaleBundle]})

    render(<EventsTimelineMenu event={null} events={[]} mode="since" />, {wrapper})

    expect(screen.getByRole('button', {name: 'No previous events'})).toBeDisabled()
  })
})
