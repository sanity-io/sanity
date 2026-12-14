import {render, screen, waitFor, within} from '@testing-library/react'
import {userEvent} from '@testing-library/user-event'
import {beforeAll, describe, expect, it, vi} from 'vitest'

import {Menu, MenuButton, MenuDivider, MenuGroup, MenuItem} from '..'

beforeAll(() => {
  // jsdom has no layout, so it has no scrollIntoView, which the menu calls on the highlighted item
  Element.prototype.scrollIntoView = vi.fn()
})

function Example(props: {
  onOpen?: () => void
  onClose?: () => void
  onCopy?: () => void
  onItemClick?: () => void
}) {
  return (
    <MenuButton
      button={<button type="button">Actions</button>}
      id="actions"
      menu={
        <Menu onItemClick={props.onItemClick}>
          <MenuItem onClick={props.onCopy} text="Copy" hotkeys={['Ctrl', 'C']} />
          <MenuItem disabled text="Paste" />
          <MenuItem selected text="Selected" tone="primary" />
          <MenuDivider />
          <MenuItem as="a" href="/docs" text="Docs" />
          <MenuGroup text="More">
            <MenuItem text="Nested" />
          </MenuGroup>
        </Menu>
      }
      onClose={props.onClose}
      onOpen={props.onOpen}
    />
  )
}

describe('MenuButton', () => {
  it('opens the menu from its button and reports onOpen and onClose', async () => {
    const onOpen = vi.fn()
    const onClose = vi.fn()
    render(<Example onClose={onClose} onOpen={onOpen} />)
    const button = screen.getByRole('button', {name: 'Actions'})
    expect(button).toHaveAttribute('aria-haspopup')
    expect(button).toHaveAttribute('aria-expanded', 'false')

    await userEvent.click(button)

    expect(onOpen).toHaveBeenCalledTimes(1)
    expect(button).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('menu', {hidden: true})).toBeInTheDocument()

    await userEvent.keyboard('{Escape}')

    expect(onClose).toHaveBeenCalledTimes(1)
    await waitFor(() => expect(button).toHaveAttribute('aria-expanded', 'false'))
  })

  it('opens from the keyboard', async () => {
    const onOpen = vi.fn()
    render(<Example onOpen={onOpen} />)
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    expect(onOpen).toHaveBeenCalledTimes(1)
  })

  it('forwards a ref to the button element', () => {
    const ref = {current: null as HTMLButtonElement | null}
    render(<MenuButton button={<button type="button">Actions</button>} id="actions" ref={ref} />)
    expect(ref.current).toBe(screen.getByRole('button', {name: 'Actions'}))
  })
})

describe('MenuItem', () => {
  it('runs onClick, then onItemClick, and closes the menu', async () => {
    const calls: string[] = []
    const onClose = vi.fn(() => calls.push('close'))
    render(
      <Example
        onClose={onClose}
        onCopy={() => calls.push('click')}
        onItemClick={() => calls.push('item')}
      />,
    )
    await userEvent.click(screen.getByRole('button', {name: 'Actions'}))

    await userEvent.click(screen.getByRole('menuitem', {hidden: true, name: /Copy/}))

    expect(calls).toEqual(['click', 'item', 'close'])
  })

  it('shows the icon, text and hotkeys of the v4 props', async () => {
    render(<Example />)
    await userEvent.click(screen.getByRole('button', {name: 'Actions'}))
    const copy = screen.getByRole('menuitem', {hidden: true, name: /Copy/})
    expect(within(copy).getByText('Copy')).toBeInTheDocument()
    expect(within(copy).getByText('Ctrl')).toBeInTheDocument()
  })

  it('does not run when disabled', async () => {
    const onClose = vi.fn()
    render(<Example onClose={onClose} />)
    await userEvent.click(screen.getByRole('button', {name: 'Actions'}))

    const paste = screen.getByRole('menuitem', {hidden: true, name: 'Paste'})
    expect(paste).toHaveAttribute('aria-disabled', 'true')
    await userEvent.click(paste)

    expect(onClose).not.toHaveBeenCalled()
  })

  it('renders as a link with as and href', async () => {
    render(<Example />)
    await userEvent.click(screen.getByRole('button', {name: 'Actions'}))
    const docs = screen.getByRole('menuitem', {hidden: true, name: 'Docs'})
    expect(docs.tagName).toBe('A')
    expect(docs).toHaveAttribute('href', '/docs')
  })
})

describe('MenuGroup', () => {
  it('opens a submenu of its children', async () => {
    render(<Example />)
    await userEvent.click(screen.getByRole('button', {name: 'Actions'}))

    const more = screen.getByRole('menuitem', {hidden: true, name: 'More'})
    expect(more).toHaveAttribute('aria-haspopup')
    await userEvent.click(more)

    expect(await screen.findByRole('menuitem', {hidden: true, name: 'Nested'})).toBeInTheDocument()
  })
})

describe('MenuDivider', () => {
  it('is a separator between items', async () => {
    render(<Example />)
    await userEvent.click(screen.getByRole('button', {name: 'Actions'}))
    expect(screen.getByRole('separator', {hidden: true})).toBeInTheDocument()
  })
})

describe('MenuItem children', () => {
  it('renders its children in place of the icon and text layout', () => {
    render(
      <Menu>
        <MenuItem icon={() => <svg data-testid="own-icon" />} text="Own text">
          <span>Custom content</span>
        </MenuItem>
      </Menu>,
    )
    const item = screen.getByRole('menuitem', {hidden: true})
    expect(item).toHaveTextContent('Custom content')
    expect(item).not.toHaveTextContent('Own text')
    expect(screen.queryByTestId('own-icon')).not.toBeInTheDocument()
  })
})

describe('Menu on its own', () => {
  it('renders its items open in place', () => {
    render(
      <Menu>
        <MenuItem text="One" />
        <MenuItem text="Two" />
      </Menu>,
    )
    expect(screen.getAllByRole('menuitem', {hidden: true}).map((item) => item.textContent)).toEqual(
      ['One', 'Two'],
    )
  })
})
