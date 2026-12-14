import {describe, expect, it, vi} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {Dialog} from '../../overlays'
import {shownElement} from '../../overlays/__tests__/shownElement'
import {Menu} from '../Menu'
import {MenuButton} from '../MenuButton'
import {MenuGroup} from '../MenuGroup'
import {MenuItem} from '../MenuItem'

function zIndexOf(element: Element | null): number {
  return Number(getComputedStyle(element!).zIndex)
}

function positionerOf(testId: string): Element | null {
  return document.querySelector(`[data-testid="${testId}"]`)?.parentElement ?? null
}

function MenuInDialog(props: {onClose: () => void; onMenuClose: () => void}) {
  return (
    <div data-scheme="light" style={{minHeight: '100vh'}}>
      <Dialog header="Dialog" id="dialog" onClose={props.onClose} width={1}>
        <div style={{padding: 20}}>
          <MenuButton
            button={
              <button data-testid="menu-button" type="button">
                Actions
              </button>
            }
            id="actions"
            menu={
              <Menu>
                <MenuItem text="Edit" />
                <MenuGroup popover={{'data-testid': 'submenu'}} text="More">
                  <MenuItem text="Archive" />
                </MenuGroup>
              </Menu>
            }
            onClose={props.onMenuClose}
            popover={{'data-testid': 'menu'}}
          />
        </div>
      </Dialog>
    </div>
  )
}

describe('menus in a dialog', () => {
  it('stack a menu above the dialog and a submenu above its menu', async () => {
    await render(<MenuInDialog onClose={() => {}} onMenuClose={() => {}} />)
    await userEvent.click(page.getByTestId('menu-button'))
    await expect.element(page.getByTestId('menu')).toBeVisible()

    const dialogZ = zIndexOf(document.querySelector('[data-ui="Dialog"]'))
    const menuZ = zIndexOf(positionerOf('menu'))
    expect(dialogZ).toBe(600)
    expect(menuZ).toBe(1000)

    await userEvent.click(page.getByRole('button', {name: 'More'}))
    await expect.element(page.getByTestId('submenu')).toBeVisible()
    const submenuZ = zIndexOf(positionerOf('submenu'))
    expect(submenuZ).toBe(1400)
    expect(submenuZ).toBeGreaterThan(menuZ)

    // What the pointer hits at the centre of each popup is the popup, not what lies beneath it
    for (const testId of ['menu', 'submenu']) {
      const rect = document.querySelector(`[data-testid="${testId}"]`)!.getBoundingClientRect()
      const hit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2)
      expect(hit?.closest(`[data-testid="${testId}"]`)).not.toBeNull()
    }
  })

  it('answer Escape one at a time, the topmost layer first', async () => {
    const onClose = vi.fn()
    const onMenuClose = vi.fn()
    await render(<MenuInDialog onClose={onClose} onMenuClose={onMenuClose} />)

    await userEvent.click(page.getByTestId('menu-button'))
    await expect.element(page.getByTestId('menu')).toBeVisible()

    await userEvent.keyboard('{Escape}')
    await expect.poll(() => shownElement('[data-testid="menu"]')).toBeNull()
    expect(onMenuClose).toHaveBeenCalledTimes(1)
    expect(onClose).not.toHaveBeenCalled()

    // With nothing above it the dialog is the top layer again
    await userEvent.keyboard('{Escape}')
    await expect.poll(() => onClose.mock.calls.length).toBe(1)
    expect(onMenuClose).toHaveBeenCalledTimes(1)
  })

  it('close the menu, not the dialog, on Escape while a submenu is open', async () => {
    const onClose = vi.fn()
    const onMenuClose = vi.fn()
    await render(<MenuInDialog onClose={onClose} onMenuClose={onMenuClose} />)

    await userEvent.click(page.getByTestId('menu-button'))
    await userEvent.click(page.getByRole('button', {name: 'More'}))
    await expect.element(page.getByTestId('submenu')).toBeVisible()

    await userEvent.keyboard('{Escape}')
    await expect.poll(() => shownElement('[data-testid="submenu"]')).toBeNull()
    await expect.poll(() => shownElement('[data-testid="menu"]')).toBeNull()
    expect(onMenuClose).toHaveBeenCalledTimes(1)
    expect(onClose).not.toHaveBeenCalled()
  })
})
