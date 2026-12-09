import {render, screen} from '@testing-library/react'
import {describe, expect, it, vi} from 'vitest'

import {createTestProvider} from '../../../../../../../test/testUtils/TestProvider'
import {structureUsEnglishLocaleBundle} from '../../../../../i18n'
import {EventsTimelineMenu} from '../EventsTimelineMenu'

vi.mock('../../../useDocumentPane', () => ({
  useDocumentPane: vi.fn(() => ({setTimelineRange: vi.fn()})),
}))

vi.mock('../../../../../../core/store/events/EventsProvider', () => ({
  useEvents: vi.fn(() => ({
    nextCursor: '',
    loading: false,
    error: null,
    findRangeForRevision: vi.fn(),
    findRangeForSince: vi.fn(),
    loadMoreEvents: vi.fn(),
    expandEvent: vi.fn(),
  })),
}))

describe('EventsTimelineMenu', () => {
  it('shows the since label it is given instead of the missing-version label', async () => {
    const wrapper = await createTestProvider({resources: [structureUsEnglishLocaleBundle]})

    render(
      <EventsTimelineMenu
        event={null}
        events={[]}
        mode="since"
        label="Published (when version was created)"
      />,
      {wrapper},
    )

    expect(
      screen.getByRole('button', {name: 'Published (when version was created)'}),
    ).toBeInTheDocument()
  })

  it('falls back to the default since label without one', async () => {
    const wrapper = await createTestProvider({resources: [structureUsEnglishLocaleBundle]})

    render(<EventsTimelineMenu event={null} events={[]} mode="since" />, {wrapper})

    expect(screen.getByRole('button', {name: 'No previous events'})).toBeInTheDocument()
  })
})
