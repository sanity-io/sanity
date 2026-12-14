import {act, cleanup, fireEvent, render, screen} from '@testing-library/react'
import {KitRoot} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy'
import {afterEach, describe, expect, it} from 'vitest'

import {VisionMenu, VisionMenuButton, VisionMenuItem} from './VisionMenu'

afterEach(cleanup)

/** The menu opens and closes in the tasks after a press and a key */
const settle = () => act(() => new Promise((resolve) => setTimeout(resolve, 0)))

async function press(element: HTMLElement) {
  await act(async () => {
    element.focus()
    fireEvent.click(element)
    await new Promise((resolve) => setTimeout(resolve, 0))
  })
}

describe('VisionMenuButton', () => {
  it('names the trigger in a tooltip, and holds it back while the menu is open', async () => {
    render(
      <KitRoot>
        <VisionMenuButton
          button={<button type="button">Actions</button>}
          menu={
            <VisionMenu>
              <VisionMenuItem text="Copy" />
            </VisionMenu>
          }
          tooltip="Query actions"
        />
      </KitRoot>,
    )
    const button = screen.getByRole('button', {name: 'Actions'})
    // The content stays mounted while the tooltip is closed, as it names its trigger
    expect(screen.queryByRole('tooltip', {hidden: true})?.textContent).toBe('Query actions')

    await press(button)
    expect(button.getAttribute('aria-expanded')).toBe('true')
    expect(screen.queryByRole('tooltip', {hidden: true})).toBeNull()
  })

  it('keeps its tooltip off after the menu closes and focus returns, until focus leaves or the pointer enters', async () => {
    render(
      <KitRoot>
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
      </KitRoot>,
    )
    const button = screen.getByRole('button', {name: 'Actions'})
    const tooltip = () => screen.queryByRole('tooltip', {hidden: true})

    await press(button)
    fireEvent.keyDown(screen.getByRole('menu', {hidden: true}), {key: 'Escape'})
    await settle()
    expect(button.getAttribute('aria-expanded')).toBe('false')
    expect(tooltip()).toBeNull()

    act(() => screen.getByRole('button', {name: 'Next'}).focus())
    expect(tooltip()?.textContent).toBe('Query actions')

    await press(button)
    fireEvent.keyDown(screen.getByRole('menu', {hidden: true}), {key: 'Escape'})
    await settle()
    expect(tooltip()).toBeNull()

    fireEvent.pointerEnter(button)
    expect(tooltip()?.textContent).toBe('Query actions')
  })

  it('keeps its items out of the tab order, and closes on Tab without stopping the key', async () => {
    render(
      <KitRoot>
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
      </KitRoot>,
    )
    const button = screen.getByRole('button', {name: 'Actions'})
    await press(button)
    const items = screen.getAllByRole('menuitem', {hidden: true})
    expect(items.map((item) => item.tabIndex)).toEqual([-1, -1, -1])

    // The browser moves focus on from the button the closed menu gives it back to
    expect(fireEvent.keyDown(items[0], {key: 'Tab'})).toBe(true)
    await settle()
    expect(button.getAttribute('aria-expanded')).toBe('false')
  })

  it('moves onto and past disabled items with the arrow keys, which choose nothing', async () => {
    const chosen: string[] = []
    render(
      <KitRoot>
        <VisionMenuButton
          button={<button type="button">Actions</button>}
          menu={
            <VisionMenu>
              <VisionMenuItem disabled onClick={() => chosen.push('json')} text="JSON" />
              <VisionMenuItem disabled disabledReason="No rows" text="CSV" />
              <VisionMenuItem onClick={() => chosen.push('types')} text="Types" />
            </VisionMenu>
          }
        />
      </KitRoot>,
    )
    const button = screen.getByRole('button', {name: 'Actions'})
    await press(button)
    const item = (name: string) => screen.getByRole('menuitem', {hidden: true, name})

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

  it('names each disabled item by its reason, in a tooltip of its own', async () => {
    render(
      <KitRoot>
        <VisionMenuButton
          button={<button type="button">Actions</button>}
          menu={
            <VisionMenu>
              <VisionMenuItem disabled disabledReason="No params" text="TypeScript" />
              <VisionMenuItem disabled disabledReason="No params either" text="Zod" />
            </VisionMenu>
          }
        />
      </KitRoot>,
    )
    await press(screen.getByRole('button', {name: 'Actions'}))
    const reasons = ['TypeScript', 'Zod'].map((name) => {
      const item = screen.getByRole('menuitem', {hidden: true, name})
      return document.getElementById(item.getAttribute('aria-describedby')!)?.textContent
    })
    expect(reasons).toEqual(['No params', 'No params either'])
  })

  it('opens on ArrowDown onto the first option of a menu of radio items, and moves between them', async () => {
    render(
      <KitRoot>
        <VisionMenuButton
          button={<button type="button">View</button>}
          menu={
            <VisionMenu aria-label="Result view">
              <VisionMenuItem aria-checked role="menuitemradio" text="JSON" />
              <VisionMenuItem aria-checked={false} role="menuitemradio" text="Tree" />
            </VisionMenu>
          }
        />
      </KitRoot>,
    )
    const button = screen.getByRole('button', {name: 'View'})
    await act(async () => {
      button.focus()
      fireEvent.keyDown(button, {key: 'ArrowDown'})
      await new Promise((resolve) => setTimeout(resolve, 0))
    })
    const option = (name: string) => screen.getByRole('menuitemradio', {hidden: true, name})
    expect(screen.getByRole('menu', {hidden: true, name: 'Result view'})).toBeTruthy()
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
      <KitRoot>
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
        </div>
      </KitRoot>,
    )
    const button = screen.getByRole('button', {name: 'Actions'})
    await press(button)
    const item = screen.getByRole('menuitem', {hidden: true, name: 'Copy'})

    fireEvent.keyDown(item, {key: 'Escape'})
    await settle()
    expect(button.getAttribute('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(button)
    expect(dialogClosed).toBe(false)
  })

  it('focuses the first or last item on ArrowDown or ArrowUp, every time it opens', async () => {
    render(
      <KitRoot>
        <VisionMenuButton
          button={<button type="button">Actions</button>}
          menu={
            <VisionMenu>
              <VisionMenuItem text="Copy" />
              <VisionMenuItem text="Delete" />
            </VisionMenu>
          }
        />
      </KitRoot>,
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

    expect(await openWith('ArrowDown')).toBe(
      screen.getByRole('menuitem', {hidden: true, name: 'Copy'}),
    )
    fireEvent.keyDown(screen.getByRole('menuitem', {hidden: true, name: 'Copy'}), {key: 'Escape'})
    await settle()
    expect(document.activeElement).toBe(button)
    expect(await openWith('ArrowUp')).toBe(
      screen.getByRole('menuitem', {hidden: true, name: 'Delete'}),
    )
  })
})
