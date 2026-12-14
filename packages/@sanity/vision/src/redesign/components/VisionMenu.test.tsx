import {act, cleanup, fireEvent, render, screen, within} from '@testing-library/react'
import {afterEach, describe, expect, it, vi} from 'vitest'

import {VisionTestProvider} from '../../../test/TestProvider'
import {tooltipTexts} from '../../../test/tooltip'
import {
  VisionMenu,
  VisionMenuButton,
  VisionMenuDivider,
  VisionMenuItem,
  VisionMenuRadioGroup,
  VisionMenuRadioItem,
} from './VisionMenu'

vi.stubGlobal(
  'matchMedia',
  vi.fn((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
)

afterEach(cleanup)

const settle = (ms = 50) => act(() => new Promise((resolve) => setTimeout(resolve, ms)))

/** A press, as a pointer makes it: the menu opens as the button goes down */
async function press(element: HTMLElement) {
  await act(async () => {
    element.focus()
    fireEvent.pointerDown(element)
    fireEvent.click(element)
    await new Promise((resolve) => setTimeout(resolve, 50))
  })
}

const isOpen = (button: HTMLElement) => button.getAttribute('aria-expanded') === 'true'

describe('VisionMenuButton', () => {
  it('opens a menu named by the button, which holds its items', async () => {
    render(
      <VisionTestProvider>
        <VisionMenuButton
          button={<button type="button">Actions</button>}
          menu={
            <VisionMenu>
              <VisionMenuItem text="Copy" />
              <VisionMenuItem text="Delete" tone="critical" />
            </VisionMenu>
          }
        />
      </VisionTestProvider>,
    )
    const button = screen.getByRole('button', {name: 'Actions'})
    expect(button.getAttribute('aria-haspopup')).toBe('menu')
    expect(isOpen(button)).toBe(false)

    await press(button)
    expect(isOpen(button)).toBe(true)
    const menu = screen.getByRole('menu')
    expect(menu.id).toBe(button.getAttribute('aria-controls'))
    expect(menu.getAttribute('aria-labelledby')).toBe(button.id)
    expect(
      within(menu)
        .getAllByRole('menuitem')
        .map((item) => item.textContent),
    ).toEqual(['Copy', 'Delete'])
  })

  it('names its menu when it is given a label', async () => {
    render(
      <VisionTestProvider>
        <VisionMenuButton
          button={<button type="button">View</button>}
          menu={
            <VisionMenu aria-label="Result view">
              <VisionMenuItem text="JSON" />
            </VisionMenu>
          }
        />
      </VisionTestProvider>,
    )
    await press(screen.getByRole('button', {name: 'View'}))
    expect(screen.getByRole('menu', {name: 'Result view'})).toBeTruthy()
  })

  it('closes on a chosen item before its onClick runs, and chooses nothing from a disabled one', async () => {
    const chosen: string[] = []
    render(
      <VisionTestProvider>
        <VisionMenuButton
          button={<button type="button">Actions</button>}
          menu={
            <VisionMenu>
              <VisionMenuItem disabled onClick={() => chosen.push('json')} text="JSON" />
              <VisionMenuItem onClick={() => chosen.push('types')} text="Types" />
            </VisionMenu>
          }
        />
      </VisionTestProvider>,
    )
    const button = screen.getByRole('button', {name: 'Actions'})
    await press(button)
    const item = (name: string) => screen.getByRole('menuitem', {name})
    expect(item('JSON').getAttribute('aria-disabled')).toBe('true')

    fireEvent.click(item('JSON'))
    await settle()
    expect(chosen).toEqual([])
    expect(isOpen(button)).toBe(true)

    fireEvent.click(item('Types'))
    await settle()
    expect(chosen).toEqual(['types'])
    expect(isOpen(button)).toBe(false)
  })

  it('says why a disabled item is, in a tooltip that describes the item', async () => {
    render(
      <VisionTestProvider>
        <VisionMenuButton
          button={<button type="button">Actions</button>}
          menu={
            <VisionMenu>
              <VisionMenuItem disabled disabledReason="No params" text="TypeScript" />
              <VisionMenuItem disabled disabledReason="No params either" text="Zod" />
            </VisionMenu>
          }
        />
      </VisionTestProvider>,
    )
    await press(screen.getByRole('button', {name: 'Actions'}))
    for (const [name, reason] of [
      ['TypeScript', 'No params'],
      ['Zod', 'No params either'],
    ]) {
      const item = screen.getByRole('menuitem', {name})
      expect(document.getElementById(item.getAttribute('aria-describedby')!)?.textContent).toBe(
        reason,
      )
    }
  })

  it('moves between items with the arrow keys, Home and End', async () => {
    render(
      <VisionTestProvider>
        <VisionMenuButton
          button={<button type="button">Actions</button>}
          menu={
            <VisionMenu>
              <VisionMenuItem text="First" />
              <VisionMenuItem text="Second" />
              <VisionMenuDivider />
              <VisionMenuItem text="Third" />
            </VisionMenu>
          }
        />
      </VisionTestProvider>,
    )
    await press(screen.getByRole('button', {name: 'Actions'}))
    const menu = screen.getByRole('menu')
    const item = (name: string) => screen.getByRole('menuitem', {name})

    // A menu opens with focus on its first item
    expect(menu.contains(document.activeElement)).toBe(true)
    fireEvent.keyDown(document.activeElement!, {key: 'Home'})
    expect(document.activeElement).toBe(item('First'))
    fireEvent.keyDown(item('First'), {key: 'ArrowDown'})
    expect(document.activeElement).toBe(item('Second'))
    fireEvent.keyDown(item('Second'), {key: 'ArrowDown'})
    expect(document.activeElement).toBe(item('Third'))
    fireEvent.keyDown(item('Third'), {key: 'Home'})
    expect(document.activeElement).toBe(item('First'))
    fireEvent.keyDown(item('First'), {key: 'End'})
    expect(document.activeElement).toBe(item('Third'))
  })

  it('marks the chosen option of a group of radio items, and reports the one picked', async () => {
    const onChange = vi.fn()
    render(
      <VisionTestProvider>
        <VisionMenuButton
          button={<button type="button">View</button>}
          menu={
            <VisionMenu aria-label="Result view">
              <VisionMenuRadioGroup label="Result view" onChange={onChange} value="json">
                <VisionMenuRadioItem text="JSON" value="json" />
                <VisionMenuRadioItem text="Tree" value="tree" />
              </VisionMenuRadioGroup>
            </VisionMenu>
          }
        />
      </VisionTestProvider>,
    )
    await press(screen.getByRole('button', {name: 'View'}))
    const option = (name: string) => screen.getByRole('menuitemradio', {name})
    expect(option('JSON').getAttribute('aria-checked')).toBe('true')
    expect(option('Tree').getAttribute('aria-checked')).toBe('false')

    fireEvent.click(option('Tree'))
    expect(onChange).toHaveBeenCalledWith('tree')
  })

  it('closes on Escape and gives focus back to the button', async () => {
    render(
      <VisionTestProvider>
        <VisionMenuButton
          button={<button type="button">Actions</button>}
          menu={
            <VisionMenu>
              <VisionMenuItem text="Copy" />
            </VisionMenu>
          }
        />
      </VisionTestProvider>,
    )
    const button = screen.getByRole('button', {name: 'Actions'})
    await press(button)
    const item = screen.getByRole('menuitem', {name: 'Copy'})
    await act(async () => {
      fireEvent.keyDown(item, {key: 'Escape'})
      await new Promise((resolve) => setTimeout(resolve, 250))
    })
    expect(isOpen(button)).toBe(false)
    expect(document.activeElement).toBe(button)
  })

  it('calls onOpen and onClose as the menu opens and closes', async () => {
    const onOpen = vi.fn()
    const onClose = vi.fn()
    render(
      <VisionTestProvider>
        <VisionMenuButton
          button={<button type="button">Actions</button>}
          menu={
            <VisionMenu>
              <VisionMenuItem text="Copy" />
            </VisionMenu>
          }
          onClose={onClose}
          onOpen={onOpen}
        />
      </VisionTestProvider>,
    )
    const button = screen.getByRole('button', {name: 'Actions'})
    await press(button)
    expect(onOpen).toHaveBeenCalledTimes(1)
    expect(onClose).not.toHaveBeenCalled()
    await act(async () => {
      fireEvent.keyDown(screen.getByRole('menuitem', {name: 'Copy'}), {key: 'Escape'})
      await new Promise((resolve) => setTimeout(resolve, 250))
    })
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('keeps its tooltip off while the menu is open and after it closes, until focus leaves or the pointer enters', async () => {
    render(
      <VisionTestProvider>
        <VisionMenuButton
          button={<button type="button">Actions</button>}
          menu={
            <VisionMenu>
              <VisionMenuItem text="Copy" />
            </VisionMenu>
          }
          tooltip="Query actions"
        />
        <button type="button">Next</button>
      </VisionTestProvider>,
    )
    const button = screen.getByRole('button', {name: 'Actions'})
    expect(tooltipTexts()).toEqual(['Query actions'])

    await press(button)
    expect(tooltipTexts()).toEqual([])

    await act(async () => {
      fireEvent.keyDown(screen.getByRole('menuitem', {name: 'Copy'}), {key: 'Escape'})
      await new Promise((resolve) => setTimeout(resolve, 250))
    })
    expect(document.activeElement).toBe(button)
    expect(tooltipTexts()).toEqual([])

    await act(async () => screen.getByRole('button', {name: 'Next'}).focus())
    await settle()
    expect(tooltipTexts()).toEqual(['Query actions'])
  })
})
