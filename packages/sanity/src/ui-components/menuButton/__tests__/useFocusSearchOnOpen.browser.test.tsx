import {configure} from '@chromatic-com/vitest'
import {Button, TextInput} from '@sanity/ui'
import {useState} from 'react'
import {describe, expect, it, onTestFinished} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {expectStable} from '../../../../test/browser/testHelpers'
import {TestWrapper} from '../../../../test/browser/TestWrapper'
import {Menu} from '../../menu/Menu'
import {MenuItem} from '../../menuItem/MenuItem'
import {MenuButton} from '../MenuButton'
import {useFocusSearchOnOpen} from '../useFocusSearchOnOpen'

// Focus is not a visual state worth archiving
configure({disableAutoSnapshot: true})

const ROWS = ['Alpha', 'Bravo', 'Charlie', 'Echo']

/** A search menu like the document header pills, with Charlie as the current choice */
function SearchMenu() {
  const focusSearch = useFocusSearchOnOpen()
  const [query, setQuery] = useState('')
  return (
    <TestWrapper schemaTypes={[]}>
      <MenuButton
        button={<Button data-testid="open-menu" text="Open" />}
        id="search-menu"
        onClose={() => {
          focusSearch.onClose()
          setQuery('')
        }}
        onOpen={focusSearch.onOpen}
        menu={
          <Menu {...focusSearch.menuProps} data-testid="search-menu">
            <TextInput
              onChange={(event) => setQuery(event.currentTarget.value)}
              placeholder="Search"
              ref={focusSearch.searchRef}
              value={query}
            />
            {ROWS.filter((row) => row.toLowerCase().includes(query.toLowerCase())).map((row) => (
              <MenuItem
                key={row}
                pressed={row === 'Charlie'}
                selected={row === 'Charlie'}
                text={row}
              />
            ))}
          </Menu>
        }
        popover={{portal: true}}
      />
    </TestWrapper>
  )
}

const search = () => page.getByPlaceholder('Search')
const row = (name: string) => page.getByRole('menuitem', {name, exact: true})

/**
 * Records every row that still has focus a frame after it took it, so a frame showed it focused.
 * The menu focuses its selected row on its own, which the search field must take back before then.
 */
function recordRowsShownFocused(): string[] {
  const shown: string[] = []
  const onFocusIn = (event: FocusEvent) => {
    const target = event.target
    if (!(target instanceof HTMLElement) || target.dataset.ui !== 'MenuItem') return
    requestAnimationFrame(() => {
      if (document.activeElement === target) shown.push(target.textContent ?? '')
    })
  }
  document.addEventListener('focusin', onFocusIn)
  onTestFinished(() => document.removeEventListener('focusin', onFocusIn))
  return shown
}

/** Opens the menu and waits past the frames in which the menu focuses its selected row */
async function openMenu() {
  await page.getByTestId('open-menu').click()
  await expect.element(row('Echo')).toBeVisible()
  await expectStable(() => document.activeElement?.outerHTML)
}

describe('useFocusSearchOnOpen', () => {
  it('keeps focus in the search field, never on the selected row, each time the menu opens', async () => {
    void render(<SearchMenu />)
    const rowsShownFocused = recordRowsShownFocused()
    await openMenu()
    await expect.element(search()).toHaveFocus()

    await userEvent.keyboard('{Escape}')
    await expect.element(page.getByTestId('search-menu')).not.toBeVisible()
    await openMenu()
    await expect.element(search()).toHaveFocus()
    expect(rowsShownFocused).toEqual([])
  })

  it('keeps focus in the search field while a filter hides the selected row and brings it back', async () => {
    void render(<SearchMenu />)
    await openMenu()
    const rowsShownFocused = recordRowsShownFocused()

    // "ho" leaves Echo. Back on "h", the selected row returns second, not third as it was when the
    // menu opened, which the menu answers by focusing it.
    await userEvent.keyboard('ho')
    await expect.element(row('Charlie')).not.toBeInTheDocument()
    await expect.element(row('Echo')).toBeVisible()
    await userEvent.keyboard('{Backspace}')
    await expect.element(row('Charlie')).toBeVisible()
    await expect.element(row('Bravo')).not.toBeInTheDocument()
    await expectStable(() => document.activeElement?.outerHTML)

    await expect.element(search()).toHaveFocus()
    await expect.element(search()).toHaveValue('h')
    expect(rowsShownFocused).toEqual([])
  })

  it('moves from the search field to the first row on ArrowDown and to the last on ArrowUp', async () => {
    void render(<SearchMenu />)
    await openMenu()

    await userEvent.keyboard('{ArrowDown}')
    await expect.element(row('Alpha')).toHaveFocus()

    await userEvent.keyboard('{Escape}')
    await expect.element(page.getByTestId('search-menu')).not.toBeVisible()
    await openMenu()
    await userEvent.keyboard('{ArrowUp}')
    await expect.element(row('Echo')).toHaveFocus()
  })

  it('lets a hovered row keep the focus it takes', async () => {
    void render(<SearchMenu />)
    await openMenu()

    await row('Alpha').hover()
    await expect.element(row('Alpha')).toHaveFocus()
    await expectStable(() => document.activeElement?.outerHTML)
    await expect.element(row('Alpha')).toHaveFocus()
  })
})
