import {useState} from 'react'
import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {Tooltip} from '..'
import {LayerProvider} from '../../layer'
import {KitProvider} from '../../theme'
import {type Placement} from '../placement'

function Harness(props: {
  fallback?: Placement[]
  left: number
  placement?: Placement
  top?: number
}) {
  return (
    <KitProvider scheme="light">
      <LayerProvider>
        <Tooltip
          content={<div style={{width: 200, height: 40}}>Tip</div>}
          data-testid="tooltip"
          fallbackPlacements={props.fallback}
          placement={props.placement ?? 'right-start'}
          portal
        >
          <button
            data-testid="reference"
            style={{
              position: 'absolute',
              left: props.left,
              top: props.top ?? 200,
              width: 80,
              height: 30,
            }}
            type="button"
          >
            Reference
          </button>
        </Tooltip>
      </LayerProvider>
    </KitProvider>
  )
}

async function open() {
  await userEvent.tab()
  expect(document.activeElement).toBe(page.getByTestId('reference').element())
  await expect.element(page.getByTestId('tooltip')).toBeVisible()
}

const placementOf = () => page.getByTestId('tooltip').element().getAttribute('data-placement')

describe('Tooltip fallbackPlacements', () => {
  it('opens where it asks to when there is room', async () => {
    await render(<Harness fallback={['bottom-end']} left={100} />)
    await open()

    await expect.poll(placementOf).toBe('right-start')
  })

  it('takes the fallback placement it was given, and not the opposite side, when there is none', async () => {
    await render(<Harness fallback={['bottom-end']} left={1160} />)
    await open()

    await expect.poll(placementOf).toBe('bottom-end')
    const reference = page.getByTestId('reference').element().getBoundingClientRect()
    await expect
      .poll(() => {
        const tooltip = page.getByTestId('tooltip').element().getBoundingClientRect()
        return {
          below: Math.round(tooltip.top - reference.bottom),
          endAligned: Math.round(tooltip.right - reference.right),
        }
      })
      .toEqual({below: 4, endAligned: 0})
  })

  it('tries the other ends of its side before the opposite side by default, as @sanity/ui does', async () => {
    // Centred below a reference at the edge it does not fit: `bottom-end` is the first of the
    // default fallbacks of `bottom` that does
    await render(<Harness left={1150} placement="bottom" />)
    await open()

    await expect.poll(placementOf).toBe('bottom-end')
  })

  it('falls back to the opposite side when no end of its side fits', async () => {
    await render(<Harness left={100} placement="bottom" top={1000} />)
    await open()

    await expect.poll(placementOf).toBe('top')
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
          <Tooltip
            boundaryElement={boundary}
            content={<div style={{width: 240, height: 350}}>Tip</div>}
            data-testid="tooltip"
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
          </Tooltip>
        </div>
      </LayerProvider>
    </KitProvider>
  )
}

describe('Tooltip in a boundary where no placement fits on both axes', () => {
  it('takes the placement that fits along its own side and shifts it into view, as @sanity/ui does', async () => {
    await render(<BoundaryHarness />)
    await open()

    await expect.poll(placementOf).toBe('right-start')
    await expect
      .poll(() => {
        const tooltip = page.getByTestId('tooltip').element().getBoundingClientRect()
        const boundary = page.getByTestId('boundary').element().getBoundingClientRect()
        return tooltip.top >= boundary.top && tooltip.bottom <= boundary.bottom
      })
      .toBe(true)
  })
})

describe('Tooltip while its placement is measured', () => {
  it('is not shown squeezed on a side that has no room', async () => {
    // Left of a reference at the edge of the window there is no room: the tooltip would be as wide as
    // the room it has there until the side it falls back to is measured
    await render(<Harness left={12} placement="left" />)
    await userEvent.tab()
    await expect.element(page.getByTestId('tooltip')).toBeVisible()

    const tooltip = page.getByTestId('tooltip').element().getBoundingClientRect()
    expect(tooltip.width).toBeGreaterThanOrEqual(200)
    expect(tooltip.height).toBeLessThan(100)
    expect(placementOf()).not.toMatch(/^left/)
  })
})
