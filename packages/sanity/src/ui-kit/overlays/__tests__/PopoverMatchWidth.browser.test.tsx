import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'
import {page} from 'vitest/browser'

import {Popover} from '..'
import {LayerProvider} from '../../layer'
import {KitProvider} from '../../theme'

function Harness(props: {matchReferenceWidth: boolean}) {
  return (
    <KitProvider scheme="light">
      <LayerProvider>
        <Popover
          constrainSize
          content={
            // Text that cannot wrap, and truncates: what a preview title is
            <div style={{overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'}}>
              {'A title that is a good deal wider than the field the popover belongs to. '.repeat(
                4,
              )}
            </div>
          }
          data-testid="popover"
          matchReferenceWidth={props.matchReferenceWidth}
          open
          overflow="auto"
          placement="bottom-start"
          portal
        >
          <div
            data-testid="reference"
            style={{position: 'absolute', left: 100, top: 100, width: 300, height: 30}}
          >
            Reference
          </div>
        </Popover>
      </LayerProvider>
    </KitProvider>
  )
}

describe('Popover matchReferenceWidth', () => {
  it('is as wide as its reference when its content could be wider, which then truncates', async () => {
    await render(<Harness matchReferenceWidth />)
    await expect.element(page.getByTestId('popover')).toBeVisible()

    await expect
      .poll(() => Math.round(page.getByTestId('popover').element().getBoundingClientRect().width))
      .toBe(300)
  })

  it('is as wide as the narrowest its content can be without it', async () => {
    await render(<Harness matchReferenceWidth={false} />)
    await expect.element(page.getByTestId('popover')).toBeVisible()

    await expect
      .poll(() => page.getByTestId('popover').element().getBoundingClientRect().width)
      .toBeGreaterThan(300)
  })
})
