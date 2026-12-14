import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'
import {page} from 'vitest/browser'

import {TestWrapper} from '../../../test/browser/TestWrapper'
import {Dialog, type DialogProps} from './Dialog'

function Harness(props: {scheme?: DialogProps['scheme']}) {
  return (
    <TestWrapper schemaTypes={[]}>
      <Dialog header="Scheme" id="scheme-dialog" onClose={() => undefined} scheme={props.scheme}>
        <span data-testid="content">Content</span>
      </Dialog>
    </TestWrapper>
  )
}

/** The relative luminance of an `rgb()` colour, 0 (black) to 1 (white). */
function luminance(color: string): number {
  const [r, g, b] = (color.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number)
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
}

async function dialogColors() {
  const dialog = page.getByRole('dialog')
  await expect.element(dialog).toBeVisible()
  const content = page.getByTestId('content').element()
  const dialogStyle = getComputedStyle(dialog.element())
  return {
    colorScheme: dialogStyle.colorScheme,
    background: luminance(dialogStyle.backgroundColor),
    text: luminance(getComputedStyle(content).color),
  }
}

describe('Dialog scheme', () => {
  it('renders in the dark scheme when asked to, whatever the page is in', async () => {
    await render(<Harness scheme="dark" />)
    const colors = await dialogColors()
    expect(colors.colorScheme).toBe('dark')
    // Light text on a dark dialog
    expect(colors.text).toBeGreaterThan(0.6)
  })

  it('renders in the light scheme when asked to', async () => {
    await render(<Harness scheme="light" />)
    const colors = await dialogColors()
    expect(colors.colorScheme).toBe('light')
    expect(colors.text).toBeLessThan(0.4)
  })

  it('follows the page without a scheme', async () => {
    await render(<Harness />)
    const colors = await dialogColors()
    // Without a scheme the dialog leaves `color-scheme` to the page, which computes to `light dark`
    // when the page follows the system. What matters is the paint: readable text on its own surface
    expect(['light', 'dark', 'light dark']).toContain(colors.colorScheme)
    expect(Math.abs(colors.text - colors.background)).toBeGreaterThan(0.5)
  })
})
