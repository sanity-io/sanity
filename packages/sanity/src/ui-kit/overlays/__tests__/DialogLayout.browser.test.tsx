import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'

import {Dialog} from '..'
import {Button} from '../../controls'
import {LayerProvider} from '../../layer'
import {Flex} from '../../layout'
import {KitProvider} from '../../theme'

function relative(element: Element, origin: DOMRect) {
  const box = element.getBoundingClientRect()
  return {x: box.x - origin.x, y: box.y - origin.y, width: box.width, height: box.height}
}

/** The layout of `@sanity/ui` v4's dialog: a 12px padded header row, an 8px padded title */
describe('the layout of a dialog', () => {
  it('has the header, close button and title of v4', async () => {
    await render(
      <KitProvider scheme="light">
        <LayerProvider>
          <Dialog
            footer={
              <Flex align="center" gap={3} justify="flex-end" padding={3}>
                <Button mode="bleed" padding={2} text="Cancel" />
                <Button padding={2} text="Confirm" tone="critical" />
              </Flex>
            }
            header="Dialog title"
            id="layout"
            onClose={() => {}}
            width={0}
          >
            <div style={{height: 60}}>Body</div>
          </Dialog>
        </LayerProvider>
      </KitProvider>,
    )
    const root = document.getElementById('layout')!
    const card = root.querySelector('[data-ui="DialogCard"]')!.firstElementChild!
    const origin = card.getBoundingClientRect()
    const header = relative(root.querySelector('[data-ui="DialogHeader"]')!, origin)
    const title = relative(root.querySelector('#layout_label')!, origin)
    const close = root.querySelector('button[aria-label="Close dialog"]')!
    const closeBox = relative(close, origin)
    const icon = relative(close.querySelector('svg')!, origin)
    const content = relative(root.querySelector('[data-ui="DialogContent"]')!, origin)
    const footer = relative(root.querySelector('[data-ui="DialogFooter"]')!, origin)

    // 12px of padding around a row that is as high as the close button (25px)
    expect(header.height).toBe(49)
    expect(closeBox).toEqual({x: 283, y: 12, width: 25, height: 25})
    expect(icon).toMatchObject({x: 285, width: 21, height: 21})
    // Baseline alignment of the glyph box differs by half a pixel between engines
    expect(Math.abs(icon.y - 14)).toBeLessThanOrEqual(0.5)
    // The title starts 8px in from the row, and its trimmed 9px are as high as the icon's centre
    expect(title.x).toBe(20)
    expect(title.height).toBe(9)
    expect(title.y + title.height / 2 - 5).toBeCloseTo(closeBox.y + closeBox.height / 2, 0)
    expect(getComputedStyle(root.querySelector('#layout_label')!).fontWeight).toBe('600')
    // The body follows the header, the footer the body
    expect(content.y).toBe(header.height)
    expect(footer.y).toBe(content.y + content.height)
    expect(footer.height).toBe(49)
    const buttons = [...root.querySelectorAll('[data-ui="DialogFooter"] button')]
    expect(buttons.map((button) => button.getBoundingClientRect().height)).toEqual([25, 25])
  })
})
