import {useState} from 'react'
import {defineField, defineType} from 'sanity'
import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {TestWrapper} from '../../../../../../../../test/browser/TestWrapper'
import {BoundaryElementProvider} from '../../../../../../../ui-kit'
import {SearchProvider} from '../../contexts/search/SearchProvider'
import {SearchPopover} from '../SearchPopover'

const schemaTypes = [
  defineType({
    name: 'author',
    title: 'Author',
    type: 'document',
    fields: [defineField({name: 'name', title: 'Name', type: 'string'})],
  }),
]

function VirtualListHeight() {
  return (
    <style>
      {`div:has(> [aria-label="Filters"]),
        div:has(> [aria-label="Filter"]),
        div:has(> [aria-label="Document types"]) { height: 280px; }`}
    </style>
  )
}

function Harness() {
  const [open, setOpen] = useState(true)
  return (
    <TestWrapper schemaTypes={schemaTypes}>
      <SearchProvider>
        <VirtualListHeight />
        <BoundaryElementProvider element={document.body}>
          <SearchPopover onClose={() => setOpen(false)} open={open} />
        </BoundaryElementProvider>
        <output data-testid="search-state">{open ? 'open' : 'closed'}</output>
      </SearchProvider>
    </TestWrapper>
  )
}

function searchState() {
  return page.getByTestId('search-state')
}

async function openAddFilter() {
  await userEvent.click(page.getByRole('button', {name: 'Add filter', exact: true}))
  await expect.element(page.getByText('All fields', {exact: true})).toBeVisible()
}

describe('the global search and its filter popovers', () => {
  it('stays open while a filter is picked in a portaled popover', async () => {
    await render(<Harness />)
    await expect.element(page.getByRole('button', {name: 'Add filter', exact: true})).toBeVisible()
    await openAddFilter()

    await userEvent.click(page.getByText('Name', {exact: true}))

    await expect.element(searchState()).toHaveTextContent('open')
    await expect.element(page.getByRole('button', {name: 'Add filter', exact: true})).toBeVisible()
  })

  it('closes the filter popover with the first Escape and the search with the second', async () => {
    await render(<Harness />)
    await openAddFilter()

    await userEvent.keyboard('{Escape}')
    await expect.element(page.getByText('All fields', {exact: true})).not.toBeVisible()
    await expect.element(searchState()).toHaveTextContent('open')

    await userEvent.keyboard('{Escape}')
    await expect.element(searchState()).toHaveTextContent('closed')
  })
})
