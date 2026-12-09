import {act, cleanup, fireEvent, render, screen} from '@testing-library/react'
import {afterEach, describe, expect, it} from 'vitest'

import {VisionMenu, VisionMenuButton, VisionMenuItem} from './VisionMenu'

afterEach(cleanup)

/** `Menu` sets `aria-expanded` from the popover's `toggle` event, which is queued as a task */
const settle = () => act(() => new Promise((resolve) => setTimeout(resolve, 0)))

describe('VisionMenuButton', () => {
  it('closes its tooltip and keeps it closed while the menu is open', async () => {
    render(
      <VisionMenuButton
        button={<button type="button">Actions</button>}
        menu={
          <VisionMenu>
            <VisionMenuItem text="Copy" />
          </VisionMenu>
        }
        tooltip="Query actions"
      />,
    )
    const button = screen.getByRole('button', {name: 'Actions'})
    const tooltip = document.getElementById(button.getAttribute('interestfor')!)!
    act(() => tooltip.showPopover())
    expect(tooltip.matches(':popover-open')).toBe(true)

    await act(async () => button.click())

    await settle()
    expect(button.getAttribute('aria-expanded')).toBe('true')
    expect(tooltip.matches(':popover-open')).toBe(false)
    expect(button.hasAttribute('interestfor')).toBe(false)
  })

  it('keeps its tooltip off after the menu closes and focus returns, until focus leaves or the pointer enters', async () => {
    render(
      <>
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
      </>,
    )
    const button = screen.getByRole('button', {name: 'Actions'})
    await act(async () => button.click())
    fireEvent.keyDown(screen.getByRole('menu'), {key: 'Escape'})

    expect(document.activeElement).toBe(button)
    expect(button.hasAttribute('interestfor')).toBe(false)

    act(() => screen.getByRole('button', {name: 'Next'}).focus())
    expect(button.hasAttribute('interestfor')).toBe(true)

    await act(async () => button.click())
    fireEvent.keyDown(screen.getByRole('menu'), {key: 'Escape'})
    expect(button.hasAttribute('interestfor')).toBe(false)

    fireEvent.pointerEnter(button)
    expect(button.hasAttribute('interestfor')).toBe(true)
  })

  it('points aria-controls at its menu only while open, even when the button already names another element', async () => {
    render(
      <VisionMenuButton
        button={
          <button aria-controls="result" type="button">
            Views
          </button>
        }
        menu={
          <VisionMenu>
            <VisionMenuItem text="JSON" />
          </VisionMenu>
        }
      />,
    )
    const button = screen.getByRole('button', {name: 'Views'})
    expect(button.hasAttribute('aria-controls')).toBe(false)

    await act(async () => button.click())
    const menu = screen.getByRole('menu')
    expect(document.getElementById(button.getAttribute('aria-controls')!)?.contains(menu)).toBe(
      true,
    )
    expect(menu.textContent).toContain('JSON')

    fireEvent.keyDown(menu, {key: 'Escape'})
    await settle()
    expect(button.getAttribute('aria-expanded')).toBe('false')
    expect(button.hasAttribute('aria-controls')).toBe(false)
  })

  it('keeps its items out of the tab order, and closes on Tab and Shift+Tab without stopping the key', async () => {
    render(
      <VisionMenuButton
        button={<button type="button">Actions</button>}
        menu={
          <VisionMenu>
            <VisionMenuItem text="Copy" />
            <VisionMenuItem disabled disabledReason="Nothing to export" text="Export" />
            <VisionMenuItem text="Delete" />
          </VisionMenu>
        }
      />,
    )
    const button = screen.getByRole('button', {name: 'Actions'})
    await act(async () => button.click())
    const items = screen.getAllByRole('menuitem')
    expect(items.map((item) => item.tabIndex)).toEqual([-1, -1, -1])

    // The browser moves focus on from the button the closed menu gives it back to
    expect(fireEvent.keyDown(items[0], {key: 'Tab'})).toBe(true)
    await settle()
    expect(button.getAttribute('aria-expanded')).toBe('false')

    await act(async () => button.click())
    expect(
      fireEvent.keyDown(screen.getAllByRole('menuitem')[0], {key: 'Tab', shiftKey: true}),
    ).toBe(true)
    await settle()
    expect(button.getAttribute('aria-expanded')).toBe('false')
  })

  it('moves onto and past disabled items with the arrow keys, which choose nothing', async () => {
    const chosen: string[] = []
    render(
      <VisionMenuButton
        button={<button type="button">Actions</button>}
        menu={
          <VisionMenu>
            <VisionMenuItem disabled onClick={() => chosen.push('json')} text="JSON" />
            <VisionMenuItem disabled disabledReason="No rows" text="CSV" />
            <VisionMenuItem onClick={() => chosen.push('types')} text="Types" />
          </VisionMenu>
        }
      />,
    )
    const button = screen.getByRole('button', {name: 'Actions'})
    await act(async () => button.click())
    const menu = screen.getByRole('menu')
    const item = (name: string) => screen.getByRole('menuitem', {name})

    fireEvent.keyDown(menu, {key: 'ArrowDown'})
    expect(document.activeElement).toBe(item('JSON'))
    expect(item('JSON').getAttribute('aria-disabled')).toBe('true')
    fireEvent.keyDown(item('JSON'), {key: 'ArrowDown'})
    expect(document.activeElement).toBe(item('CSV'))
    fireEvent.keyDown(item('CSV'), {key: 'ArrowDown'})
    expect(document.activeElement).toBe(item('Types'))

    act(() => item('JSON').click())
    expect(chosen).toEqual([])
    await settle()
    expect(button.getAttribute('aria-expanded')).toBe('true')

    act(() => item('Types').click())
    expect(chosen).toEqual(['types'])
    await settle()
    expect(button.getAttribute('aria-expanded')).toBe('false')
  })

  it('anchors the tooltip of each disabled item to that item, not to the menu button', async () => {
    render(
      <VisionMenuButton
        button={<button type="button">Actions</button>}
        menu={
          <VisionMenu>
            <VisionMenuItem disabled disabledReason="No params" text="TypeScript" />
            <VisionMenuItem disabled disabledReason="No params either" text="Zod" />
          </VisionMenu>
        }
      />,
    )
    await act(async () => screen.getByRole('button', {name: 'Actions'}).click())
    const anchors = ['TypeScript', 'Zod'].map((name) => {
      const item = screen.getByRole('menuitem', {name})
      const tooltip = document.getElementById(item.getAttribute('aria-describedby')!)!
      expect(tooltip.style.getPropertyValue('position-anchor')).toBe(
        item.style.getPropertyValue('anchor-name'),
      )
      return item.style.getPropertyValue('anchor-name')
    })
    const button = screen.getByRole('button', {name: 'Actions'})
    expect(new Set([...anchors, button.style.getPropertyValue('anchor-name')]).size).toBe(3)
  })

  it('opens on ArrowDown onto the first option of a menu of radio items, and moves between them', async () => {
    render(
      <VisionMenuButton
        button={<button type="button">View</button>}
        menu={
          <VisionMenu aria-label="Result view">
            <VisionMenuItem aria-checked role="menuitemradio" text="JSON" />
            <VisionMenuItem aria-checked={false} role="menuitemradio" text="Tree" />
          </VisionMenu>
        }
      />,
    )
    const button = screen.getByRole('button', {name: 'View'})
    await act(async () => {
      button.focus()
      fireEvent.keyDown(button, {key: 'ArrowDown'})
      await new Promise((resolve) => setTimeout(resolve, 0))
    })
    const option = (name: string) => screen.getByRole('menuitemradio', {name})
    expect(screen.getByRole('menu', {name: 'Result view'})).toBeTruthy()
    expect(document.activeElement).toBe(option('JSON'))
    expect(option('JSON').getAttribute('aria-checked')).toBe('true')

    fireEvent.keyDown(option('JSON'), {key: 'ArrowDown'})
    expect(document.activeElement).toBe(option('Tree'))
    fireEvent.keyDown(option('Tree'), {key: 'ArrowDown'})
    expect(document.activeElement).toBe(option('JSON'))
    fireEvent.keyDown(option('JSON'), {key: 'End'})
    expect(document.activeElement).toBe(option('Tree'))
  })

  it('closes on Escape from an item, returns focus to the button, and leaves a dialog behind it open', async () => {
    let dialogClosed = false
    render(
      <div
        onKeyDown={(event) => {
          if (event.key === 'Escape') dialogClosed = true
        }}
      >
        <VisionMenuButton
          button={<button type="button">Actions</button>}
          menu={
            <VisionMenu>
              <VisionMenuItem text="Copy" />
            </VisionMenu>
          }
        />
      </div>,
    )
    const button = screen.getByRole('button', {name: 'Actions'})
    await act(async () => {
      button.click()
      await new Promise((resolve) => setTimeout(resolve, 0))
    })
    const item = screen.getByRole('menuitem', {name: 'Copy'})
    // The test shim also closes a popover from document capture. The menu must close its own:
    // stopping Escape on the list means that listener never runs outside this test setup.
    const hidePopover = HTMLElement.prototype.hidePopover
    const closed: HTMLElement[] = []
    HTMLElement.prototype.hidePopover = function (this: HTMLElement) {
      closed.push(this)
      hidePopover.call(this)
    }
    try {
      fireEvent.keyDown(item, {key: 'Escape'})
    } finally {
      HTMLElement.prototype.hidePopover = hidePopover
    }
    expect(closed.some((popover) => popover.contains(item))).toBe(true)
    await settle()
    expect(button.getAttribute('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(button)
    expect(dialogClosed).toBe(false)
  })

  it('focuses the first or last item on ArrowDown or ArrowUp, every time it opens', async () => {
    render(
      <VisionMenuButton
        button={<button type="button">Actions</button>}
        menu={
          <VisionMenu>
            <VisionMenuItem text="Copy" />
            <VisionMenuItem text="Delete" />
          </VisionMenu>
        }
      />,
    )
    const button = screen.getByRole('button', {name: 'Actions'})
    const openWith = async (key: 'ArrowDown' | 'ArrowUp') => {
      await act(async () => {
        button.focus()
        fireEvent.keyDown(button, {key})
        await new Promise((resolve) => setTimeout(resolve, 0))
      })
      return document.activeElement
    }

    expect(await openWith('ArrowDown')).toBe(screen.getByRole('menuitem', {name: 'Copy'}))
    fireEvent.keyDown(screen.getByRole('menuitem', {name: 'Copy'}), {key: 'Escape'})
    expect(document.activeElement).toBe(button)
    expect(await openWith('ArrowUp')).toBe(screen.getByRole('menuitem', {name: 'Delete'}))
  })
})
