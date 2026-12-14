import * as stylex from '@stylexjs/stylex'
import {render, screen, waitFor, within} from '@testing-library/react'
import {userEvent} from '@testing-library/user-event'
import {beforeAll, describe, expect, it, vi} from 'vitest'

import {Menu, MenuButton, MenuDivider, MenuGroup, MenuItem} from '..'
import {popupWidthStyles, radiusStyles} from '../../interactive/responsive'
import {LayerProvider, PortalProvider, useLayer} from '../../overlays'
import {classesOf} from '../../primitives/__tests__/testUtils'
import {Button} from '../../primitives/Button'
import {cardInteractive, cardPressed, cardSelected} from '../../primitives/tones.styles'
import {menuStyles} from '../menuStyles'

const darkScheme = stylex.create({dark: {colorScheme: 'dark'}})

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

  it('gives the button its id, and labels the menu with it', async () => {
    render(<Example />)
    const button = screen.getByRole('button', {name: 'Actions'})
    expect(button).toHaveAttribute('id', 'actions')
    expect(button).toHaveAttribute('data-ui', 'MenuButton')

    await userEvent.click(button)
    expect(screen.getByRole('menu', {hidden: true})).toHaveAccessibleName('Actions')
  })

  it('marks a button component selected while the menu is open', async () => {
    render(
      <MenuButton
        button={<Button text="Actions" />}
        id="actions"
        menu={
          <Menu>
            <MenuItem text="Copy" />
          </Menu>
        }
      />,
    )
    const button = screen.getByRole('button', {name: 'Actions'})
    expect(button).not.toHaveAttribute('data-selected')

    await userEvent.click(button)
    expect(button).toHaveAttribute('data-selected')

    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(button).not.toHaveAttribute('data-selected'))
  })

  it('forwards a ref to the button element', () => {
    const ref = {current: null as HTMLButtonElement | null}
    render(<MenuButton button={<button type="button">Actions</button>} id="actions" ref={ref} />)
    expect(ref.current).toBe(screen.getByRole('button', {name: 'Actions'}))
  })

  it('sets the id on the button, as v4 did', () => {
    render(<MenuButton button={<button type="button">Actions</button>} id="actions" />)
    expect(screen.getByRole('button', {name: 'Actions'})).toHaveAttribute('id', 'actions')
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

describe('MenuItem colours', () => {
  async function items(menu: React.JSX.Element) {
    render(<MenuButton button={<button type="button">Actions</button>} id="actions" menu={menu} />)
    await userEvent.click(screen.getByRole('button', {name: 'Actions'}))
    return (name: string) =>
      Array.from(screen.getByRole('menuitem', {hidden: true, name}).classList)
  }

  it('are the --card-* colours of the tone, so what is inside the row follows them', async () => {
    const classesOfItem = await items(
      <Menu>
        <MenuItem text="Plain" />
        <MenuItem text="Danger" tone="critical" />
      </Menu>,
    )
    for (const [name, tone] of [
      ['Plain', 'default'],
      ['Danger', 'critical'],
    ] as const) {
      expect(classesOfItem(name)).toEqual(
        expect.arrayContaining([
          ...classesOf(menuStyles.itemSurface),
          ...classesOf(cardInteractive[tone]),
        ]),
      )
    }
  })

  it('a selected row has the selected fill of its tone, as the row the keyboard is on has in v4', async () => {
    const classesOfItem = await items(
      <Menu>
        <MenuItem text="Chosen" selected />
        <MenuItem text="Other" />
        <MenuItem text="Chosen primary" selected tone="primary" />
      </Menu>,
    )
    expect(classesOfItem('Chosen')).toEqual(expect.arrayContaining(classesOf(cardSelected.default)))
    expect(classesOfItem('Chosen primary')).toEqual(
      expect.arrayContaining(classesOf(cardSelected.primary)),
    )
    expect(classesOfItem('Other')).not.toEqual(
      expect.arrayContaining(classesOf(cardSelected.default)),
    )
  })

  it('a pressed link has the pressed fill, and a pressed button has none, as in v4', async () => {
    const classesOfItem = await items(
      <Menu>
        <MenuItem as="a" href="/docs" text="Docs" pressed />
        <MenuItem text="Button" pressed />
        <MenuItem text="Toggle" aria-pressed />
      </Menu>,
    )
    expect(classesOfItem('Docs')).toEqual(expect.arrayContaining(classesOf(cardPressed.default)))
    expect(classesOfItem('Button')).not.toEqual(
      expect.arrayContaining(classesOf(cardPressed.default)),
    )
    expect(classesOfItem('Toggle')).toEqual(expect.arrayContaining(classesOf(cardPressed.default)))
  })
})

describe('MenuItem contract', () => {
  function open(menu: React.JSX.Element) {
    render(<MenuButton button={<button type="button">Actions</button>} id="actions" menu={menu} />)
    return userEvent.click(screen.getByRole('button', {name: 'Actions'}))
  }

  it('renders custom children as the row', async () => {
    await open(
      <Menu>
        <MenuItem padding={1} paddingRight={3}>
          <span data-testid="custom">Custom row</span>
        </MenuItem>
      </Menu>,
    )
    const item = screen.getByRole('menuitem', {hidden: true})
    expect(within(item).getByTestId('custom')).toHaveTextContent('Custom row')
    expect(item).toHaveAccessibleName('Custom row')
  })

  it('renders the text row and children together, children last', async () => {
    await open(
      <Menu>
        <MenuItem icon={<svg data-testid="icon" />} text="Text">
          <span>After</span>
        </MenuItem>
      </Menu>,
    )
    const item = screen.getByRole('menuitem', {hidden: true})
    expect(item.textContent).toBe('TextAfter')
    expect(within(item).getByTestId('icon')).toBeInTheDocument()
  })

  it('takes a padding prop per side as static styles', async () => {
    await open(
      <Menu>
        <MenuItem padding={1} paddingRight={3} paddingY={2} text="Padded" />
      </Menu>,
    )
    const item = screen.getByRole('menuitem', {hidden: true})
    expect(item.getAttribute('style') ?? '').not.toContain('--')
    expect(item.className).not.toBe('')
  })

  it('marks a selected row with data-selected, not data-highlighted', async () => {
    await open(
      <Menu>
        <MenuItem selected text="Chosen" />
        <MenuItem text="Other" />
      </Menu>,
    )
    const chosen = screen.getByRole('menuitem', {hidden: true, name: 'Chosen'})
    const other = screen.getByRole('menuitem', {hidden: true, name: 'Other'})
    expect(chosen).toHaveAttribute('data-selected')
    expect(chosen).toHaveAttribute('data-ui', 'MenuItem')
    expect(other).not.toHaveAttribute('data-selected')
    expect(chosen).not.toHaveAttribute('data-highlighted')

    await userEvent.hover(other)
    expect(other).toHaveAttribute('data-highlighted')
    expect(other).not.toHaveAttribute('data-selected')
  })

  it('sets data-pressed for a pressed item that is not a button', async () => {
    await open(
      <Menu>
        <MenuItem as="a" href="/a" pressed text="Link" />
        <MenuItem pressed text="Button" />
      </Menu>,
    )
    expect(screen.getByRole('menuitem', {hidden: true, name: 'Link'})).toHaveAttribute(
      'data-pressed',
    )
    expect(screen.getByRole('menuitem', {hidden: true, name: 'Button'})).not.toHaveAttribute(
      'data-pressed',
    )
  })

  it('forwards the ref to the element it renders as', async () => {
    const buttonRef = {current: null as HTMLButtonElement | null}
    const linkRef = {current: null as HTMLAnchorElement | null}
    await open(
      <Menu>
        <MenuItem ref={buttonRef} text="Button" />
        <MenuItem as="a" href="/docs" ref={linkRef} text="Link" />
      </Menu>,
    )
    expect(buttonRef.current).toBe(screen.getByRole('menuitem', {hidden: true, name: 'Button'}))
    expect(linkRef.current).toBe(screen.getByRole('menuitem', {hidden: true, name: 'Link'}))
    expect(linkRef.current?.tagName).toBe('A')
  })

  it('lets a caller replace data-ui', async () => {
    await open(
      <Menu>
        <MenuItem data-ui="Custom" text="Item" />
      </Menu>,
    )
    expect(screen.getByRole('menuitem', {hidden: true})).toHaveAttribute('data-ui', 'Custom')
  })

  it('renders hotkeys with the kit Hotkeys', async () => {
    await open(
      <Menu>
        <MenuItem hotkeys={['Ctrl', 'K']} text="Search" />
      </Menu>,
    )
    const item = screen.getByRole('menuitem', {hidden: true})
    const hotkeys = item.querySelector('[data-ui="Hotkeys"]')
    expect(hotkeys).not.toBeNull()
    expect([...hotkeys!.querySelectorAll('[data-ui="KBD"]')].map((key) => key.textContent)).toEqual(
      ['Ctrl', 'K'],
    )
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

describe('MenuGroup submenu', () => {
  function Status(props: {name: string}) {
    const {isTopLayer} = useLayer()
    return <span data-testid={props.name}>{isTopLayer ? 'top' : 'covered'}</span>
  }

  function openSubmenu(group: React.JSX.Element) {
    render(
      <MenuButton
        button={<button type="button">Actions</button>}
        id="actions"
        menu={<Menu>{group}</Menu>}
      />,
    )
    return userEvent.click(screen.getByRole('button', {name: 'Actions'}))
  }

  it('takes the popup options of a menu: width, radius and scheme', async () => {
    await openSubmenu(
      <MenuGroup popover={{radius: 3, scheme: 'dark', width: 1}} text="More">
        <MenuItem text="Nested" />
      </MenuGroup>,
    )
    await userEvent.click(screen.getByRole('menuitem', {hidden: true, name: 'More'}))
    await screen.findByRole('menuitem', {hidden: true, name: 'Nested'})

    const submenu = screen.getAllByRole('menu', {hidden: true}).at(-1)!
    const classes = submenu.className.split(' ')
    expect(classes).toEqual(expect.arrayContaining(classesOf(popupWidthStyles(1))))
    expect(classes).toEqual(expect.arrayContaining(classesOf(radiusStyles(3))))
    expect(classes).toEqual(expect.arrayContaining(classesOf(darkScheme.dark)))
  })

  it('follows the portal element of its menu', async () => {
    const target = document.createElement('div')
    document.body.append(target)
    render(
      <PortalProvider element={target}>
        <MenuButton
          button={<button type="button">Actions</button>}
          id="actions"
          menu={
            <Menu>
              <MenuGroup text="More">
                <MenuItem text="Nested" />
              </MenuGroup>
            </Menu>
          }
          popover={{portal: true}}
        />
      </PortalProvider>,
    )
    await userEvent.click(screen.getByRole('button', {name: 'Actions'}))
    await userEvent.click(screen.getByRole('menuitem', {hidden: true, name: 'More'}))
    const nested = await screen.findByRole('menuitem', {hidden: true, name: 'Nested'})
    expect(target).toContainElement(nested)
    target.remove()
  })

  it('counts as an open layer only while it is open', async () => {
    function Example() {
      return (
        <LayerProvider>
          <MenuButton
            button={<button type="button">Actions</button>}
            id="actions"
            menu={
              <Menu>
                <MenuItem>
                  <Status name="menu" />
                </MenuItem>
                <MenuGroup text="More">
                  <MenuItem text="Nested" />
                </MenuGroup>
              </Menu>
            }
          />
        </LayerProvider>
      )
    }
    render(<Example />)
    await userEvent.click(screen.getByRole('button', {name: 'Actions'}))
    expect(screen.getByTestId('menu')).toHaveTextContent('top')

    await userEvent.click(screen.getByRole('menuitem', {hidden: true, name: 'More'}))
    await screen.findByRole('menuitem', {hidden: true, name: 'Nested'})
    expect(screen.getByTestId('menu')).toHaveTextContent('covered')

    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.getByTestId('menu')).toHaveTextContent('top'))
  })

  it('lets a caller replace data-ui on the group and the menu', async () => {
    render(
      <MenuButton
        button={<button type="button">Actions</button>}
        id="actions"
        menu={
          <Menu data-ui="MyMenu">
            <MenuDivider data-ui="MyDivider" />
            <MenuGroup data-ui="MyGroup" text="More">
              <MenuItem text="Nested" />
            </MenuGroup>
          </Menu>
        }
      />,
    )
    await userEvent.click(screen.getByRole('button', {name: 'Actions'}))
    expect(screen.getByRole('menu', {hidden: true})).toHaveAttribute('data-ui', 'MyMenu')
    expect(screen.getByRole('separator', {hidden: true})).toHaveAttribute('data-ui', 'MyDivider')
    expect(screen.getByRole('menuitem', {hidden: true, name: 'More'})).toHaveAttribute(
      'data-ui',
      'MyGroup',
    )
  })
})

describe('MenuDivider', () => {
  it('is a separator between items', async () => {
    render(<Example />)
    await userEvent.click(screen.getByRole('button', {name: 'Actions'}))
    expect(screen.getByRole('separator', {hidden: true})).toBeInTheDocument()
  })

  it('renders a plain divider outside a menu, as v4 does, instead of throwing', () => {
    const {container} = render(
      <>
        <MenuDivider className="outside" data-testid="divider" />
        <p>after</p>
      </>,
    )
    const divider = screen.getByTestId('divider')
    expect(divider.tagName).toBe('HR')
    expect(divider).toHaveAttribute('data-ui', 'MenuDivider')
    expect(divider).toHaveClass('outside')
    expect(container).toHaveTextContent('after')
  })

  it('is the UI SDK separator inside a menu and not a plain hr', async () => {
    render(<Example />)
    await userEvent.click(screen.getByRole('button', {name: 'Actions'}))
    const separator = screen.getByRole('separator', {hidden: true})
    expect(separator).toHaveAttribute('data-ui', 'MenuDivider')
    expect(separator.tagName).not.toBe('HR')
  })
})

describe('MenuItem role', () => {
  it('keeps a role the caller gives it', () => {
    render(
      <Menu>
        <MenuItem aria-checked role="menuitemradio" text="Choice" />
      </Menu>,
    )
    expect(screen.getByRole('menuitemradio', {hidden: true, name: 'Choice'})).toHaveAttribute(
      'aria-checked',
      'true',
    )
  })
})

describe('MenuItem children', () => {
  it('renders its children after the icon and text row', () => {
    render(
      <Menu>
        <MenuItem icon={() => <svg data-testid="own-icon" />} text="Own text">
          <span>Custom content</span>
        </MenuItem>
      </Menu>,
    )
    const item = screen.getByRole('menuitem', {hidden: true})
    expect(item).toHaveTextContent('Own text')
    expect(item).toHaveTextContent('Custom content')
    expect(screen.getByTestId('own-icon')).toBeInTheDocument()
    expect(item.textContent).toBe('Own textCustom content')
  })
})

describe('a text field in a Menu', () => {
  it('takes typed text instead of the menu looking for an item by name', async () => {
    const onKeyDown = vi.fn()
    render(
      <Menu>
        <input aria-label="Search" onKeyDown={onKeyDown} />
        <MenuItem text="Danish" />
        <MenuItem text="German" />
      </Menu>,
    )
    const search = screen.getByRole('textbox', {hidden: true, name: 'Search'})

    await userEvent.type(search, 'ger')

    expect(search).toHaveValue('ger')
    expect(search).toHaveFocus()
    expect(onKeyDown).toHaveBeenCalledTimes(3)
  })

  it('leaves the arrow keys to the menu', async () => {
    render(
      <Menu>
        <input aria-label="Search" />
        <MenuItem text="Danish" />
      </Menu>,
    )
    const search = screen.getByRole('textbox', {hidden: true, name: 'Search'})
    await userEvent.click(search)
    await userEvent.keyboard('{ArrowDown}')

    expect(screen.getByRole('menuitem', {hidden: true, name: 'Danish'})).toHaveAttribute(
      'data-highlighted',
    )
  })
})

describe('MenuItem role', () => {
  it('takes the role of its caller, for the rows of a single choice', () => {
    render(
      <Menu>
        <MenuItem aria-checked role="menuitemradio" text="Chosen" />
        <MenuItem text="Plain" />
      </Menu>,
    )
    expect(screen.getByRole('menuitemradio', {hidden: true, checked: true})).toHaveTextContent(
      'Chosen',
    )
    expect(screen.getByRole('menuitem', {hidden: true})).toHaveTextContent('Plain')
  })
})

describe('Menu with a header, a list and a footer', () => {
  it('pins the header and footer around a list region that holds the items', () => {
    const listRef = vi.fn()
    render(
      <Menu
        footer={<span>Footer</span>}
        header={<input aria-label="Filter" />}
        list={{ref: listRef}}
      >
        <MenuItem text="One" />
      </Menu>,
    )
    const menu = screen.getByRole('menu', {hidden: true})
    const list = menu.querySelector('[data-ui="MenuList"]')
    expect(list).toContainElement(screen.getByRole('menuitem', {hidden: true}))
    expect(list?.querySelector('input')).toBeNull()
    expect(menu.querySelector('[data-ui="MenuHeader"]')).toContainElement(
      screen.getByLabelText('Filter', {selector: 'input'}),
    )
    expect(menu.querySelector('[data-ui="MenuFooter"]')).toHaveTextContent('Footer')
    expect(listRef).toHaveBeenCalledWith(list)
  })

  it('leaves the items directly in the menu without them', () => {
    render(
      <Menu>
        <MenuItem text="One" />
      </Menu>,
    )
    const menu = screen.getByRole('menu', {hidden: true})
    expect(menu).toContainElement(screen.getByRole('menuitem', {hidden: true}))
    expect(menu.querySelector('[data-ui="MenuList"]')).toBeNull()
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
