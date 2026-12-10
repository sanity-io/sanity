import {TextInput} from '@sanity/ui'
import {act, render, screen, waitFor} from '@testing-library/react'
import {userEvent} from '@testing-library/user-event'
import {useState} from 'react'
import {afterEach, beforeAll, describe, expect, it, vi} from 'vitest'

import {createTestProvider} from '../../../test/testUtils/TestProvider'
import {Menu} from '../menu/Menu'
import {MenuItem} from '../menuItem/MenuItem'
import {MenuButton} from './MenuButton'
import {useFocusSearchOnOpen} from './useFocusSearchOnOpen'

let wrapper: React.ComponentType<{children: React.ReactNode}>

beforeAll(async () => {
  wrapper = await createTestProvider()
})

const ROWS = ['Alpha', 'Bravo', 'Charlie']

function SearchMenu() {
  const focusSearch = useFocusSearchOnOpen()
  const [query, setQuery] = useState('')
  return (
    <MenuButton
      button={<button type="button">Open</button>}
      id="search-menu"
      onClose={focusSearch.onClose}
      onOpen={focusSearch.onOpen}
      menu={
        <Menu {...focusSearch.menuProps} data-testid="menu">
          <TextInput
            onChange={(event) => setQuery(event.currentTarget.value)}
            placeholder="Search"
            ref={focusSearch.searchRef}
            value={query}
          />
          {ROWS.filter((row) => row.toLowerCase().includes(query.toLowerCase())).map((row) => (
            <MenuItem data-testid={`row-${row}`} key={row} text={row} />
          ))}
        </Menu>
      }
      popover={{portal: true}}
    />
  )
}

// The test environment mocks `matchMedia` as matching nothing, which reads as a touch device
function stubPointer({finePointerWithHover}: {finePointerWithHover: boolean}) {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: finePointerWithHover,
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }))
}

async function openMenu() {
  await userEvent.click(screen.getByRole('button', {name: 'Open'}))
  return screen.getByPlaceholderText('Search')
}

describe('useFocusSearchOnOpen', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('focuses the search field as the menu opens, and again on every open', async () => {
    stubPointer({finePointerWithHover: true})
    render(<SearchMenu />, {wrapper})

    const search = await openMenu()
    expect(search).toHaveFocus()

    await userEvent.keyboard('{Escape}')
    expect(search).not.toHaveFocus()

    // The closed menu stays mounted, so this is the same field
    expect(await openMenu()).toBe(search)
    expect(search).toHaveFocus()
  })

  it('takes focus back from an item the menu focuses on its own, while the user types', async () => {
    stubPointer({finePointerWithHover: true})
    render(<SearchMenu />, {wrapper})
    const search = await openMenu()

    act(() => screen.getByTestId('row-Alpha').focus())
    expect(search).toHaveFocus()

    // Typing moves no focus, so the menu's focus moves are still taken back after it
    await userEvent.keyboard('b')
    expect(search).toHaveValue('b')
    act(() => screen.getByTestId('row-Bravo').focus())
    expect(search).toHaveFocus()
  })

  it('lets the focus move stand that a key the menu answers makes', async () => {
    stubPointer({finePointerWithHover: true})
    render(<SearchMenu />, {wrapper})
    await openMenu()

    await userEvent.keyboard('{ArrowDown}')
    await waitFor(() => expect(screen.getByTestId('row-Alpha')).toHaveFocus())
  })

  it('lets the focus move stand that pointer input makes, until the menu reopens', async () => {
    stubPointer({finePointerWithHover: true})
    render(<SearchMenu />, {wrapper})
    const search = await openMenu()

    await userEvent.hover(screen.getByTestId('row-Bravo'))
    await waitFor(() => expect(screen.getByTestId('row-Bravo')).toHaveFocus())

    await userEvent.keyboard('{Escape}')
    await openMenu()
    act(() => screen.getByTestId('row-Bravo').focus())
    expect(search).toHaveFocus()
  })

  it('leaves the search field alone on a touch device, where focus opens the on-screen keyboard', async () => {
    stubPointer({finePointerWithHover: false})
    render(<SearchMenu />, {wrapper})
    const search = await openMenu()
    expect(search).not.toHaveFocus()

    act(() => screen.getByTestId('row-Alpha').focus())
    expect(screen.getByTestId('row-Alpha')).toHaveFocus()
  })
})
