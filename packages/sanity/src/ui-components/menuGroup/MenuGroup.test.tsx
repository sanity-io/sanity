import {fireEvent, render, screen} from '@testing-library/react'
import {userEvent} from '@testing-library/user-event'
import {describe, expect, it, vi} from 'vitest'

import {Menu} from '../menu/Menu'
import {MenuItem} from '../menuItem/MenuItem'
import {MenuGroup} from './MenuGroup'

function Harness(props: {onItemClick?: () => void; onChildClick?: () => void}) {
  return (
    <Menu onItemClick={props.onItemClick}>
      <MenuItem text="Edit" />
      <MenuGroup text="Export">
        <MenuItem onClick={props.onChildClick} text="Export as JSON" />
      </MenuGroup>
    </Menu>
  )
}

describe('MenuGroup', () => {
  it('opens its submenu with a click or the right arrow, and closes it with Escape', async () => {
    const user = userEvent.setup()
    render(<Harness />)
    const group = screen.getByRole('menuitem', {name: 'Export'})

    expect(group).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('menuitem', {name: 'Export as JSON', hidden: true})).toBeNull()

    await user.click(group)
    expect(group).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('menuitem', {name: 'Export as JSON', hidden: true})).toBeInTheDocument()

    // The submenu takes the focus once its popover shows, which jsdom has no popovers to do, so
    // press Escape in the submenu itself
    const submenu = screen
      .getByRole('menuitem', {name: 'Export as JSON', hidden: true})
      .closest<HTMLElement>('[role="menu"]')!
    // oxlint-disable-next-line testing-library/prefer-user-event -- the key must land in the submenu, which cannot hold the focus in jsdom
    fireEvent.keyDown(submenu, {key: 'Escape'})
    expect(group).toHaveAttribute('aria-expanded', 'false')
    expect(group).toHaveFocus()

    await user.keyboard('{ArrowRight}')
    expect(group).toHaveAttribute('aria-expanded', 'true')
  })

  it('does not report a click on the group as a click on a menu item, but a click inside it', async () => {
    const user = userEvent.setup()
    const onItemClick = vi.fn()
    const onChildClick = vi.fn()
    render(<Harness onChildClick={onChildClick} onItemClick={onItemClick} />)

    await user.click(screen.getByRole('menuitem', {name: 'Export'}))
    expect(onItemClick).not.toHaveBeenCalled()

    await user.click(screen.getByRole('menuitem', {name: 'Export as JSON', hidden: true}))
    expect(onChildClick).toHaveBeenCalledTimes(1)
    // The click bubbles through the group to the parent menu, which closes
    expect(onItemClick).toHaveBeenCalledTimes(1)
  })
})
