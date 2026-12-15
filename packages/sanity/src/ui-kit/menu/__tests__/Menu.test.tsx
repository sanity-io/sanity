import {act, render, screen, waitFor, within} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {type ReactElement} from 'react'
import {describe, expect, it, vi} from 'vitest'

import {LayerProvider, PortalProvider, useLayer} from '../../layer'
import {isHidden} from '../../overlays/__tests__/hiddenContent'
import {Menu} from '../Menu'
import {MenuButton} from '../MenuButton'
import {MenuDivider} from '../MenuDivider'
import {MenuGroup} from '../MenuGroup'
import {MenuItem} from '../MenuItem'

function renderInLayer(ui: ReactElement) {
  return render(ui, {wrapper: LayerProvider})
}

function rowNames() {
  return screen.getAllByRole('menuitem').map((row) => row.textContent)
}

describe('Menu', () => {
  it('renders its rows in a stack that call sites can select, as v4 does', () => {
    renderInLayer(
      <Menu>
        <MenuItem text="First" />
      </Menu>,
    )
    const menu = screen.getByRole('menu')
    expect(menu.querySelector(':scope > [data-ui="Stack"]')).toContainElement(
      screen.getByRole('menuitem', {name: 'First'}),
    )
  })

  it('moves the active item with the arrow keys, Home and End, and skips disabled items', async () => {
    const user = userEvent.setup()
    renderInLayer(
      <Menu shouldFocus="first" aria-label="Actions">
        <MenuItem text="First" />
        <MenuItem disabled text="Second" />
        <MenuDivider />
        <MenuItem text="Third" />
        <MenuItem text="Fourth" />
      </Menu>,
    )

    const first = screen.getByRole('menuitem', {name: 'First'})
    await waitFor(() => expect(first).toHaveFocus())
    expect(first).toHaveAttribute('data-selected')

    await user.keyboard('{ArrowDown}')
    await waitFor(() => expect(screen.getByRole('menuitem', {name: 'Third'})).toHaveFocus())

    await user.keyboard('{End}')
    await waitFor(() => expect(screen.getByRole('menuitem', {name: 'Fourth'})).toHaveFocus())

    await user.keyboard('{ArrowDown}')
    await waitFor(() => expect(first).toHaveFocus())

    await user.keyboard('{ArrowUp}')
    await waitFor(() => expect(screen.getByRole('menuitem', {name: 'Fourth'})).toHaveFocus())

    await user.keyboard('{Home}')
    await waitFor(() => expect(first).toHaveFocus())
    expect(screen.getByRole('menuitem', {name: 'Second'})).toHaveAttribute('data-disabled')
  })

  it('focuses the last item for shouldFocus="last"', async () => {
    renderInLayer(
      <Menu shouldFocus="last">
        <MenuItem text="One" />
        <MenuItem text="Two" />
      </Menu>,
    )
    await waitFor(() => expect(screen.getByRole('menuitem', {name: 'Two'})).toHaveFocus())
  })

  it('starts on the selected item', async () => {
    renderInLayer(
      <Menu>
        <MenuItem text="One" />
        <MenuItem selected text="Two" />
      </Menu>,
    )
    await waitFor(() => expect(screen.getByRole('menuitem', {name: 'Two'})).toHaveFocus())
  })

  it('makes the item under the pointer the active one', async () => {
    const user = userEvent.setup()
    renderInLayer(
      <Menu>
        <MenuItem text="One" />
        <MenuItem text="Two" />
      </Menu>,
    )
    await user.hover(screen.getByRole('menuitem', {name: 'Two'}))
    expect(screen.getByRole('menuitem', {name: 'Two'})).toHaveAttribute('data-selected')
    expect(screen.getByRole('menuitem', {name: 'One'})).not.toHaveAttribute('data-selected')
  })

  it('reports clicks, but not on disabled items', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    const onDisabledClick = vi.fn()
    const onItemClick = vi.fn()
    renderInLayer(
      <Menu onItemClick={onItemClick}>
        <MenuItem text="Enabled" onClick={onClick} />
        <MenuItem disabled text="Disabled" onClick={onDisabledClick} />
      </Menu>,
    )
    await user.click(screen.getByRole('menuitem', {name: 'Enabled'}))
    await user.click(screen.getByRole('menuitem', {name: 'Disabled'}))
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(onItemClick).toHaveBeenCalledTimes(1)
    expect(onDisabledClick).not.toHaveBeenCalled()
  })

  it('reports pressed items and the tone of an item', () => {
    renderInLayer(
      <Menu>
        <MenuItem pressed text="Pressed" />
        <MenuItem tone="critical" text="Delete" />
        <MenuItem as="a" href="/somewhere" pressed text="Link" />
      </Menu>,
    )
    expect(screen.getByRole('menuitem', {name: 'Pressed'})).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('menuitem', {name: 'Delete'})).toHaveAttribute('data-tone', 'critical')
    const link = screen.getByRole('menuitem', {name: 'Link'})
    expect(link.tagName).toBe('A')
    expect(link).toHaveAttribute('href', '/somewhere')
    expect(link).toHaveAttribute('data-pressed')
  })

  it('renders icons, hotkeys and children of an item', () => {
    renderInLayer(
      <Menu>
        <MenuItem
          hotkeys={['Ctrl', 'K']}
          icon={() => <svg data-testid="icon" />}
          iconRight={<svg data-testid="icon-right" />}
          text="Search"
        >
          <span data-testid="extra" />
        </MenuItem>
      </Menu>,
    )
    expect(screen.getByTestId('icon')).toBeInTheDocument()
    expect(screen.getByTestId('icon-right')).toBeInTheDocument()
    expect(screen.getByTestId('extra')).toBeInTheDocument()
    const row = screen.getByRole('menuitem')
    expect(within(row).getAllByText(/^(Ctrl|K)$/)).toHaveLength(2)
  })

  it('moves the focus to the origin element on Tab', async () => {
    const user = userEvent.setup()
    const origin = document.createElement('button')
    document.body.append(origin)
    renderInLayer(
      <Menu originElement={origin} shouldFocus="first">
        <MenuItem text="One" />
      </Menu>,
    )
    await waitFor(() => expect(screen.getByRole('menuitem')).toHaveFocus())
    const focus = vi.spyOn(origin, 'focus')
    await user.keyboard('{Tab}')
    expect(focus).toHaveBeenCalledTimes(1)
    origin.remove()
  })

  it('calls onEscape and onClickOutside only when it is the topmost menu', async () => {
    const onEscape = vi.fn()
    const onClickOutside = vi.fn()
    const onInnerEscape = vi.fn()
    const outer = renderInLayer(
      <>
        <Menu aria-label="outer" onEscape={onEscape} onClickOutside={onClickOutside}>
          <MenuItem text="Outer" />
        </Menu>
        <button type="button">Outside</button>
      </>,
    )

    act(() => {
      document.body.dispatchEvent(new MouseEvent('mousedown', {bubbles: true}))
    })
    expect(onClickOutside).toHaveBeenCalledTimes(1)

    const user = userEvent.setup()
    await user.keyboard('{Escape}')
    expect(onEscape).toHaveBeenCalledTimes(1)

    outer.rerender(
      <>
        <Menu aria-label="outer" onEscape={onEscape} onClickOutside={onClickOutside}>
          <MenuItem text="Outer" />
        </Menu>
        <LayerProvider>
          <Menu aria-label="inner" onEscape={onInnerEscape}>
            <MenuItem text="Inner" />
          </Menu>
        </LayerProvider>
      </>,
    )
    await user.keyboard('{Escape}')
    expect(onInnerEscape).toHaveBeenCalledTimes(1)
    expect(onEscape).toHaveBeenCalledTimes(1)
  })

  it('throws for an item outside a menu', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<MenuItem text="Lost" />)).toThrow(/rendered in a Menu/)
    error.mockRestore()
  })
})

describe('MenuButton', () => {
  function Example(props: {onOpen?: () => void; onClose?: () => void; onAction?: () => void}) {
    return (
      <MenuButton
        id="actions"
        button={<button type="button">Actions</button>}
        menu={
          <Menu>
            <MenuItem text="Edit" onClick={props.onAction} />
            <MenuItem text="Duplicate" />
            <MenuGroup text="More">
              <MenuItem text="Archive" />
              <MenuItem text="Export" />
            </MenuGroup>
          </Menu>
        }
        onClose={props.onClose}
        onOpen={props.onOpen}
      />
    )
  }

  it('opens on click and closes on a second click', async () => {
    const user = userEvent.setup()
    const onOpen = vi.fn()
    const onClose = vi.fn()
    render(<Example onOpen={onOpen} onClose={onClose} />)
    const button = screen.getByRole('button', {name: 'Actions'})
    expect(button).toHaveAttribute('aria-haspopup', 'true')
    expect(button).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()

    await user.click(button)
    expect(await screen.findByRole('menu')).toHaveAttribute('aria-labelledby', 'actions')
    expect(button).toHaveAttribute('aria-expanded', 'true')
    expect(onOpen).toHaveBeenCalledTimes(1)

    await user.click(button)
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument())
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('mounts the menu when the button gets the pointer, then keeps it hidden and out of the layer stack while closed', async () => {
    function TopLayerProbe() {
      const {isTopLayer} = useLayer()
      return <output data-testid="top-layer">{String(isTopLayer)}</output>
    }
    const user = userEvent.setup()
    const onEscape = vi.fn()
    renderInLayer(
      <>
        <TopLayerProbe />
        <MenuButton
          id="actions"
          button={<button type="button">Actions</button>}
          menu={
            <Menu onEscape={onEscape}>
              <MenuItem text="Edit" />
            </Menu>
          }
        />
      </>,
    )
    expect(screen.queryByText('Edit')).not.toBeInTheDocument()

    await user.hover(screen.getByRole('button', {name: 'Actions'}))
    const item = await screen.findByText('Edit')
    expect(isHidden(item)).toBe(true)
    expect(screen.getByTestId('top-layer').textContent).toBe('true')

    await user.click(screen.getByRole('button', {name: 'Actions'}))
    expect(await screen.findByRole('menuitem', {name: 'Edit'})).toBe(
      item.closest('[role=menuitem]'),
    )
    expect(isHidden(item)).toBe(false)
    expect(screen.getByTestId('top-layer').textContent).toBe('false')

    await user.keyboard('{Escape}')
    await waitFor(() => expect(isHidden(item)).toBe(true))
    expect(screen.getByTestId('top-layer').textContent).toBe('true')
  })

  it('renders into the portal element a `portal` name picks', async () => {
    const user = userEvent.setup()
    const target = document.createElement('div')
    document.body.append(target)
    render(
      <PortalProvider __unstable_elements={{timeline: target}}>
        <MenuButton
          id="actions"
          button={<button type="button">Actions</button>}
          menu={
            <Menu>
              <MenuItem text="Edit" />
            </Menu>
          }
          popover={{portal: 'timeline'}}
        />
      </PortalProvider>,
      {wrapper: LayerProvider},
    )
    await user.click(screen.getByRole('button', {name: 'Actions'}))
    const item = await screen.findByRole('menuitem', {name: 'Edit'})
    expect(target.contains(item)).toBe(true)
    target.remove()
  })

  it('opens on the first item with ArrowDown and on the last with ArrowUp', async () => {
    const user = userEvent.setup()
    render(<Example />)
    const button = screen.getByRole('button', {name: 'Actions'})
    button.focus()

    await user.keyboard('{ArrowDown}')
    await screen.findByRole('menu')
    await waitFor(() => expect(screen.getByRole('menuitem', {name: 'Edit'})).toHaveFocus())

    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument())
    expect(button).toHaveFocus()

    await user.keyboard('{ArrowUp}')
    await screen.findByRole('menu')
    await waitFor(() => expect(screen.getByRole('button', {name: 'More'})).toHaveFocus())
  })

  it('closes after an item was clicked and returns the focus to the button', async () => {
    const user = userEvent.setup()
    const onAction = vi.fn()
    const onClose = vi.fn()
    render(<Example onAction={onAction} onClose={onClose} />)
    const button = screen.getByRole('button', {name: 'Actions'})
    await user.click(button)
    await user.click(await screen.findByRole('menuitem', {name: 'Edit'}))
    expect(onAction).toHaveBeenCalledTimes(1)
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument())
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(button).toHaveFocus()
  })

  it('closes on a press outside the menu, but not on one inside it', async () => {
    const user = userEvent.setup()
    render(
      <>
        <Example />
        <p>Outside</p>
      </>,
    )
    await user.click(screen.getByRole('button', {name: 'Actions'}))
    const menu = await screen.findByRole('menu')
    await user.pointer({keys: '[MouseLeft>]', target: menu})
    expect(screen.getByRole('menu')).toBeInTheDocument()
    await user.click(screen.getByText('Outside'))
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument())
  })

  it('opens the submenu of a group with ArrowRight and closes it with ArrowLeft', async () => {
    const user = userEvent.setup()
    render(<Example />)
    await user.click(screen.getByRole('button', {name: 'Actions'}))
    await screen.findByRole('menu')
    const group = screen.getByRole('button', {name: 'More'})
    group.focus()
    await user.keyboard('{ArrowRight}')
    expect(await screen.findByRole('menuitem', {name: 'Archive'})).toBeInTheDocument()
    await waitFor(() => expect(screen.getByRole('menuitem', {name: 'Archive'})).toHaveFocus())

    await user.keyboard('{ArrowDown}')
    await waitFor(() => expect(screen.getByRole('menuitem', {name: 'Export'})).toHaveFocus())

    await user.keyboard('{ArrowLeft}')
    await waitFor(() =>
      expect(screen.queryByRole('menuitem', {name: 'Archive'})).not.toBeInTheDocument(),
    )
    await waitFor(() => expect(group).toHaveFocus())
    expect(screen.getByRole('menu')).toBeInTheDocument()
  })

  it('closes the whole menu after an item of a submenu was clicked', async () => {
    const user = userEvent.setup()
    render(<Example />)
    await user.click(screen.getByRole('button', {name: 'Actions'}))
    await screen.findByRole('menu')
    await user.click(screen.getByRole('button', {name: 'More'}))
    await user.click(await screen.findByRole('menuitem', {name: 'Archive'}))
    await waitFor(() => expect(screen.queryAllByRole('menu')).toHaveLength(0))
  })

  it('lists the items in DOM order', async () => {
    const user = userEvent.setup()
    render(<Example />)
    await user.click(screen.getByRole('button', {name: 'Actions'}))
    await screen.findByRole('menu')
    expect(rowNames()).toEqual(['Edit', 'Duplicate'])
  })
})
