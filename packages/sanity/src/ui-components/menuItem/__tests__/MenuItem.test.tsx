import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {describe, expect, it, vi} from 'vitest'

import {Menu} from '../../menu/Menu'
import {MenuItem} from '../MenuItem'

describe('MenuItem', () => {
  it('marks its row for the studio, and keeps role menuitem', () => {
    render(
      <Menu>
        <MenuItem text="Edit" />
      </Menu>,
    )
    const row = screen.getByRole('menuitem', {name: 'Edit'})
    expect(row).toHaveAttribute('data-ui-menu-item')
  })

  it('takes the role of a radio row, and gives it back', () => {
    const {rerender} = render(
      <Menu>
        <MenuItem aria-checked role="menuitemradio" text="Alpha" />
      </Menu>,
    )
    expect(screen.getByRole('menuitemradio', {name: 'Alpha'})).toHaveAttribute(
      'aria-checked',
      'true',
    )

    rerender(
      <Menu>
        <MenuItem text="Alpha" />
      </Menu>,
    )
    expect(screen.getByRole('menuitem', {name: 'Alpha'})).toBeInTheDocument()
  })

  it('marks a selected and a pressed row', () => {
    render(
      <Menu>
        <MenuItem selected text="Selected" />
        <MenuItem pressed text="Pressed" />
        <MenuItem text="Plain" />
      </Menu>,
    )
    expect(screen.getByRole('menuitem', {name: 'Selected'})).toHaveAttribute('data-selected')
    expect(screen.getByRole('menuitem', {name: 'Pressed'})).toHaveAttribute('data-pressed')
    expect(screen.getByRole('menuitem', {name: 'Plain'})).not.toHaveAttribute('data-selected')
  })

  it('draws a disabled row as aria-disabled, focusable, and does not run it', async () => {
    const onClick = vi.fn()
    render(
      <Menu>
        <MenuItem disabled onClick={onClick} text="Delete" />
      </Menu>,
    )
    const row = screen.getByRole('menuitem', {name: 'Delete'})
    expect(row).toHaveAttribute('aria-disabled', 'true')
    expect(row).not.toBeDisabled()
    await userEvent.click(row)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('draws the content a renderMenuItem gives it', () => {
    render(
      <Menu>
        <MenuItem renderMenuItem={() => <span>Custom row</span>} />
      </Menu>,
    )
    expect(screen.getByRole('menuitem', {name: 'Custom row'})).toBeInTheDocument()
  })

  it('shows a tooltip for a row on hover', async () => {
    render(
      <Menu>
        <MenuItem text="Delete" tooltipProps={{content: 'You cannot delete this'}} />
      </Menu>,
    )
    await userEvent.hover(screen.getByRole('menuitem', {name: 'Delete'}))
    expect(await screen.findByRole('tooltip')).toHaveTextContent('You cannot delete this')
  })
})
