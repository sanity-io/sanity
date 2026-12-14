import {EditIcon} from '@sanity/icons/Edit'
import {describe, expect, it, vi} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {Menu} from '../../menu/Menu'
import {MenuDivider} from '../../menu/MenuDivider'
import {MenuGroup} from '../../menuGroup/MenuGroup'
import {MenuItem} from '../../menuItem/MenuItem'
import {MenuButton} from '../MenuButton'

function Harness(props: {onEdit?: () => void; onNested?: () => void; onOpen?: () => void}) {
  return (
    <div style={{padding: 60}}>
      <MenuButton
        button={<button type="button">Actions</button>}
        id="actions"
        menu={
          <Menu>
            <MenuItem icon={EditIcon} onClick={props.onEdit} text="Edit" />
            <MenuItem disabled text="Disabled" />
            <MenuDivider />
            <MenuGroup text="More" popover={{placement: 'right-start'}}>
              <MenuItem onClick={props.onNested} text="Nested" />
            </MenuGroup>
          </Menu>
        }
        onOpen={props.onOpen}
        popover={{placement: 'bottom-start'}}
      />
    </div>
  )
}

describe('MenuButton', () => {
  it('opens on click, runs a row and closes', async () => {
    const onEdit = vi.fn()
    const onOpen = vi.fn()
    await render(<Harness onEdit={onEdit} onOpen={onOpen} />)

    await userEvent.click(page.getByRole('button', {name: 'Actions'}))
    await expect.element(page.getByRole('menuitem', {name: 'Edit'})).toBeVisible()
    expect(onOpen).toHaveBeenCalledTimes(1)
    expect(
      page.getByRole('menu').first().element().closest('[popover]')?.matches(':popover-open'),
    ).toBe(true)

    await userEvent.click(page.getByRole('menuitem', {name: 'Edit'}))
    expect(onEdit).toHaveBeenCalledTimes(1)
    await expect.element(page.getByText('Edit', {exact: true}), {timeout: 3000}).not.toBeVisible()
  })

  it('toggles closed when the button is clicked again', async () => {
    await render(<Harness />)
    const button = page.getByRole('button', {name: 'Actions'})
    await userEvent.click(button)
    await expect.element(page.getByRole('menuitem', {name: 'Edit'})).toBeVisible()
    await userEvent.click(button)
    await expect.element(page.getByText('Edit', {exact: true}), {timeout: 3000}).not.toBeVisible()
  })

  it('moves focus with the arrow keys and closes on Escape', async () => {
    await render(<Harness />)
    const button = page.getByRole('button', {name: 'Actions'})
    button.element().focus()
    await userEvent.keyboard('{ArrowDown}')
    await expect.element(page.getByRole('menuitem', {name: 'Edit'})).toHaveFocus()
    // A disabled row takes focus too, as the menu pattern wants
    await userEvent.keyboard('{ArrowDown}')
    await expect.element(page.getByRole('menuitem', {name: 'Disabled'})).toHaveFocus()
    await userEvent.keyboard('{ArrowDown}')
    await expect.element(page.getByRole('menuitem', {name: 'More'})).toHaveFocus()
    await userEvent.keyboard('{Escape}')
    await expect.element(page.getByText('Edit', {exact: true}), {timeout: 3000}).not.toBeVisible()
    await expect.element(button).toHaveFocus()
  })

  it('opens a group as a submenu and closes the whole menu when a nested row runs', async () => {
    const onNested = vi.fn()
    await render(<Harness onNested={onNested} />)
    await userEvent.click(page.getByRole('button', {name: 'Actions'}))
    await userEvent.click(page.getByRole('menuitem', {name: 'More'}))
    await expect.element(page.getByRole('menuitem', {name: 'Nested'})).toBeVisible()

    await userEvent.click(page.getByRole('menuitem', {name: 'Nested'}))
    expect(onNested).toHaveBeenCalledTimes(1)
    await expect.element(page.getByText('Edit', {exact: true}), {timeout: 3000}).not.toBeVisible()
    await expect.element(page.getByText('Nested', {exact: true}), {timeout: 3000}).not.toBeVisible()
  })
})
