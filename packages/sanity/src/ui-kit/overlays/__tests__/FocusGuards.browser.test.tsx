import {useState} from 'react'
import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {Popover} from '..'
import {Menu, MenuButton, MenuItem} from '../../menu'
import {KitProvider} from '../../theme'
import {shownElement} from './shownElement'

function TabStops(props: {withMenu?: boolean}) {
  const [open, setOpen] = useState(false)
  return (
    <KitProvider scheme="light">
      <button data-testid="before" type="button">
        Before
      </button>
      <Popover content={<div>Popover content</div>} data-testid="popover" open={open} portal>
        <button data-testid="trigger" onClick={() => setOpen((value) => !value)} type="button">
          Trigger
        </button>
      </Popover>
      {props.withMenu ? (
        <MenuButton
          button={
            <button data-testid="menu-button" type="button">
              Menu
            </button>
          }
          id="menu"
          menu={
            <Menu>
              <MenuItem text="Item" />
            </Menu>
          }
        />
      ) : null}
      <button data-testid="after" type="button">
        After
      </button>
    </KitProvider>
  )
}

/** The elements Tab visits, from `before` on, until it has visited `count` of them */
async function walk(count: number): Promise<string[]> {
  const visited: string[] = []
  for (let index = 0; index < count; index += 1) {
    await userEvent.keyboard('{Tab}')
    const active = document.activeElement
    visited.push(
      active?.hasAttribute('data-base-ui-focus-guard')
        ? 'focus-guard'
        : (active?.getAttribute('data-testid') ?? active?.tagName ?? 'none'),
    )
  }
  return visited
}

/** The guards a Tab can stop on: not hidden with the popup they belong to, or by the portal */
function visibleGuards(): Element[] {
  return Array.from(document.querySelectorAll('[data-base-ui-focus-guard][tabindex="0"]')).filter(
    (guard) => guard.checkVisibility() && getComputedStyle(guard).display !== 'none',
  )
}

describe('focus guards', () => {
  it('leave no dead Tab stops after a popover was opened and closed', async () => {
    await render(<TabStops />)
    await userEvent.click(page.getByTestId('trigger'))
    await expect.element(page.getByText('Popover content')).toBeVisible()
    await userEvent.click(page.getByTestId('trigger'))
    // The closed popover keeps its content, hidden, and so its guards
    await expect.element(page.getByText('Popover content')).not.toBeVisible()

    page.getByTestId('before').element().focus()
    const visited = await walk(3)
    expect(visited.slice(0, 2)).toEqual(['trigger', 'after'])
    expect(visited).not.toContain('focus-guard')
    expect(visibleGuards()).toHaveLength(0)
  })

  it('keep no focusable guard while a popover is open', async () => {
    await render(<TabStops />)
    await userEvent.click(page.getByTestId('trigger'))
    await expect.element(page.getByText('Popover content')).toBeVisible()

    page.getByTestId('before').element().focus()
    const visited = await walk(3)
    expect(visited.slice(0, 2)).toEqual(['trigger', 'after'])
    expect(visited).not.toContain('focus-guard')
  })

  it('leave no dead Tab stops after a menu was opened and closed', async () => {
    await render(<TabStops withMenu />)
    await userEvent.click(page.getByTestId('menu-button'))
    await expect.element(page.getByRole('menuitem', {name: 'Item'})).toBeVisible()
    await userEvent.keyboard('{Escape}')
    await expect.poll(() => shownElement('[role="menu"]')).toBeNull()

    page.getByTestId('before').element().focus()
    const visited = await walk(4)
    expect(visited.slice(0, 3)).toEqual(['trigger', 'menu-button', 'after'])
    expect(visited).not.toContain('focus-guard')
    expect(visibleGuards()).toHaveLength(0)
  })
})
