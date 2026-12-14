import {useState} from 'react'
import {defineField, defineType} from 'sanity'
import {describe, expect, it, vi} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {testHelpers} from '../../../../../../../../test/browser/testHelpers'
import {TestWrapper} from '../../../../../../../../test/browser/TestWrapper'
import {SearchProvider} from '../../contexts/search/SearchProvider'
import {type StoredSearch} from '../../datastores/useStoredSearch'
import {SearchPopover} from '../SearchPopover'

// Recent searches are read from the preferences API through the App SDK, which these tests don't
// mount. Hand the list in directly.
const {setStoredSearch, storedSearch} = vi.hoisted(() => ({
  setStoredSearch: vi.fn(),
  storedSearch: {
    recentSearches: [
      {
        created: '2026-03-15T12:00:00.000Z',
        filters: [],
        terms: {query: 'Ada Lovelace', typeNames: ['author']},
      },
      {
        created: '2026-03-14T12:00:00.000Z',
        filters: [],
        terms: {query: 'portable text', typeNames: ['author', 'article']},
      },
    ],
    version: 3,
  },
}))

vi.mock('../../datastores/useStoredSearch', () => ({
  RECENT_SEARCH_VERSION: 3,
  useStoredSearch: (): [StoredSearch, (value: StoredSearch) => void] => [
    storedSearch,
    setStoredSearch,
  ],
}))

const schemaTypes = [
  defineType({
    name: 'author',
    title: 'Author',
    type: 'document',
    fields: [defineField({name: 'name', title: 'Name', type: 'string'})],
  }),
  defineType({
    name: 'article',
    title: 'Article',
    type: 'document',
    fields: [defineField({name: 'title', title: 'Title', type: 'string'})],
  }),
]

function SearchPopoverHarness() {
  const [open, setOpen] = useState(true)

  return (
    <TestWrapper schemaTypes={schemaTypes}>
      <SearchProvider>
        <SearchPopover onClose={() => setOpen(false)} onOpen={() => setOpen(true)} open={open} />
      </SearchProvider>
    </TestWrapper>
  )
}

describe('search popover', () => {
  it('marks the row the keyboard is on and moves it with the arrow keys', async () => {
    const {settleChromaticEndState} = testHelpers()
    await render(<SearchPopoverHarness />)

    const first = page.getByRole('button', {name: /Ada Lovelace/})
    const second = page.getByRole('button', {name: /portable text/})
    await expect.element(first).toBeVisible()

    await expect.element(first).toHaveAttribute('data-hovered')
    await expect.element(second).not.toHaveAttribute('data-hovered')
    const restingBackground = getComputedStyle(second.element()).getPropertyValue('--card-bg-color')
    expect(getComputedStyle(first.element()).getPropertyValue('--card-bg-color')).not.toBe(
      restingBackground,
    )

    await userEvent.keyboard('{ArrowDown}')
    await expect.element(second).toHaveAttribute('data-hovered')
    await expect.element(first).not.toHaveAttribute('data-hovered')

    await settleChromaticEndState()
  })

  it('shows the delete control of a recent search on hover and removes the search with it', async () => {
    setStoredSearch.mockClear()
    await render(<SearchPopoverHarness />)

    const row = page.getByRole('button', {name: /Ada Lovelace/})
    await expect.element(row).toBeVisible()
    const remove = row.element().querySelector('div[aria-hidden="true"]')
    if (!(remove instanceof HTMLElement)) throw new Error('Expected the delete control')

    await userEvent.hover(row)
    await expect.poll(() => getComputedStyle(remove).visibility).toBe('visible')

    await userEvent.click(page.elementLocator(remove))
    expect(setStoredSearch).toHaveBeenCalledTimes(1)
    expect(setStoredSearch.mock.calls[0][0].recentSearches).toHaveLength(1)
  })

  it('closes the add filter menu on the first Escape and the search on the second', async () => {
    await render(<SearchPopoverHarness />)

    await userEvent.click(page.getByRole('button', {name: 'Add filter'}))
    const filterField = page.getByRole('combobox', {name: 'Filter by title'})
    await expect.element(filterField).toBeVisible()

    await userEvent.keyboard('{Escape}')
    await expect.element(filterField).not.toBeInTheDocument()
    await expect.element(page.getByRole('button', {name: 'Add filter'})).toBeVisible()

    await userEvent.keyboard('{Escape}')
    await expect.element(page.getByRole('button', {name: 'Add filter'})).not.toBeInTheDocument()
  })
})
