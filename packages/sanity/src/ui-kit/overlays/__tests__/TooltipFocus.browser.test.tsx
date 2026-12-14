import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {Dialog, Tooltip} from '..'
import {shownElement} from './shownElement'

const TOOLTIP = '[data-testid="tooltip"]'

function Reference() {
  return (
    <Tooltip content="Tip" data-testid="tooltip" portal>
      <button data-testid="reference" type="button">
        Reference
      </button>
    </Tooltip>
  )
}

describe('a tooltip opens on hover and keyboard focus only', () => {
  it('stays closed when a script focuses the reference', async () => {
    await render(
      <div data-scheme="light">
        <Reference />
      </div>,
    )
    page.getByTestId('reference').element().focus()
    expect(document.activeElement).toBe(page.getByTestId('reference').element())
    // Base UI opens a focus tooltip right away (the delay is 0): give it a frame to do so
    await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)))
    expect(shownElement(TOOLTIP)).toBeNull()
  })

  it('stays closed for the button a dialog focuses on open', async () => {
    await render(
      <div data-scheme="light">
        <Dialog header="Dialog" id="dialog" onClose={() => {}} width={1}>
          <div style={{padding: 20}}>
            <Tooltip content="Tip" data-testid="tooltip" portal>
              <button autoFocus data-testid="autofocused" type="button">
                First
              </button>
            </Tooltip>
          </div>
        </Dialog>
      </div>,
    )
    await expect.poll(() => document.activeElement?.getAttribute('data-testid')).not.toBeNull()
    await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)))
    expect(shownElement(TOOLTIP)).toBeNull()
  })

  it('opens when the user tabs to the reference', async () => {
    await render(
      <div data-scheme="light">
        <Reference />
      </div>,
    )
    await userEvent.tab()
    expect(document.activeElement).toBe(page.getByTestId('reference').element())
    await expect.element(page.getByTestId('tooltip')).toBeVisible()
  })

  it('opens when the user hovers the reference', async () => {
    await render(
      <div data-scheme="light">
        <Reference />
      </div>,
    )
    await userEvent.hover(page.getByTestId('reference'))
    await expect.element(page.getByTestId('tooltip')).toBeVisible()
  })
})
