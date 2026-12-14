import {describe, expect, test, vi} from 'vitest'
import {render} from 'vitest-browser-react'
import {page} from 'vitest/browser'

import {Dialog, KitRoot, Menu, MenuButton, MenuItem} from '../..'

function backdropOf(content: HTMLElement): HTMLElement {
  const backdrop = content.previousElementSibling
  if (!(backdrop instanceof HTMLElement)) throw new Error('The dialog has no backdrop')
  return backdrop
}

describe('Dialog backdrop', () => {
  test('is hidden for a dialog that carries data-dialog-hidden', async () => {
    await render(
      <KitRoot>
        <Dialog header="Open" id="open" data-testid="open" />
        <Dialog header="Hidden" id="hidden" data-testid="hidden" data-dialog-hidden="" />
      </KitRoot>,
    )

    const open = page.getByTestId('open').element() as HTMLElement
    const hidden = page.getByTestId('hidden').element() as HTMLElement

    expect(getComputedStyle(backdropOf(open)).backgroundColor).not.toBe('rgba(0, 0, 0, 0)')
    expect(getComputedStyle(backdropOf(hidden)).backgroundColor).toBe('rgba(0, 0, 0, 0)')
  })
})

describe('Dialog outside press', () => {
  test('a press on the dialog while a menu opened from it is showing closes the menu and not the dialog', async () => {
    const onClickOutside = vi.fn()
    await render(
      <KitRoot>
        <Dialog
          data-testid="dialog"
          header="Title"
          id="dialog"
          onClickOutside={onClickOutside}
          onClose={() => {}}
        >
          <MenuButton
            button={<button type="button">Actions</button>}
            id="actions"
            menu={
              <Menu>
                <MenuItem text="Copy" />
              </Menu>
            }
          />
        </Dialog>
      </KitRoot>,
    )

    await page.getByRole('button', {name: 'Actions'}).click()
    await expect.element(page.getByRole('menu')).toBeVisible()

    await page.getByTestId('dialog').click({position: {x: 4, y: 4}})
    await expect.element(page.getByRole('menu')).not.toBeInTheDocument()
    expect(onClickOutside).not.toHaveBeenCalled()

    await page.getByTestId('dialog').click({position: {x: 4, y: 4}})
    expect(onClickOutside).toHaveBeenCalledTimes(1)
  })
})
