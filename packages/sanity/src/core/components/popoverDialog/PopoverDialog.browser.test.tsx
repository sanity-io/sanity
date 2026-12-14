import {useState} from 'react'
import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'
import {page} from 'vitest/browser'

import {testHelpers} from '../../../../test/browser/testHelpers'
import {PortalProvider} from '../../../ui-components/portal/PortalProvider'
import {PopoverDialog} from './PopoverDialog'

function Harness() {
  const [referenceElement, setReferenceElement] = useState<HTMLButtonElement | null>(null)
  const [portalElement, setPortalElement] = useState<HTMLDivElement | null>(null)

  return (
    <PortalProvider element={portalElement}>
      <div data-portal="" ref={setPortalElement} />
      <button ref={setReferenceElement} type="button">
        Open
      </button>
      {referenceElement && (
        <PopoverDialog
          header="Edit item"
          onClose={() => undefined}
          referenceElement={referenceElement}
          width={1}
        >
          <div>popover body</div>
        </PopoverDialog>
      )}
    </PortalProvider>
  )
}

describe('PopoverDialog', () => {
  it('scrolls the popover, and positions it so change connectors subtract its scrollTop', async () => {
    const {settleChromaticEndState} = testHelpers()
    await render(<Harness />)
    await expect.element(page.getByTestId('popover-dialog')).toBeVisible()

    const wrapper = page
      .getByTestId('popover-dialog')
      .element()
      .closest<HTMLElement>('[data-ui-popover-frame], [data-ui="Popover"]')!
    expect(wrapper).not.toBeNull()
    await expect.poll(() => wrapper.getBoundingClientRect().height).toBeGreaterThan(0)
    // The popover is positioned, so it is the `offsetParent` of its content
    expect(getComputedStyle(wrapper).position).not.toBe('static')
    expect(getComputedStyle(wrapper).overflowY).toBe('auto')
    // Content-box capture height was flipping by 2px between identical-code
    // builds; wait until the wrapper box stops moving.
    const boxSig = () => {
      const r = wrapper.getBoundingClientRect()
      return `${Math.round(r.width)}x${Math.round(r.height)}@${Math.round(r.x)},${Math.round(r.y)}`
    }
    let previous = ''
    let stable = 0
    await expect
      .poll(() => {
        const next = boxSig()
        if (next && next === previous) stable += 1
        else {
          previous = next
          stable = 0
        }
        return stable >= 3
      })
      .toBe(true)

    // The dialog's `TrapFocus autoFocus` never moves focus in this harness:
    // react-focus-lock only activates when the current `activeElement` passes
    // the `whiteList`, and that is `<body>` checked against the portal's
    // `<div data-portal>`, so the Close button and its focus tooltip stay closed.
    // Pin that end state rather than rely on it — the helper fails if any
    // tooltip shows within the tooltip open delay.
    await settleChromaticEndState()
    expect(document.activeElement).toBe(document.body)
  })
})
