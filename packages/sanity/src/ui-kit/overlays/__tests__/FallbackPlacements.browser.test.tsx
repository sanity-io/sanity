import {useState} from 'react'
import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'
import {page} from 'vitest/browser'

import {Popover} from '..'
import {LayerProvider} from '../../layer'
import {KitProvider} from '../../theme'
import {type Placement} from '../placement'

function Harness(props: {left: number; fallback?: boolean; placement?: Placement}) {
  return (
    <KitProvider scheme="light">
      <LayerProvider>
        <Popover
          constrainSize
          content={<div style={{width: 240, height: 120}}>content</div>}
          data-testid="popover"
          fallbackPlacements={props.fallback === false ? undefined : ['bottom-end']}
          open
          placement={props.placement ?? 'right-start'}
          portal
        >
          <button
            data-testid="reference"
            style={{position: 'absolute', left: props.left, top: 200, width: 80, height: 30}}
            type="button"
          >
            Reference
          </button>
        </Popover>
      </LayerProvider>
    </KitProvider>
  )
}

describe('Popover fallbackPlacements', () => {
  it('opens where it asks to when there is room', async () => {
    await render(<Harness left={100} />)

    await expect.element(page.getByTestId('popover')).toBeVisible()
    await expect
      .poll(() => page.getByTestId('popover').element().getAttribute('data-placement'))
      .toBe('right-start')
  })

  it('takes the fallback placement it was given, and not the opposite side, when there is none', async () => {
    await render(<Harness left={1160} />)

    await expect.element(page.getByTestId('popover')).toBeVisible()
    await expect
      .poll(() => page.getByTestId('popover').element().getAttribute('data-placement'))
      .toBe('bottom-end')

    const reference = page.getByTestId('reference').element().getBoundingClientRect()
    await expect
      .poll(() => {
        const popover = page.getByTestId('popover').element().getBoundingClientRect()
        return {
          below: Math.round(popover.top - reference.bottom),
          endAligned: Math.round(popover.right - reference.right),
        }
      })
      .toEqual({below: 4, endAligned: 0})
  })

  it('falls back to the opposite side by default, as @sanity/ui does', async () => {
    await render(<Harness fallback={false} left={1160} />)

    await expect.element(page.getByTestId('popover')).toBeVisible()
    await expect
      .poll(() => page.getByTestId('popover').element().getAttribute('data-placement'))
      .toBe('left-start')
  })

  it('opens to the left of a reference at the edge when it was asked to open below it, as @sanity/ui does', async () => {
    // The popover does not fit `bottom-start` (it would reach past the edge), nor `top-start`:
    // `left-start` is the first of the default fallbacks that does. Base UI shifts it along the
    // reference and keeps it below
    await render(<Harness fallback={false} left={1160} placement="bottom-start" />)

    await expect.element(page.getByTestId('popover')).toBeVisible()
    await expect
      .poll(() => page.getByTestId('popover').element().getAttribute('data-placement'))
      .toBe('left-start')
  })
})

function BoundaryHarness() {
  const [boundary, setBoundary] = useState<HTMLElement | null>(null)
  return (
    <KitProvider scheme="light">
      <LayerProvider>
        <div
          data-testid="boundary"
          ref={setBoundary}
          style={{position: 'absolute', left: 100, top: 100, width: 400, height: 400}}
        >
          <Popover
            content={<div style={{width: 240, height: 350}}>content</div>}
            data-testid="popover"
            floatingBoundary={boundary}
            open
            placement="bottom-start"
            portal
          >
            <button
              data-testid="reference"
              style={{position: 'absolute', left: 10, top: 260, width: 60, height: 30}}
              type="button"
            >
              Reference
            </button>
          </Popover>
        </div>
      </LayerProvider>
    </KitProvider>
  )
}

describe('Popover in a boundary where no placement fits on both axes', () => {
  it('takes the placement that fits along its own side and shifts it into view, as @sanity/ui does', async () => {
    // Below the trigger and above it the popover is 98px or more short along its own side, and left
    // of it too: right of it, it only sticks out along the trigger, which shifting fixes
    await render(<BoundaryHarness />)
    await expect.element(page.getByTestId('popover')).toBeVisible()

    await expect
      .poll(() => page.getByTestId('popover').element().getAttribute('data-placement'))
      .toBe('right-start')
    await expect
      .poll(() => {
        const popover = page.getByTestId('popover').element().getBoundingClientRect()
        const boundary = page.getByTestId('boundary').element().getBoundingClientRect()
        return popover.top >= boundary.top && popover.bottom <= boundary.bottom
      })
      .toBe(true)
  })
})
