import {type ReactNode, useState} from 'react'
import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'
import {page} from 'vitest/browser'

import {testHelpers} from '../../../../test/browser/testHelpers'
import {KitRoot, PortalProvider} from '../../../kit'
import {getOffsetsTo} from '../../changeIndicators/helpers/getOffsetsTo'
import {PopoverDialog} from './PopoverDialog'

// The portal element of a pane, which the popover renders into, as in the studio
function Harness(props: {children?: ReactNode}) {
  const [referenceElement, setReferenceElement] = useState<HTMLButtonElement | null>(null)
  const [portalElement, setPortalElement] = useState<HTMLDivElement | null>(null)

  return (
    <KitRoot>
      <PortalProvider element={portalElement}>
        <button ref={setReferenceElement} type="button">
          Open
        </button>
        {referenceElement && portalElement && (
          <PopoverDialog
            header="Edit item"
            onClose={() => undefined}
            referenceElement={referenceElement}
            width={1}
          >
            {props.children ?? <div>popover body</div>}
          </PopoverDialog>
        )}
        <div data-portal ref={setPortalElement} />
      </PortalProvider>
    </KitRoot>
  )
}

describe('PopoverDialog', () => {
  it('positions the popover wrapper so change connectors subtract its scrollTop', async () => {
    const {settleChromaticEndState} = testHelpers()
    await render(<Harness />)
    await expect.element(page.getByTestId('popover-dialog')).toBeVisible()

    const wrapper = document.querySelector<HTMLElement>('[data-ui="Popover__wrapper"]')!
    expect(wrapper).not.toBeNull()
    await expect.poll(() => wrapper.getBoundingClientRect().height).toBeGreaterThan(0)
    expect(getComputedStyle(wrapper).position).toBe('relative')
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
    // the `whiteList`, and that is `<body>` checked against the portal element
    // (`<div data-portal>`), so the Close button and its focus tooltip stay closed. Pin that end state rather than rely on it —
    // the helper fails if any tooltip shows within the tooltip open delay.
    await settleChromaticEndState()
    expect(document.activeElement).toBe(document.body)
  })

  it('scrolls its content in the wrapper, and connector offsets follow the scroll', async () => {
    await render(
      <Harness>
        <div style={{height: window.innerHeight * 2, position: 'relative'}}>
          <div
            data-testid="marker"
            style={{height: 20, position: 'absolute', top: window.innerHeight, width: 20}}
          />
        </div>
      </Harness>,
    )
    await expect.element(page.getByTestId('popover-dialog')).toBeVisible()

    const popup = document.querySelector<HTMLElement>('[data-ui="Popover"]')!
    const wrapper = popup.querySelector<HTMLElement>('[data-ui="Popover__wrapper"]')!
    const marker = page.getByTestId('marker').element() as HTMLElement

    expect(getComputedStyle(wrapper).overflowY).toBe('auto')
    expect(getComputedStyle(wrapper).scrollbarGutter).toContain('stable')
    await expect.poll(() => wrapper.scrollHeight > wrapper.clientHeight).toBe(true)
    expect(marker.offsetParent).not.toBeNull()

    const visualTop = () => marker.getBoundingClientRect().top - popup.getBoundingClientRect().top
    for (const scrollTop of [0, 150, 400]) {
      wrapper.scrollTop = scrollTop
      await expect.poll(() => wrapper.scrollTop).toBe(scrollTop)
      const {rect} = getOffsetsTo(marker, popup)
      expect(Math.abs(rect.top - visualTop())).toBeLessThanOrEqual(1)
      // The header sticks to the top of the scroller
      const header = page.getByText('Edit item').element().getBoundingClientRect()
      const scroller = wrapper.getBoundingClientRect()
      expect(header.top).toBeGreaterThanOrEqual(scroller.top)
      expect(header.top).toBeLessThan(scroller.top + 48)
    }
  })
})
