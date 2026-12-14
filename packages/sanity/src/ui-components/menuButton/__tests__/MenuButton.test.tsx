import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {describe, expect, it, vi} from 'vitest'

import {Menu} from '../../menu/Menu'
import {MenuItem} from '../../menuItem/MenuItem'
import {MenuButton} from '../MenuButton'

describe('MenuButton without the Popover API', () => {
  it('shows the menu on click, runs a row and closes', async () => {
    const onClick = vi.fn()
    const onOpen = vi.fn()
    const onClose = vi.fn()
    render(
      <MenuButton
        button={<button type="button">Actions</button>}
        id="actions"
        menu={
          <Menu>
            <MenuItem onClick={onClick} text="Edit" />
          </Menu>
        }
        onClose={onClose}
        onOpen={onOpen}
      />,
    )

    expect(screen.queryByRole('menuitem')).toBeNull()
    await userEvent.click(screen.getByRole('button', {name: 'Actions'}))
    expect(onOpen).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('button', {name: 'Actions'})).toHaveAttribute('aria-expanded', 'true')

    await userEvent.click(screen.getByRole('menuitem', {name: 'Edit'}))
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('menuitem')).toBeNull()
  })

  it('does not run a disabled row', async () => {
    const onClick = vi.fn()
    render(
      <MenuButton
        button={<button type="button">Actions</button>}
        menu={
          <Menu>
            <MenuItem disabled onClick={onClick} text="Edit" />
          </Menu>
        }
      />,
    )
    await userEvent.click(screen.getByRole('button', {name: 'Actions'}))
    await userEvent.click(screen.getByRole('menuitem', {name: 'Edit'}))
    expect(onClick).not.toHaveBeenCalled()
    expect(screen.getByRole('menuitem', {name: 'Edit'})).toBeInTheDocument()
  })
})
