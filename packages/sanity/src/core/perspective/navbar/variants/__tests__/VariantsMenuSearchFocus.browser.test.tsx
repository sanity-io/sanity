import {configure} from '@chromatic-com/vitest'
import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {VariantsMenuStory} from './VariantsMenuStory'

// Focus is asserted, not compared visually
configure({disableAutoSnapshot: true})

describe('VariantsMenu search field', () => {
  it('takes the focus each time the menu opens, as the document header menus do', async () => {
    void render(<VariantsMenuStory />)
    const trigger = page.getByTestId('variants-nav-menu-button')

    await trigger.click()
    const search = page.getByRole('menu').getByRole('textbox')
    await expect.element(search).toBeVisible()
    const input = search.element()
    await expect.poll(() => document.activeElement).toBe(input)

    // A closed menu unmounts, so the next open renders a new field, which must take the focus too
    await trigger.click()
    await expect.poll(() => input.isConnected).toBe(false)
    await trigger.click()
    const reopenedSearch = page.getByRole('menu').getByRole('textbox')
    await expect.element(reopenedSearch).toBeVisible()
    await expect.poll(() => document.activeElement).toBe(reopenedSearch.element())
  })

  it('moves from the field to the last shown row on ArrowUp, past the footer a filter hides', async () => {
    void render(<VariantsMenuStory />)
    await page.getByTestId('variants-nav-menu-button').click()
    const search = page.getByRole('menu').getByRole('textbox')
    await expect.poll(() => document.activeElement).toBe(search.element())

    // A filter hides the footer (View all, New audience) but keeps its rows mounted. It still
    // matches more than one row, so the first and the last shown rows differ.
    await userEvent.type(search, 'a')
    await expect.element(page.getByTestId('view-all')).not.toBeVisible()
    const shownRows = () =>
      [
        ...search
          .element()
          .closest('[data-ui="Menu"]')!
          .querySelectorAll<HTMLElement>('[role="menuitemradio"]'),
      ].filter((row) => row.checkVisibility())
    await expect.poll(() => shownRows().length).toBeGreaterThan(1)
    const rows = shownRows()

    await userEvent.keyboard('{ArrowUp}')
    await expect.poll(() => document.activeElement).toBe(rows[rows.length - 1])
    // The menu's own active row is that row too, not a hidden footer row: ArrowUp goes on upward
    await userEvent.keyboard('{ArrowUp}')
    await expect.poll(() => document.activeElement).toBe(rows[rows.length - 2])

    // And ArrowDown from the field lands on the first shown row
    search.element().focus()
    await userEvent.keyboard('{ArrowDown}')
    await expect.poll(() => document.activeElement).toBe(rows[0])
  })
})
