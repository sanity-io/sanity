import {describe, expect, test} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {KitRoot, Menu, MenuButton, MenuItem} from '../..'

const ROWS = Array.from({length: 40}, (_, index) => `Row ${index + 1}`)

function SlotsExample() {
  return (
    <KitRoot>
      <MenuButton
        button={<button type="button">Open</button>}
        id="slots"
        menu={
          <Menu
            data-testid="menu"
            footer={<button type="button">Footer action</button>}
            gap={0}
            header={<input aria-label="Filter" data-testid="filter" />}
          >
            {ROWS.map((row) => (
              <MenuItem key={row} text={row} />
            ))}
          </Menu>
        }
      />
    </KitRoot>
  )
}

describe('Menu header, list and footer', () => {
  test('keep the header and footer in view while a long list scrolls in a short viewport', async () => {
    await page.viewport(500, 320)
    void render(<SlotsExample />)
    await page.getByRole('button', {name: 'Open'}).click()
    const menu = page.getByTestId('menu')
    await expect.element(menu).toBeVisible()

    const list = menu.element().querySelector<HTMLElement>('[data-ui="MenuList"]')!
    const header = menu.element().querySelector<HTMLElement>('[data-ui="MenuHeader"]')!
    const footer = menu.element().querySelector<HTMLElement>('[data-ui="MenuFooter"]')!
    expect(getComputedStyle(list).overflowY).toBe('auto')
    expect(list.scrollHeight).toBeGreaterThan(list.clientHeight)

    list.scrollTop = list.scrollHeight
    expect(list.scrollTop).toBeGreaterThan(0)
    const viewport = {top: 0, bottom: window.innerHeight}
    for (const pinned of [header, footer]) {
      const rect = pinned.getBoundingClientRect()
      expect(rect.top).toBeGreaterThanOrEqual(viewport.top)
      expect(rect.bottom).toBeLessThanOrEqual(viewport.bottom)
    }
    // The popup itself never scrolls: the list region does
    expect(menu.element().scrollTop).toBe(0)
    expect(header.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      list.getBoundingClientRect().top + 1,
    )
    expect(footer.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      list.getBoundingClientRect().bottom - 1,
    )
  })

  test('a text field in the header keeps the characters typed in it, and arrows go into the list', async () => {
    await page.viewport(500, 320)
    void render(<SlotsExample />)
    await page.getByRole('button', {name: 'Open'}).click()
    const filter = page.getByTestId('filter')
    await expect.element(filter).toBeVisible()

    // "r" would otherwise find the first row that starts with it and move the focus there
    await userEvent.click(filter)
    await userEvent.type(filter, 'row')
    expect(filter.element()).toHaveValue('row')
    expect(document.activeElement).toBe(filter.element())

    await userEvent.keyboard('{ArrowDown}')
    await expect.poll(() => document.activeElement?.closest('[data-ui="MenuList"]')).not.toBeNull()
  })
})
