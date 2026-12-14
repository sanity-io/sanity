import '@astryxdesign/core/astryx.css'

import {Theme} from '@astryxdesign/core/theme'
import {sanityTheme} from '@repo/eval-sanity-theme/astryx/sanity.theme.ts'
import {type ReactNode} from 'react'
import {describe, expect, test} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {Menu} from '../menu/Menu'
import {MenuButton} from '../menuButton/MenuButton'
import {MenuItem} from '../menuItem/MenuItem'
import {Tooltip} from '../tooltip/Tooltip'
import {Popover} from './Popover'

const PANE_HEIGHT = 400
const ANCHOR_TOP = 600
/** Scrolls the anchor up the pane, and keeps it in view: it sits 150px below the pane's top edge */
const PANE_SCROLL = 450

/** A document pane: a scroll container below some page chrome, the anchor partway down its content */
function ScrolledPane(props: {children: ReactNode}) {
  return (
    <Theme mode="light" theme={sanityTheme}>
      <div style={{height: 80}} />
      <div data-testid="pane" style={{height: PANE_HEIGHT, overflow: 'auto', width: 480}}>
        <div style={{height: 1600, position: 'relative'}}>
          <div style={{left: 40, position: 'absolute', top: ANCHOR_TOP}}>{props.children}</div>
        </div>
      </div>
    </Theme>
  )
}

function scrollPane(top: number): HTMLElement {
  const pane = document.querySelector<HTMLElement>('[data-testid="pane"]')!
  pane.scrollTop = top
  return pane
}

function rectOf(element: Element | null | undefined): DOMRect {
  if (!element) throw new Error('No element to measure')
  return element.getBoundingClientRect()
}

/** Whether a pointer at the centre of the element hits it, as a click would */
function isHitTarget(element: Element | null | undefined): boolean {
  if (!element) return false
  const rect = element.getBoundingClientRect()
  const hit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2)
  return Boolean(hit && (hit === element || element.contains(hit)))
}

/** The gap between the anchor and the overlay on the side it opened, which is near 0 when attached */
function distanceFromAnchor(anchor: DOMRect, overlay: DOMRect): number {
  return overlay.top >= anchor.top
    ? Math.abs(overlay.top - anchor.bottom)
    : Math.abs(anchor.top - overlay.bottom)
}

describe('anchored overlays in a scrolled pane', () => {
  test('a popover opened in a scrolled pane sits at its anchor and takes a click', async () => {
    function Harness() {
      return (
        <ScrolledPane>
          <Popover
            content={
              <button data-testid="popover-target" style={{height: 40, width: 160}} type="button">
                Target
              </button>
            }
            open
            placement="bottom-start"
          >
            <div data-testid="anchor" style={{height: 32, width: 200}}>
              Anchor
            </div>
          </Popover>
        </ScrolledPane>
      )
    }
    await render(<Harness />)
    scrollPane(PANE_SCROLL)
    const target = () => document.querySelector('[data-testid="popover-target"]')
    const anchor = () => document.querySelector('[data-testid="anchor"]')

    await expect.poll(() => distanceFromAnchor(rectOf(anchor()), rectOf(target()))).toBeLessThan(16)
    expect(isHitTarget(target())).toBe(true)
    expect(rectOf(target()).left).toBeCloseTo(rectOf(anchor()).left, -1)
  })

  test('an open popover follows its anchor while the pane scrolls and the anchor stays in view', async () => {
    function Harness() {
      return (
        <ScrolledPane>
          <Popover
            content={
              <button data-testid="popover-target" style={{height: 40, width: 160}} type="button">
                Target
              </button>
            }
            open
            placement="bottom-start"
          >
            <div data-testid="anchor" style={{height: 32, width: 200}}>
              Anchor
            </div>
          </Popover>
        </ScrolledPane>
      )
    }
    await render(<Harness />)
    const target = () => document.querySelector('[data-testid="popover-target"]')
    const anchor = () => document.querySelector('[data-testid="anchor"]')

    // The anchor starts below the pane's fold, then each scroll leaves it in view
    for (const top of [350, 420, PANE_SCROLL]) {
      scrollPane(top)
      await expect
        .poll(() => distanceFromAnchor(rectOf(anchor()), rectOf(target())))
        .toBeLessThan(16)
      await expect.poll(() => isHitTarget(target())).toBe(true)
    }
  })

  test('a menu opened from a button in a scrolled pane sits below the button and its rows take a click', async () => {
    function Harness() {
      return (
        <ScrolledPane>
          <MenuButton
            button={<button type="button">Item actions</button>}
            id="item-actions"
            menu={
              <Menu>
                <MenuItem text="Duplicate" />
                <MenuItem text="Remove" />
              </Menu>
            }
          />
        </ScrolledPane>
      )
    }
    await render(<Harness />)
    scrollPane(PANE_SCROLL)
    const button = page.getByRole('button', {name: 'Item actions'})
    await userEvent.click(button)

    const remove = () => page.getByRole('menuitem', {name: 'Remove'}).query()
    await expect.poll(() => isHitTarget(remove())).toBe(true)
    const buttonRect = rectOf(button.element())
    const menu = remove()!.closest('[data-ui="Popover"]')
    expect(distanceFromAnchor(buttonRect, rectOf(menu))).toBeLessThan(16)

    await userEvent.click(page.getByRole('menuitem', {name: 'Remove'}))
    await expect.element(page.getByRole('menuitem', {name: 'Remove'})).not.toBeInTheDocument()
  })

  test('a tooltip opened in a scrolled pane sits at its trigger', async () => {
    function Harness() {
      return (
        <ScrolledPane>
          <Tooltip content="Drag to re-order" delay={0} placement="top">
            <button data-testid="tooltip-trigger" type="button">
              Handle
            </button>
          </Tooltip>
        </ScrolledPane>
      )
    }
    await render(<Harness />)
    scrollPane(PANE_SCROLL)
    const trigger = page.getByTestId('tooltip-trigger')
    await userEvent.hover(trigger)

    const tooltip = () =>
      Array.from(document.querySelectorAll('[role="tooltip"]')).find((element) =>
        element.matches(':popover-open'),
      )
    await expect.poll(() => Boolean(tooltip())).toBe(true)
    await expect
      .poll(() => distanceFromAnchor(rectOf(trigger.element()), rectOf(tooltip())))
      .toBeLessThan(16)
    const tooltipRect = rectOf(tooltip())
    expect(tooltipRect.bottom).toBeLessThanOrEqual(rectOf(trigger.element()).top + 1)
    expect(tooltipRect.top).toBeGreaterThanOrEqual(0)
  })
})
