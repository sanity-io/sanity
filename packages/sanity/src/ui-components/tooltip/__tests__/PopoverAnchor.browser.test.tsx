import {describe, expect, it, vi} from 'vitest'
import {render} from 'vitest-browser-react'
import {page} from 'vitest/browser'

import {LayerProvider, KitProvider} from '../../../ui-kit'
import {Popover} from '../../popover/Popover'
import {Tooltip} from '../Tooltip'

const reference = (
  <button
    data-testid="reference"
    style={{width: 80, height: 30, position: 'absolute', left: 300, top: 200}}
    type="button"
  >
    Reference
  </button>
)

async function expectBelowReference() {
  await expect.element(page.getByTestId('popover')).toBeVisible()
  const referenceRect = page.getByTestId('reference').element().getBoundingClientRect()
  await expect
    .poll(() => {
      const popover = page.getByTestId('popover').element().getBoundingClientRect()
      return {
        below: Math.round(popover.top - referenceRect.bottom),
        // WebKit rounds a centred offset to -0, which `toEqual` tells apart from 0
        centred:
          Math.round(
            popover.left + popover.width / 2 - (referenceRect.left + referenceRect.width / 2),
          ) || 0,
      }
    })
    .toEqual({below: 4, centred: 0})
}

describe('Popover around the studio tooltips', () => {
  it('anchors to the child of a Tooltip', async () => {
    await render(
      <KitProvider scheme="light">
        <LayerProvider>
          <Popover content={<span>content</span>} data-testid="popover" open portal>
            <Tooltip content="Tip">{reference}</Tooltip>
          </Popover>
        </LayerProvider>
      </KitProvider>,
    )

    await expectBelowReference()
  })

  it('anchors to the child of a LazyTooltip once it has loaded', async () => {
    vi.resetModules()
    const {LazyTooltip, preloadLazyTooltip} = await import('../LazyTooltip')
    await preloadLazyTooltip()
    await render(
      <KitProvider scheme="light">
        <LayerProvider>
          <Popover content={<span>content</span>} data-testid="popover" open portal>
            <LazyTooltip content="Tip">{reference}</LazyTooltip>
          </Popover>
        </LayerProvider>
      </KitProvider>,
    )

    await expectBelowReference()
  })
})
