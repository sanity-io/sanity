import {useState} from 'react'
import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {Dialog, Popover, Tooltip, TooltipDelayGroupProvider} from '..'

function zIndexOf(testId: string): number {
  const element = document.querySelector(`[data-testid="${testId}"]`)
  const positioner = element?.closest('[data-ui="PopoverPositioner"], [data-ui="Tooltip"]')
  return Number(getComputedStyle(positioner ?? element!).zIndex)
}

function centerOf(testId: string): {x: number; y: number} {
  const rect = document.querySelector(`[data-testid="${testId}"]`)!.getBoundingClientRect()
  return {x: rect.left + rect.width / 2, y: rect.top + rect.height / 2}
}

function topElementAt(point: {x: number; y: number}): Element | null {
  return document.elementFromPoint(point.x, point.y)
}

function DialogWithPopupsHarness(props: {onClose?: () => void}) {
  return (
    <div data-scheme="light" style={{minHeight: '100vh'}}>
      <Dialog header="Dialog" id="dialog" onClose={props.onClose} width={1}>
        <div style={{padding: 20, display: 'flex', gap: 20}}>
          <Popover
            content={
              <div data-testid="popover-content" style={{padding: 8}}>
                Popover content
              </div>
            }
            data-testid="popover"
            open
            padding={2}
            portal
          >
            <button data-testid="popover-reference" type="button">
              Popover reference
            </button>
          </Popover>
          <Tooltip content="Tooltip content" data-testid="tooltip" portal>
            <button data-testid="tooltip-reference" type="button">
              Tooltip reference
            </button>
          </Tooltip>
        </div>
      </Dialog>
    </div>
  )
}

describe('overlay stacking', () => {
  it('stacks a popover and a tooltip inside a dialog above the dialog', async () => {
    await render(<DialogWithPopupsHarness />)

    await expect.element(page.getByTestId('popover-content')).toBeVisible()
    await userEvent.hover(page.getByTestId('tooltip-reference'))
    await expect.element(page.getByTestId('tooltip')).toBeVisible()

    const dialogZ = Number(getComputedStyle(document.querySelector('[data-ui="Dialog"]')!).zIndex)
    expect(dialogZ).toBe(600)
    // Layer offsets add up: the dialog, then 400 for the popover and 200 for the tooltip
    expect(zIndexOf('popover')).toBe(1000)
    expect(zIndexOf('tooltip')).toBe(800)

    // What the pointer hits at the centre of each popup is the popup, not the dialog's backdrop
    const popoverHit = topElementAt(centerOf('popover-content'))
    expect(popoverHit?.closest('[data-testid="popover"]')).not.toBeNull()
    // A tooltip takes no pointer events, so only its z-index says where it stacks
    expect(zIndexOf('tooltip')).toBeGreaterThan(dialogZ)

    await page.screenshot({path: 'dialog-popover-tooltip-light.png'})
  })

  it('stacks a popover opened in a popover above the first one', async () => {
    function Nested() {
      return (
        <div data-scheme="light" style={{padding: 80}}>
          <Popover
            content={
              <div style={{padding: 8, width: 220}}>
                <Popover
                  content={<div data-testid="inner-content">Inner</div>}
                  data-testid="inner"
                  open
                  padding={2}
                  placement="right"
                  portal
                >
                  <button data-testid="inner-reference" type="button">
                    Inner reference
                  </button>
                </Popover>
              </div>
            }
            data-testid="outer"
            open
            portal
          >
            <button data-testid="outer-reference" type="button">
              Outer reference
            </button>
          </Popover>
        </div>
      )
    }
    await render(<Nested />)
    await expect.element(page.getByTestId('inner-content')).toBeVisible()

    expect(zIndexOf('outer')).toBe(400)
    expect(zIndexOf('inner')).toBe(800)

    const hit = topElementAt(centerOf('inner-content'))
    expect(hit?.closest('[data-testid="inner"]')).not.toBeNull()
    await page.screenshot({path: 'popover-in-popover-light.png'})
  })

  it('shows tooltips of a delay group without a delay once one has opened', async () => {
    await render(
      <div data-scheme="light" style={{padding: 40}}>
        <TooltipDelayGroupProvider delay={{open: 1000, close: 0}}>
          <Tooltip content="First" data-testid="first" portal>
            <button data-testid="first-reference" type="button">
              first
            </button>
          </Tooltip>
          <Tooltip content="Second" data-testid="second" portal>
            <button data-testid="second-reference" type="button">
              second
            </button>
          </Tooltip>
        </TooltipDelayGroupProvider>
      </div>,
    )

    await userEvent.hover(page.getByTestId('first-reference'))
    // The group's delay is 1s: the first tooltip is not there yet
    expect(document.querySelector('[data-testid="first"]')).toBeNull()
    await expect.element(page.getByTestId('first'), {timeout: 5000}).toBeVisible()

    await userEvent.hover(page.getByTestId('second-reference'))
    await expect.element(page.getByTestId('second'), {timeout: 500}).toBeVisible()
  })

  it('does not close a controlled popover on Escape or an outside press, and lets Escape reach the window', async () => {
    const seen: string[] = []
    function Controlled() {
      const [open] = useState(true)
      return (
        <div data-scheme="light" style={{padding: 40}}>
          <Popover content={<div data-testid="content">content</div>} open={open} portal>
            <button type="button">reference</button>
          </Popover>
          <button data-testid="outside" type="button">
            outside
          </button>
        </div>
      )
    }
    window.addEventListener('keydown', (event) => seen.push(event.key))
    await render(<Controlled />)
    await expect.element(page.getByTestId('content')).toBeVisible()

    await userEvent.keyboard('{Escape}')
    await userEvent.click(page.getByTestId('outside'))

    await expect.element(page.getByTestId('content')).toBeVisible()
    expect(seen).toContain('Escape')
  })
})
