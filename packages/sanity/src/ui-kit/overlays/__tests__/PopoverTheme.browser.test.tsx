import {useState} from 'react'
import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {Dialog, Popover, Tooltip} from '..'
import {Autocomplete} from '../../autocomplete'
import {LayerProvider} from '../../layer'
import {Card} from '../../layout'
import {Menu, MenuButton, MenuItem} from '../../menu'
import {KitProvider} from '../../theme'
import {ToastProvider, useToast} from '../../toast'

// The colours of the default tone, as `rgb()`: the surface of the Sanity theme in each scheme
const SURFACE = {light: 'rgb(255, 255, 255)', dark: 'rgb(19, 20, 27)'}

function backgroundOf(selector: string): string {
  return getComputedStyle(document.querySelector(selector)!).backgroundColor
}

function colorSchemeOf(selector: string): string {
  return getComputedStyle(document.querySelector(selector)!).colorScheme
}

describe('portalled popups under a dark KitProvider', () => {
  it('renders a popover dark, though its portal element is outside the provider', async () => {
    await render(
      <KitProvider scheme="dark">
        <LayerProvider>
          <Popover content={<span>content</span>} data-testid="popover" open portal>
            <button type="button">reference</button>
          </Popover>
        </LayerProvider>
      </KitProvider>,
    )
    await expect.element(page.getByTestId('popover')).toBeVisible()

    const popover = document.querySelector('[data-testid="popover"]')!
    expect(popover.closest('[data-ui="KitProvider"]')).toBeNull()
    expect(popover.getAttribute('data-scheme')).toBe('dark')
    expect(getComputedStyle(popover).backgroundColor).toBe(SURFACE.dark)
    expect(getComputedStyle(popover).colorScheme).toBe('dark')
  })

  it('renders a popover in the scheme of its prop, whatever the provider says', async () => {
    await render(
      <KitProvider scheme="dark">
        <LayerProvider>
          <Popover content="content" data-testid="popover" open scheme="light">
            <button type="button">reference</button>
          </Popover>
        </LayerProvider>
      </KitProvider>,
    )
    await expect.element(page.getByTestId('popover')).toBeVisible()
    expect(backgroundOf('[data-testid="popover"]')).toBe(SURFACE.light)
  })

  it('carries the tone of the Card it is declared in, with the whole --card-* contract', async () => {
    await render(
      <KitProvider scheme="dark">
        <LayerProvider>
          <Card tone="critical">
            <Popover content="content" data-testid="popover" open>
              <button type="button">reference</button>
            </Popover>
          </Card>
        </LayerProvider>
      </KitProvider>,
    )
    await expect.element(page.getByTestId('popover')).toBeVisible()

    const style = getComputedStyle(document.querySelector('[data-testid="popover"]')!)
    for (const name of [
      '--card-bg-color',
      '--card-fg-color',
      '--card-muted-fg-color',
      '--card-link-color',
      '--card-accent-fg-color',
      '--card-border-color',
      '--card-focus-ring-color',
      '--card-shadow-outline-color',
      '--card-hairline-soft-color',
      '--card-badge-primary-bg-color',
      '--card-avatar-blue-bg-color',
      '--card-skeleton-color-from',
      '--card-code-bg-color',
      '--card-kbd-bg-color',
    ]) {
      expect(style.getPropertyValue(name).trim(), name).not.toBe('')
    }
    const critical = getComputedStyle(document.querySelector('[data-testid="popover"]')!)
    expect(critical.backgroundColor).not.toBe(SURFACE.dark)
  })

  it('renders a tooltip, a dialog and a menu dark', async () => {
    await render(
      <KitProvider scheme="dark">
        <LayerProvider>
          <Dialog id="dialog" header="Dialog" data-testid="dialog" width={1}>
            <Tooltip content="tip" data-testid="tooltip">
              <button data-testid="tip-reference" type="button">
                tip
              </button>
            </Tooltip>
            <MenuButton
              button={
                <button data-testid="menu-button" type="button">
                  Menu
                </button>
              }
              id="menu"
              menu={
                <Menu>
                  <MenuItem text="Item" />
                </Menu>
              }
              popover={{'data-testid': 'menu'}}
            />
          </Dialog>
        </LayerProvider>
      </KitProvider>,
    )
    await expect.element(page.getByTestId('dialog')).toBeVisible()
    expect(backgroundOf('[data-testid="dialog"] [data-ui="Card"]')).toBe(SURFACE.dark)
    expect(colorSchemeOf('[data-testid="dialog"]')).toBe('dark')

    await userEvent.hover(page.getByTestId('tip-reference'))
    await expect.element(page.getByTestId('tooltip')).toBeVisible()
    expect(backgroundOf('[data-testid="tooltip"]')).toBe(SURFACE.dark)

    await userEvent.click(page.getByTestId('menu-button'))
    await expect.element(page.getByTestId('menu')).toBeVisible()
    expect(backgroundOf('[data-testid="menu"]')).toBe(SURFACE.dark)
  })

  it('renders the options of an autocomplete dark', async () => {
    await render(
      <KitProvider scheme="dark">
        <LayerProvider>
          <Autocomplete
            id="fruit"
            openOnFocus
            options={[{value: 'apple'}]}
            popover={{'data-testid': 'results'}}
          />
        </LayerProvider>
      </KitProvider>,
    )
    await userEvent.click(page.getByRole('combobox'))
    await expect.element(page.getByTestId('results')).toBeVisible()
    expect(backgroundOf('[data-testid="results"]')).toBe(SURFACE.dark)
  })

  it('renders a toast dark, in the tone of its status', async () => {
    function Push() {
      const {push} = useToast()
      return (
        <button
          data-testid="push"
          onClick={() => push({id: 'toast', status: 'error', title: 'Failed'})}
          type="button"
        >
          push
        </button>
      )
    }
    await render(
      <KitProvider scheme="dark">
        <LayerProvider>
          <ToastProvider>
            <Push />
          </ToastProvider>
        </LayerProvider>
      </KitProvider>,
    )
    await userEvent.click(page.getByTestId('push'))
    await expect.element(page.getByText('Failed')).toBeVisible()

    const toast = document.querySelector('[data-ui="Toast"]')!
    expect(toast.closest('[data-ui="ToastProvider"]')!.getAttribute('data-scheme')).toBe('dark')
    expect(getComputedStyle(toast).backgroundColor).not.toBe(SURFACE.dark)
    expect(getComputedStyle(toast).colorScheme).toBe('dark')
  })

  it('renders in place, with no portal, for portal={false}', async () => {
    await render(
      <KitProvider scheme="dark">
        <LayerProvider>
          <div data-testid="host">
            <Popover content="content" data-testid="popover" open portal={false}>
              <button type="button">reference</button>
            </Popover>
          </div>
        </LayerProvider>
      </KitProvider>,
    )
    await expect.element(page.getByTestId('popover')).toBeVisible()

    expect(
      document
        .querySelector('[data-testid="host"]')!
        .contains(document.querySelector('[data-testid="popover"]')),
    ).toBe(true)
    expect(backgroundOf('[data-testid="popover"]')).toBe(SURFACE.dark)
  })
})

describe('Popover', () => {
  it('keeps its content mounted, with its state, after it has been closed', async () => {
    function Host() {
      const [open, setOpen] = useState(true)
      return (
        <KitProvider scheme="light">
          <LayerProvider>
            <Popover content={<input data-testid="field" defaultValue="" />} open={open}>
              <button data-testid="toggle" onClick={() => setOpen((value) => !value)} type="button">
                toggle
              </button>
            </Popover>
          </LayerProvider>
        </KitProvider>
      )
    }
    await render(<Host />)
    await userEvent.fill(page.getByTestId('field'), 'kept')

    await userEvent.click(page.getByTestId('toggle'))
    await expect.element(page.getByTestId('field')).not.toBeVisible()
    expect(document.querySelector<HTMLInputElement>('[data-testid="field"]')!.value).toBe('kept')

    await userEvent.click(page.getByTestId('toggle'))
    await expect.element(page.getByTestId('field')).toBeVisible()
    expect(document.querySelector<HTMLInputElement>('[data-testid="field"]')!.value).toBe('kept')
  })

  it('reports the placement it flipped to as data-placement', async () => {
    await render(
      <KitProvider scheme="light">
        <LayerProvider>
          <div style={{height: '100vh', position: 'relative'}}>
            <div style={{bottom: 8, left: 40, position: 'absolute'}}>
              <Popover
                content={<div style={{height: 120, width: 120}}>content</div>}
                data-testid="popover"
                open
                placement="bottom"
              >
                <button type="button">reference</button>
              </Popover>
            </div>
          </div>
        </LayerProvider>
      </KitProvider>,
    )
    await expect.element(page.getByTestId('popover')).toBeVisible()
    await expect
      .poll(() => document.querySelector('[data-testid="popover"]')!.getAttribute('data-placement'))
      .toBe('top')
  })

  it('hides while its reference is scrolled out of the referenceBoundary', async () => {
    function Host() {
      const [boundary, setBoundary] = useState<HTMLElement | null>(null)
      return (
        <KitProvider scheme="light">
          <LayerProvider>
            <div
              data-testid="scroller"
              ref={setBoundary}
              style={{height: 160, margin: 40, overflow: 'auto', width: 300}}
            >
              <div style={{height: 400, paddingTop: 20}}>
                <Popover content="content" data-testid="popover" open referenceBoundary={boundary}>
                  <button type="button">reference</button>
                </Popover>
              </div>
            </div>
          </LayerProvider>
        </KitProvider>
      )
    }
    await render(<Host />)
    await expect.element(page.getByTestId('popover')).toBeVisible()
    const positioner = () =>
      document.querySelector('[data-testid="popover"]')!.closest('[data-ui="PopoverPositioner"]')!
    expect(positioner().hasAttribute('data-reference-hidden')).toBe(false)

    document.querySelector('[data-testid="scroller"]')!.scrollTop = 300
    await expect.poll(() => positioner().hasAttribute('data-reference-hidden')).toBe(true)
    expect(getComputedStyle(positioner()).visibility).toBe('hidden')

    document.querySelector('[data-testid="scroller"]')!.scrollTop = 0
    await expect.poll(() => positioner().hasAttribute('data-reference-hidden')).toBe(false)
  })
})
