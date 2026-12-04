import {act, cleanup, fireEvent, render, screen} from '@testing-library/react'
import {Activity} from 'react'
import {afterEach, describe, expect, it} from 'vitest'

import {VisionMenu, VisionMenuButton, VisionMenuItem} from './VisionMenu'

afterEach(cleanup)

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
    expect(button.getAttribute('aria-controls')).toBe(menu.id)
    expect(menu.textContent).toContain('JSON')

    fireEvent.keyDown(menu, {key: 'Escape'})
    expect(button.getAttribute('aria-expanded')).toBe('false')
    expect(button.hasAttribute('aria-controls')).toBe(false)
  })

  it('closes on Tab and Shift+Tab, moving past hidden controls to the next and previous visible one', async () => {
    render(
      <>
        <button type="button">Previous</button>
        <div inert>
          <button type="button">Inert before</button>
        </div>
        <Activity mode="hidden">
          <button type="button">Stashed before</button>
        </Activity>
        <VisionMenuButton
          button={<button type="button">Actions</button>}
          menu={
            <VisionMenu>
              <VisionMenuItem text="Copy" />
              <VisionMenuItem disabled disabledReason="Nothing to export" text="Export" />
              <VisionMenuItem text="Delete" />
            </VisionMenu>
          }
        />
        <div inert>
          <button type="button">Inert after</button>
        </div>
        <div hidden>
          <button type="button">Hidden after</button>
        </div>
        <div style={{display: 'none'}}>
          <button type="button">Unshown after</button>
        </div>
        <Activity mode="hidden">
          <button type="button">Stashed after</button>
        </Activity>
        <button type="button">Next</button>
      </>,
    )
    const button = screen.getByRole('button', {name: 'Actions'})
    await act(async () => button.click())
    const items = screen.getAllByRole('menuitem')
    expect(items.map((item) => item.tabIndex)).toEqual([-1, -1, -1])

    fireEvent.keyDown(items[0], {key: 'Tab'})
    expect(button.getAttribute('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(screen.getByRole('button', {name: 'Next'}))

    await act(async () => button.click())
    fireEvent.keyDown(screen.getAllByRole('menuitem')[0], {key: 'Tab', shiftKey: true})
    expect(button.getAttribute('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(screen.getByRole('button', {name: 'Previous'}))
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
    expect(closed.filter((popover) => popover.contains(item))).toHaveLength(2)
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

describe('VisionMenu', () => {
  it('keeps its role, tab index and arrow keys when a caller passes those props', () => {
    render(
      <VisionMenu onKeyDown={() => undefined} role="listbox" tabIndex={0}>
        <VisionMenuItem text="Copy" />
        <VisionMenuItem text="Delete" />
      </VisionMenu>,
    )
    const menu = screen.getByRole('menu')
    expect(menu.tabIndex).toBe(-1)

    fireEvent.keyDown(menu, {key: 'ArrowDown'})
    expect(document.activeElement).toBe(screen.getByRole('menuitem', {name: 'Copy'}))
  })
})
