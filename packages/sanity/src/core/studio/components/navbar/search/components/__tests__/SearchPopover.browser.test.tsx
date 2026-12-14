import {defineField, defineType} from 'sanity'
import {describe, expect, it, vi} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {TestWrapper} from '../../../../../../../../test/browser/TestWrapper'
import {SearchProvider} from '../../contexts/search/SearchProvider'
import {type StoredSearch} from '../../datastores/useStoredSearch'
import {SearchDialog} from '../../SearchDialog'
import {SearchPopover} from '../SearchPopover'

const schemaTypes = [
  defineType({
    name: 'author',
    title: 'Author',
    type: 'document',
    fields: [defineField({name: 'title', title: 'Title', type: 'string'})],
  }),
]

// Recent searches are read from the preferences API through the App SDK, which these tests don't
// mount. Hand the list in directly.
const {storedSearch} = vi.hoisted(() => ({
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
        terms: {query: 'portable text', typeNames: ['author']},
      },
    ],
    version: 3,
  },
}))

vi.mock('../../datastores/useStoredSearch', () => ({
  RECENT_SEARCH_VERSION: 3,
  useStoredSearch: (): [StoredSearch, (value: StoredSearch) => void] => [
    storedSearch,
    () => undefined,
  ],
}))

function renderPopover(onClose: () => void) {
  return render(
    <TestWrapper schemaTypes={schemaTypes}>
      <SearchProvider>
        <SearchPopover onClose={onClose} open />
      </SearchProvider>
    </TestWrapper>,
  )
}

describe('search popover', () => {
  it('closes on Escape', async () => {
    const onClose = vi.fn()
    await renderPopover(onClose)

    await expect.element(page.getByPlaceholder('Search', {exact: true})).toBeVisible()
    await userEvent.keyboard('{Escape}')

    await vi.waitFor(() => expect(onClose).toHaveBeenCalledTimes(1))
  })

  it('yields Escape to an open filter popover before closing the search', async () => {
    const onClose = vi.fn()
    await renderPopover(onClose)

    await page.getByRole('button', {name: 'Add filter'}).click()
    const filterMenu = page.getByRole('listbox', {name: 'Filters'})
    await expect.element(filterMenu).toBeVisible()

    await userEvent.keyboard('{Escape}')
    await expect.element(filterMenu).not.toBeInTheDocument()
    expect(onClose).not.toHaveBeenCalled()

    await userEvent.keyboard('{Escape}')
    await vi.waitFor(() => expect(onClose).toHaveBeenCalledTimes(1))
  })

  it('walks the recent searches with the arrow keys and runs the active one on Enter', async () => {
    await renderPopover(() => undefined)

    const input = page.getByPlaceholder('Search', {exact: true})
    await expect.element(input).toBeVisible()
    await input.click()
    await expect.element(page.getByText('portable text', {exact: true})).toBeVisible()

    await userEvent.keyboard('{ArrowDown}')
    await userEvent.keyboard('{Enter}')

    await expect.element(input).toHaveValue('portable text')
  })
})

describe('search dialog', () => {
  it('opens fullscreen and closes on Escape', async () => {
    const onClose = vi.fn()
    await render(
      <TestWrapper schemaTypes={schemaTypes}>
        <SearchProvider fullscreen>
          <SearchDialog onClose={onClose} onOpen={() => undefined} open />
        </SearchProvider>
      </TestWrapper>,
    )

    await expect.element(page.getByPlaceholder('Search', {exact: true})).toBeVisible()
    await expect.element(page.getByRole('button', {name: 'Close search'})).toBeVisible()

    await userEvent.keyboard('{Escape}')
    await vi.waitFor(() => expect(onClose).toHaveBeenCalledTimes(1))
  })
})
