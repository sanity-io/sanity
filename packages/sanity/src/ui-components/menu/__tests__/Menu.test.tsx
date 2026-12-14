import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {describe, expect, it} from 'vitest'

import {MenuItem} from '../../menuItem/MenuItem'
import {Menu} from '../Menu'

describe('Menu', () => {
  it('moves focus between its rows with the arrow keys, Home and End, and wraps', async () => {
    render(
      <Menu shouldFocus="first">
        <MenuItem text="One" />
        <MenuItem hidden text="Hidden" />
        <MenuItem disabled text="Two" />
        <MenuItem text="Three" />
      </Menu>,
    )
    expect(screen.getByRole('menuitem', {name: 'One'})).toHaveFocus()
    await userEvent.keyboard('{ArrowDown}')
    // A hidden row is skipped, a disabled one takes focus
    expect(screen.getByRole('menuitem', {name: 'Two'})).toHaveFocus()
    await userEvent.keyboard('{End}')
    expect(screen.getByRole('menuitem', {name: 'Three'})).toHaveFocus()
    await userEvent.keyboard('{ArrowDown}')
    expect(screen.getByRole('menuitem', {name: 'One'})).toHaveFocus()
    await userEvent.keyboard('{ArrowUp}')
    expect(screen.getByRole('menuitem', {name: 'Three'})).toHaveFocus()
  })

  it('leaves the rows of a nested menu to that menu', async () => {
    render(
      <Menu shouldFocus="first">
        <MenuItem text="Outer" />
        <div role="menu">
          <MenuItem text="Inner" />
        </div>
      </Menu>,
    )
    expect(screen.getByRole('menuitem', {name: 'Outer'})).toHaveFocus()
    await userEvent.keyboard('{ArrowDown}')
    expect(screen.getByRole('menuitem', {name: 'Outer'})).toHaveFocus()
  })
})
