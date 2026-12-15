import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'
import {userEvent} from 'vitest/browser'

import {Popover, Tooltip} from '..'
import {LayerProvider} from '../../layer'
import {Menu, MenuButton, MenuItem} from '../../menu'
import {KitProvider} from '../../theme'

function find(selector: string): HTMLElement | null {
  return document.querySelector<HTMLElement>(selector)
}

function byTestId(testId: string): HTMLElement | null {
  return find(`[data-testid="${testId}"]`)
}

/** Whether the element is in the DOM and painted: not under a hidden `Activity` */
function isShown(element: HTMLElement | null): boolean {
  return Boolean(element?.checkVisibility())
}

describe('a popover without a reference', () => {
  it('is visible where its own style puts it', async () => {
    await render(
      <KitProvider scheme="light">
        <LayerProvider>
          <Popover
            content={<span data-testid="content">Floating card</span>}
            data-testid="popup"
            open
            style={{bottom: 12, left: 12}}
            width={0}
          />
        </LayerProvider>
      </KitProvider>,
    )

    const popup = byTestId('popup')!.getBoundingClientRect()
    expect(popup.width).toBeGreaterThan(0)
    expect(popup.height).toBeGreaterThan(0)
    expect(popup.left).toBe(12)
    expect(popup.bottom).toBe(window.innerHeight - 12)
    expect(getComputedStyle(byTestId('popup')!).opacity).toBe('1')
    expect(isShown(byTestId('content'))).toBe(true)
  })
})

describe('closed overlays', () => {
  it('a tooltip renders hidden from the first render, a popover and a menu once their reference gets the pointer', async () => {
    await render(
      <KitProvider scheme="light">
        <LayerProvider>
          <Tooltip content={<span data-testid="tooltip-content">Tip</span>}>
            <button data-testid="tooltip-reference" type="button">
              Reference
            </button>
          </Tooltip>
          <Popover content={<span data-testid="popover-content">Content</span>} open={false}>
            <button data-testid="popover-reference" type="button">
              Popover reference
            </button>
          </Popover>
          <MenuButton
            button={
              <button data-testid="menu-reference" type="button">
                Menu
              </button>
            }
            id="actions"
            menu={
              <Menu>
                <MenuItem text="Edit" />
              </Menu>
            }
          />
        </LayerProvider>
      </KitProvider>,
    )

    expect(byTestId('tooltip-content')).not.toBeNull()
    expect(isShown(byTestId('tooltip-content'))).toBe(false)
    expect(byTestId('popover-content')).toBeNull()
    expect(find('[role="menuitem"]')).toBeNull()

    await userEvent.hover(byTestId('popover-reference')!)
    await expect.poll(() => byTestId('popover-content')).not.toBeNull()
    expect(isShown(byTestId('popover-content'))).toBe(false)

    await userEvent.hover(byTestId('menu-reference')!)
    await expect.poll(() => find('[role="menuitem"]')).not.toBeNull()
    expect(isShown(find('[role="menuitem"]'))).toBe(false)

    await userEvent.hover(byTestId('tooltip-reference')!)
    await expect.poll(() => isShown(byTestId('tooltip-content'))).toBe(true)

    await userEvent.click(byTestId('menu-reference')!)
    await expect.poll(() => isShown(find('[role="menuitem"]'))).toBe(true)
  })
})
