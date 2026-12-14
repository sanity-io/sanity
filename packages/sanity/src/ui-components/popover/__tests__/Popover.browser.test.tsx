import {useState} from 'react'
import {describe, expect, it, vi} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {Popover} from '../Popover'

function Harness(props: {open: boolean; matchReferenceWidth?: boolean}) {
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null)

  return (
    <div style={{padding: 120}}>
      <button ref={setAnchor} type="button" style={{width: 200}}>
        Anchor
      </button>
      <Popover
        content={<span data-testid="popover-content">Hello</span>}
        matchReferenceWidth={props.matchReferenceWidth}
        open={props.open}
        placement="bottom"
        referenceElement={anchor}
      />
    </div>
  )
}

describe('Popover', () => {
  it('shows its content in the top layer below the reference element while open', async () => {
    const screen = await render(<Harness open />)
    await expect.element(page.getByTestId('popover-content')).toBeVisible()

    const popover = document.querySelector<HTMLElement>('[data-ui="Popover"]')!
    expect(popover.matches(':popover-open')).toBe(true)
    // The frame is the one element that has the surface, the overflow and the padding
    expect(popover).toHaveAttribute('data-ui-popover-frame')
    const anchorRect = document.querySelector('button')!.getBoundingClientRect()
    const popoverRect = popover.getBoundingClientRect()
    expect(popoverRect.top).toBeGreaterThanOrEqual(anchorRect.bottom)
    expect(popoverRect.top - anchorRect.bottom).toBeLessThan(24)

    await screen.rerender(<Harness open={false} />)
    expect(document.querySelector('[data-ui="Popover"]')).toBeNull()
  })

  it('is as wide as its reference element with matchReferenceWidth', async () => {
    await render(<Harness matchReferenceWidth open />)
    await expect.element(page.getByTestId('popover-content')).toBeVisible()
    const popover = document.querySelector<HTMLElement>('[data-ui="Popover"]')!
    await expect
      .poll(() => Math.round(popover.getBoundingClientRect().width))
      .toBe(Math.round(document.querySelector('button')!.getBoundingClientRect().width))
  })

  it('opens beside a clipped pane edge, and its content beyond the clip takes clicks', async () => {
    const onPick = vi.fn()
    function ClippedPane() {
      const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null)
      return (
        <div style={{padding: 40}}>
          <div
            data-testid="pane"
            style={{
              contain: 'paint',
              height: 120,
              overflow: 'hidden',
              position: 'relative',
              width: 200,
            }}
          >
            <button ref={setAnchor} type="button">
              Anchor
            </button>
            <Popover
              content={
                <div style={{display: 'flex', justifyContent: 'flex-end', width: 320}}>
                  <button onClick={onPick} type="button">
                    Beyond the clip
                  </button>
                </div>
              }
              open
              placement="right-start"
              referenceElement={anchor}
            />
          </div>
        </div>
      )
    }
    await render(<ClippedPane />)

    const popover = document.querySelector<HTMLElement>('[data-ui="Popover"]')!
    await expect.element(page.getByRole('button', {name: 'Beyond the clip'})).toBeVisible()
    expect(popover.matches(':popover-open')).toBe(true)
    // It renders in the top layer: the clipped pane neither contains nor clips it
    const paneRect = document.querySelector('[data-testid="pane"]')!.getBoundingClientRect()
    const buttonRect = page
      .getByRole('button', {name: 'Beyond the clip'})
      .element()
      .getBoundingClientRect()
    expect(buttonRect.right).toBeGreaterThan(paneRect.right)
    const beyondClip = document.elementFromPoint(buttonRect.left + 4, buttonRect.top + 4)
    expect(beyondClip).toBe(page.getByRole('button', {name: 'Beyond the clip'}).element())
    expect(buttonRect.left).toBeGreaterThan(paneRect.right)

    await userEvent.click(page.getByRole('button', {name: 'Beyond the clip'}))
    expect(onPick).toHaveBeenCalledTimes(1)
  })
})
