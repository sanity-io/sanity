import {render, screen} from '@testing-library/react'
import {userEvent} from '@testing-library/user-event'
import {describe, expect, it, vi} from 'vitest'

import {Button} from '../button/Button'
import {Menu} from '../menu/Menu'
import {MenuItem} from '../menuItem/MenuItem'
import {MenuButton} from './MenuButton'

function Harness(props: {onOpen?: () => void; onClose?: () => void; onDelete?: () => void}) {
  return (
    <MenuButton
      button={<Button mode="ghost" text="Actions" />}
      id="actions"
      menu={
        <Menu>
          <MenuItem text="Edit" />
          <MenuItem disabled text="Duplicate" />
          <MenuItem onClick={props.onDelete} text="Delete" tone="critical" />
        </Menu>
      }
      onClose={props.onClose}
      onOpen={props.onOpen}
    />
  )
}

async function renderOpen(props: Parameters<typeof Harness>[0] = {}) {
  const user = userEvent.setup()
  render(<Harness {...props} />)
  await user.click(screen.getByRole('button', {name: 'Actions'}))
  return user
}

describe('MenuButton', () => {
  it('keeps the menu out of the document until the button opens it', async () => {
    const user = userEvent.setup()
    const onOpen = vi.fn()
    render(<Harness onOpen={onOpen} />)

    expect(screen.queryByRole('menu', {hidden: true})).toBeNull()
    expect(screen.getByRole('button', {name: 'Actions'})).toHaveAttribute('aria-expanded', 'false')

    await user.click(screen.getByRole('button', {name: 'Actions'}))

    expect(onOpen).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('button', {name: 'Actions'})).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('menu', {hidden: true})).toHaveAttribute('aria-labelledby', 'actions')
    expect(screen.getAllByRole('menuitem', {hidden: true})).toHaveLength(3)
  })

  it('moves the focus between enabled rows with the arrow keys', async () => {
    const user = await renderOpen()
    const edit = screen.getByRole('menuitem', {name: 'Edit', hidden: true})
    const del = screen.getByRole('menuitem', {name: 'Delete', hidden: true})

    edit.focus()
    await user.keyboard('{ArrowDown}')
    // The disabled row is skipped
    expect(del).toHaveFocus()
    await user.keyboard('{ArrowDown}')
    expect(edit).toHaveFocus()
    await user.keyboard('{ArrowUp}')
    expect(del).toHaveFocus()
    await user.keyboard('{Home}')
    expect(edit).toHaveFocus()
    await user.keyboard('{End}')
    expect(del).toHaveFocus()
  })

  it('opens on its first row from the keyboard and closes on Escape, returning the focus', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    render(<Harness onClose={onClose} />)
    const button = screen.getByRole('button', {name: 'Actions'})

    button.focus()
    await user.keyboard('{Enter}')
    expect(screen.getByRole('menuitem', {name: 'Edit', hidden: true})).toHaveFocus()

    await user.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('menu', {hidden: true})).toBeNull()
    expect(button).toHaveFocus()
  })

  it('opens on its last row with the up arrow', async () => {
    const user = userEvent.setup()
    render(<Harness />)

    screen.getByRole('button', {name: 'Actions'}).focus()
    await user.keyboard('{ArrowUp}')
    expect(screen.getByRole('menuitem', {name: 'Delete', hidden: true})).toHaveFocus()
  })

  it('runs the click of a row and closes the menu, but not for a disabled row', async () => {
    const onDelete = vi.fn()
    const onClose = vi.fn()
    const user = await renderOpen({onDelete, onClose})

    await user.click(screen.getByRole('menuitem', {name: 'Duplicate', hidden: true}))
    expect(onClose).not.toHaveBeenCalled()

    await user.click(screen.getByRole('menuitem', {name: 'Delete', hidden: true}))
    expect(onDelete).toHaveBeenCalledTimes(1)
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('menu', {hidden: true})).toBeNull()
  })

  it('closes on a press outside the menu', async () => {
    const onClose = vi.fn()
    const user = await renderOpen({onClose})

    await user.click(document.body)
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
