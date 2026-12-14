import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'
import {page} from 'vitest/browser'

import {Popover} from '..'
import {LayerProvider} from '../../layer'
import {KitProvider} from '../../theme'

function Harness(props: {left: number; fallback?: boolean}) {
  return (
    <KitProvider scheme="light">
      <LayerProvider>
        <Popover
          constrainSize
          content={<div style={{width: 240, height: 120}}>content</div>}
          data-testid="popover"
          fallbackPlacements={props.fallback === false ? undefined : ['bottom-end']}
          open
          placement="right-start"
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

  it('flips to the opposite side without them, as Base UI does', async () => {
    await render(<Harness fallback={false} left={1160} />)

    await expect.element(page.getByTestId('popover')).toBeVisible()
    await expect
      .poll(() => page.getByTestId('popover').element().getAttribute('data-placement'))
      .toBe('left-start')
  })
})
