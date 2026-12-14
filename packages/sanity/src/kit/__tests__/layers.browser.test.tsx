import {Portal as LegacyPortal} from '@sanity/ui'
import {type ReactNode, useRef, useState} from 'react'
import {describe, expect, test, vi} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {
  Autocomplete,
  Dialog,
  Menu,
  MenuButton,
  MenuItem,
  Popover,
  PortalProvider,
  Select,
  Tooltip,
  useClickOutsideEvent,
  useGlobalKeyDown,
  themeValues,
  useLayer,
} from '..'

/** What a call site does with a popover: it owns `open` and closes it on Escape or an outside press while it is the top layer. */
function ClosablePopover(props: {
  children: ReactNode
  label: string
  onClosed?: () => void
  portal?: boolean
}) {
  const [open, setOpen] = useState(true)
  const [element, setElement] = useState<HTMLDivElement | null>(null)
  return (
    <Popover
      content={
        <Closer element={element} onClose={() => (setOpen(false), props.onClosed?.())}>
          <div ref={setElement} style={{padding: 12}}>
            {props.children}
          </div>
        </Closer>
      }
      open={open}
      portal={props.portal}
    >
      <button onClick={() => setOpen((current) => !current)} type="button">
        {props.label}
      </button>
    </Popover>
  )
}

/** Inside the popover's layer, like the content of a v4 `Popover`. */
function Closer(props: {children: ReactNode; element: HTMLElement | null; onClose: () => void}) {
  const {isTopLayer} = useLayer()
  useGlobalKeyDown((event) => {
    if (event.key === 'Escape' && isTopLayer) props.onClose()
  })
  useClickOutsideEvent(isTopLayer && props.onClose, () => [props.element])
  return props.children
}

describe('layers', () => {
  test('a legacy @sanity/ui Portal inside a kit Dialog stays interactive', async () => {
    const onClick = vi.fn()
    await render(
      <Dialog header="Dialog" id="dialog" onClose={() => {}}>
        <LegacyPortal>
          <button onClick={onClick} type="button">
            Legacy portal button
          </button>
        </LegacyPortal>
      </Dialog>,
    )
    await page.getByRole('button', {name: 'Legacy portal button'}).click({timeout: 3000})
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  test('Escape closes a popover inside a dialog first, then the dialog', async () => {
    const onClose = vi.fn()
    const onPopoverClosed = vi.fn()
    await render(
      <Dialog header="Dialog" id="dialog" onClose={onClose}>
        <ClosablePopover label="Anchor" onClosed={onPopoverClosed}>
          <button type="button">In popover</button>
        </ClosablePopover>
      </Dialog>,
    )
    await expect.element(page.getByRole('button', {name: 'In popover'})).toBeVisible()
    await page.getByRole('button', {name: 'In popover'}).click()

    await userEvent.keyboard('{Escape}')
    expect(onPopoverClosed).toHaveBeenCalledTimes(1)
    expect(onClose).not.toHaveBeenCalled()

    await userEvent.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  test('a press in the dialog outside the popover closes the popover, not the dialog', async () => {
    const onClose = vi.fn()
    const onClickOutside = vi.fn()
    const onPopoverClosed = vi.fn()
    await render(
      <Dialog header="Dialog" id="dialog" onClickOutside={onClickOutside} onClose={onClose}>
        <ClosablePopover label="Anchor" onClosed={onPopoverClosed}>
          <button type="button">In popover</button>
        </ClosablePopover>
        <p>Dialog text</p>
      </Dialog>,
    )
    await expect.element(page.getByRole('button', {name: 'In popover'})).toBeVisible()

    await page.getByText('Dialog text').click()

    expect(onPopoverClosed).toHaveBeenCalledTimes(1)
    expect(onClose).not.toHaveBeenCalled()
    expect(onClickOutside).not.toHaveBeenCalled()
  })

  test('a menu inside a popover takes Escape and the outside press first', async () => {
    const onPopoverClosed = vi.fn()
    await render(
      <ClosablePopover label="Anchor" onClosed={onPopoverClosed}>
        <MenuButton
          button={<button type="button">Open menu</button>}
          id="nested"
          menu={
            <Menu>
              <MenuItem text="Item" />
            </Menu>
          }
        />
      </ClosablePopover>,
    )
    await page.getByRole('button', {name: 'Open menu'}).click()
    await expect.element(page.getByRole('menuitem', {name: 'Item'})).toBeVisible()

    await userEvent.keyboard('{Escape}')
    await expect.poll(() => page.getByRole('menuitem', {name: 'Item'}).query()).toBeNull()
    expect(onPopoverClosed).not.toHaveBeenCalled()

    await userEvent.keyboard('{Escape}')
    expect(onPopoverClosed).toHaveBeenCalledTimes(1)
  })

  test('a menu inside a popover leaves the popover open on a press in the menu', async () => {
    const onPopoverClosed = vi.fn()
    await render(
      <ClosablePopover label="Anchor" onClosed={onPopoverClosed}>
        <MenuButton
          button={<button type="button">Open menu</button>}
          id="nested"
          menu={
            <Menu>
              <MenuItem text="Item" />
            </Menu>
          }
        />
      </ClosablePopover>,
    )
    await page.getByRole('button', {name: 'Open menu'}).click()
    await page.getByRole('menuitem', {name: 'Item'}).click()
    expect(onPopoverClosed).not.toHaveBeenCalled()
  })

  test('a select inside a portalled popover leaves the popover open on a press in its list', async () => {
    const onPopoverClosed = vi.fn()
    function Host() {
      const [host, setHost] = useState<HTMLDivElement | null>(null)
      return (
        <>
          <div ref={setHost} />
          <PortalProvider element={host}>
            <ClosablePopover label="Anchor" onClosed={onPopoverClosed} portal>
              <Select defaultValue="a" fontSize={1} padding={2}>
                <option value="a">Alpha</option>
                <option value="b">Beta</option>
              </Select>
            </ClosablePopover>
          </PortalProvider>
        </>
      )
    }
    await render(<Host />)
    await page.getByRole('combobox').click()
    await page.getByRole('option', {name: 'Beta'}).click()
    await expect.element(page.getByRole('combobox')).toHaveTextContent('Beta')
    expect(onPopoverClosed).not.toHaveBeenCalled()
  })

  test('Escape in an open autocomplete inside a popover closes the list, not the popover', async () => {
    const onPopoverClosed = vi.fn()
    function Host() {
      const [host, setHost] = useState<HTMLDivElement | null>(null)
      return (
        <>
          <div ref={setHost} />
          <PortalProvider element={host}>
            <ClosablePopover label="Anchor" onClosed={onPopoverClosed} portal>
              <Autocomplete
                aria-label="Search"
                id="search"
                options={[{value: 'alpha'}, {value: 'beta'}]}
              />
            </ClosablePopover>
          </PortalProvider>
        </>
      )
    }
    await render(<Host />)
    await page.getByRole('combobox', {name: 'Search'}).fill('be')
    await expect.element(page.getByRole('option', {name: 'beta'})).toBeVisible()
    await userEvent.keyboard('{Escape}')
    await expect.element(page.getByRole('option', {name: 'beta'})).not.toBeInTheDocument()
    expect(onPopoverClosed).not.toHaveBeenCalled()

    await userEvent.keyboard('{Escape}')
    await vi.waitFor(() => expect(onPopoverClosed).toHaveBeenCalledTimes(1))
  })

  test('a tooltip that never opened leaves its parent the top layer', async () => {
    function Probe() {
      const {isTopLayer} = useLayer()
      const holder = useRef<HTMLSpanElement>(null)
      return (
        <span data-top={String(isTopLayer)} ref={holder}>
          probe
        </span>
      )
    }
    await render(
      <Dialog header="Dialog" id="dialog" onClose={() => {}}>
        <Probe />
        <Tooltip content="Tip" delay={0}>
          <button type="button">Hover me</button>
        </Tooltip>
      </Dialog>,
    )
    const probe = page.getByText('probe')
    await expect.element(probe).toHaveAttribute('data-top', 'true')

    await page.getByRole('button', {name: 'Hover me'}).hover()
    await expect.element(probe).toHaveAttribute('data-top', 'false')

    await userEvent.keyboard('{Escape}')
    await expect.element(probe).toHaveAttribute('data-top', 'true')
  })

  test('popover and menu widths cap at the container widths, not at pixels', async () => {
    await render(
      <>
        <Popover content={<div data-testid="popover">Popover</div>} open width={1}>
          <button type="button">Popover anchor</button>
        </Popover>
        <MenuButton
          button={<button type="button">Open menu</button>}
          id="menu"
          menu={
            <Menu>
              <MenuItem text="Item" />
            </Menu>
          }
          popover={{width: [0, 2]}}
        />
      </>,
    )
    const popover = page.getByTestId('popover').element().closest('[popover]')!
    expect(getComputedStyle(popover).maxWidth).toBe(`${themeValues.container[1]}px`)

    await page.getByRole('button', {name: 'Open menu'}).click()
    const menu = page.getByRole('menu').element()
    expect(getComputedStyle(menu).maxWidth).toBe(`${themeValues.container[2]}px`)
  })

  test('a menu moves focus with the arrow keys, runs an item and gives focus back to its button', async () => {
    const onClick = vi.fn()
    await render(
      <MenuButton
        button={<button type="button">Open menu</button>}
        id="menu"
        menu={
          <Menu>
            <MenuItem text="First" />
            <MenuItem onClick={onClick} text="Second" />
          </Menu>
        }
      />,
    )
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    await expect.element(page.getByRole('menuitem', {name: 'First'})).toHaveFocus()

    await userEvent.keyboard('{ArrowDown}')
    await expect.element(page.getByRole('menuitem', {name: 'Second'})).toHaveFocus()
    await userEvent.keyboard('{Enter}')

    expect(onClick).toHaveBeenCalledTimes(1)
    await expect.element(page.getByRole('button', {name: 'Open menu'})).toHaveFocus()
  })

  test('a menu with __unstable_disableRestoreFocusOnClose leaves focus where it is on close', async () => {
    await render(
      <>
        <MenuButton
          __unstable_disableRestoreFocusOnClose
          button={<button type="button">Open menu</button>}
          id="menu"
          menu={
            <Menu>
              <MenuItem text="First" />
            </Menu>
          }
        />
        <button type="button">Elsewhere</button>
      </>,
    )
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    await expect.element(page.getByRole('menuitem', {name: 'First'})).toHaveFocus()

    await userEvent.keyboard('{Escape}')
    await expect.poll(() => page.getByRole('menuitem', {name: 'First'}).query()).toBeNull()
    await expect.element(page.getByRole('button', {name: 'Open menu'})).not.toHaveFocus()
  })
})
