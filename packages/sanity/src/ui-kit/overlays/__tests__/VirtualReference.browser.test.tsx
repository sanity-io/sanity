import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'
import {page} from 'vitest/browser'

import {Popover} from '..'
import {BoundaryElementProvider, LayerProvider} from '../../layer'
import {KitProvider} from '../../theme'

/**
 * A text selection has no element: its popover is positioned against an object with a
 * `getBoundingClientRect()`, as `@sanity/ui` and Floating UI allow.
 */
function virtualElement(rect: DOMRect): HTMLElement {
  return {getBoundingClientRect: () => rect} as HTMLElement
}

describe('Popover with a virtual reference', () => {
  it('opens next to it, inside the boundary, and hides once the reference leaves the boundary', async () => {
    const boundary = document.createElement('div')
    boundary.style.cssText = 'position:fixed;left:0;top:0;width:600px;height:400px'
    document.body.append(boundary)

    await render(
      <KitProvider scheme="light">
        <LayerProvider>
          <BoundaryElementProvider element={boundary}>
            <Popover
              content={<span>content</span>}
              data-testid="popover"
              open
              portal
              referenceElement={virtualElement(new DOMRect(100, 100, 40, 20))}
            />
            <Popover
              content={<span>far away</span>}
              data-testid="hidden-popover"
              open
              portal
              referenceElement={virtualElement(new DOMRect(100, 900, 40, 20))}
            />
          </BoundaryElementProvider>
        </LayerProvider>
      </KitProvider>,
    )

    await expect.element(page.getByTestId('popover')).toBeVisible()
    await expect.element(page.getByTestId('hidden-popover')).not.toBeVisible()
    boundary.remove()
  })
})
