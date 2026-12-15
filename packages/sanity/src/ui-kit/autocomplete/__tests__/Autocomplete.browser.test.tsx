import {useState} from 'react'
import {describe, expect, it, vi} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {LayerProvider} from '../../layer'
import {Dialog, Popover} from '../../overlays'
import {KitProvider} from '../../theme'
import {Autocomplete} from '../Autocomplete'

const OPTIONS = [{value: 'apple'}, {value: 'apricot'}, {value: 'banana'}, {value: 'cherry'}]

function Field(props: Partial<React.ComponentProps<typeof Autocomplete>>) {
  return (
    <Autocomplete
      id="fruit"
      options={OPTIONS}
      placeholder="Pick a fruit"
      popover={{'data-testid': 'popup'}}
      {...props}
    />
  )
}

function listbox() {
  return document.querySelector('[data-ui="AutoComplete__results"]')
}

describe('Autocomplete in a dialog', () => {
  it('closes the list on Escape and leaves the dialog open, then the dialog on the next Escape', async () => {
    const onClose = vi.fn()
    await render(
      <div data-scheme="light">
        <Dialog header="Dialog" id="dialog" onClose={onClose} width={1}>
          <div style={{padding: 20}}>
            <Field />
          </div>
        </Dialog>
      </div>,
    )

    await userEvent.click(page.getByRole('combobox'))
    await userEvent.keyboard('ap')
    await expect.element(page.getByTestId('popup')).toBeVisible()

    await userEvent.keyboard('{Escape}')
    await expect.poll(() => listbox()).toBeNull()
    expect(onClose).not.toHaveBeenCalled()
    expect(document.querySelector('[data-ui="Dialog"]')).not.toBeNull()
    await expect.element(page.getByRole('combobox')).toHaveValue('')
    await expect.element(page.getByRole('combobox')).toHaveFocus()

    // With the list closed Escape is the dialog's, as in v4
    await userEvent.keyboard('{Escape}')
    await expect.poll(() => onClose.mock.calls.length).toBe(1)
  })

  it('does not close a popover around the field on the Escape that closes the list', async () => {
    const onEscape = vi.fn()
    function Host() {
      const [open, setOpen] = useState(true)
      return (
        <KitProvider scheme="light">
          <LayerProvider>
            <div
              onKeyDown={(event) => {
                if (event.key === 'Escape') {
                  onEscape()
                  setOpen(false)
                }
              }}
              role="presentation"
            >
              <Popover content={<Field />} data-testid="outer" open={open}>
                <button type="button">reference</button>
              </Popover>
            </div>
          </LayerProvider>
        </KitProvider>
      )
    }
    await render(<Host />)
    await userEvent.click(page.getByRole('combobox'))
    await userEvent.keyboard('ap')
    await expect.element(page.getByTestId('popup')).toBeVisible()

    await userEvent.keyboard('{Escape}')
    await expect.poll(() => listbox()).toBeNull()
    expect(onEscape).not.toHaveBeenCalled()
    await expect.element(page.getByTestId('outer')).toBeVisible()
  })
})

describe('Autocomplete popup', () => {
  it('selects with the keyboard alone: type, ArrowDown, Enter', async () => {
    const onSelect = vi.fn()
    const onChange = vi.fn()
    await render(
      <KitProvider scheme="light">
        <LayerProvider>
          <Field onChange={onChange} onSelect={onSelect} />
        </LayerProvider>
      </KitProvider>,
    )
    await userEvent.tab()
    await userEvent.keyboard('ban')
    await expect.element(page.getByTestId('popup')).toBeVisible()
    await userEvent.keyboard('{ArrowDown}{Enter}')
    expect(onSelect).toHaveBeenCalledExactlyOnceWith('banana')
    expect(onChange).toHaveBeenCalledExactlyOnceWith('banana')
    await expect.element(page.getByRole('combobox')).toHaveValue('banana')
    await expect.poll(() => listbox()).toBeNull()
  })

  it('hides while the field is scrolled out of the referenceBoundary', async () => {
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
                <Field popover={{'data-testid': 'popup', 'referenceBoundary': boundary}} />
              </div>
            </div>
          </LayerProvider>
        </KitProvider>
      )
    }
    await render(<Host />)
    await userEvent.click(page.getByRole('combobox'))
    await userEvent.keyboard('a')
    await expect.element(page.getByTestId('popup')).toBeVisible()
    const positioner = () => document.querySelector('[data-testid="popup"]')!.parentElement!
    expect(positioner().hasAttribute('data-reference-hidden')).toBe(false)

    document.querySelector('[data-testid="scroller"]')!.scrollTop = 300
    await expect.poll(() => positioner().hasAttribute('data-reference-hidden')).toBe(true)
    expect(getComputedStyle(positioner()).visibility).toBe('hidden')

    document.querySelector('[data-testid="scroller"]')!.scrollTop = 0
    await expect.poll(() => positioner().hasAttribute('data-reference-hidden')).toBe(false)
  })

  it('reports the hover of the popup to the caller as well as to itself', async () => {
    const onMouseEnter = vi.fn()
    const onMouseLeave = vi.fn()
    await render(
      <KitProvider scheme="light">
        <LayerProvider>
          <Field popover={{'data-testid': 'popup', onMouseEnter, onMouseLeave}} />
        </LayerProvider>
      </KitProvider>,
    )
    await userEvent.click(page.getByRole('combobox'))
    await userEvent.keyboard('a')
    await expect.element(page.getByTestId('popup')).toBeVisible()

    await userEvent.hover(page.getByTestId('popup'))
    await expect.poll(() => onMouseEnter.mock.calls.length).toBe(1)
    await userEvent.unhover(page.getByTestId('popup'))
    await expect.poll(() => onMouseLeave.mock.calls.length).toBe(1)
  })
})
