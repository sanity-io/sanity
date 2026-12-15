import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'
import {page} from 'vitest/browser'

import {Popover, Tooltip} from '..'
import {LayerProvider} from '../../layer'
import {KitProvider} from '../../theme'

const reference = (
  <button
    data-testid="reference"
    style={{width: 80, height: 30, position: 'absolute', left: 300, top: 200}}
    type="button"
  >
    Reference
  </button>
)

describe('Popover around a Tooltip', () => {
  it('is anchored to the element the tooltip wraps, not to the tooltip popup', async () => {
    await render(
      <KitProvider scheme="light">
        <LayerProvider>
          <Popover content={<span>content</span>} data-testid="popover" open portal>
            <Tooltip content="Tip" portal>
              {reference}
            </Tooltip>
          </Popover>
        </LayerProvider>
      </KitProvider>,
    )

    await expect.element(page.getByTestId('popover')).toBeVisible()
    const referenceRect = page.getByTestId('reference').element().getBoundingClientRect()

    await expect
      .poll(() => {
        const popover = page.getByTestId('popover').element().getBoundingClientRect()
        return {
          // Below the reference, centred on it, not at the origin of the page
          below: Math.round(popover.top - referenceRect.bottom),
          // WebKit rounds a centred offset to -0, which `toEqual` tells apart from 0
          centred:
            Math.round(
              popover.left + popover.width / 2 - (referenceRect.left + referenceRect.width / 2),
            ) || 0,
        }
      })
      .toEqual({below: 4, centred: 0})
  })

  it('still gives a ref of the tooltip to its own popup', async () => {
    const tooltipRef: {current: HTMLDivElement | null} = {current: null}
    await render(
      <KitProvider scheme="light">
        <LayerProvider>
          <Popover content={<span>content</span>} data-testid="popover" open portal>
            <Tooltip content="Tip" portal ref={tooltipRef}>
              {reference}
            </Tooltip>
          </Popover>
        </LayerProvider>
      </KitProvider>,
    )

    await expect.element(page.getByTestId('popover')).toBeVisible()
    await page.getByTestId('reference').hover()
    await expect.poll(() => tooltipRef.current?.textContent).toBe('Tip')
  })
})
