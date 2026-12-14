import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, server} from 'vitest/browser'

import {globalStyle} from '../GlobalStyle.css'

async function pixelsOf(testId: string): Promise<ImageData> {
  const screenshot = await page.getByTestId(testId).screenshot({save: false})
  const bytes = Uint8Array.from(atob(screenshot), (char) => char.charCodeAt(0))
  const bitmap = await createImageBitmap(new Blob([bytes], {type: 'image/png'}))
  const canvas = new OffscreenCanvas(bitmap.width, bitmap.height)
  const context = canvas.getContext('2d')!
  context.drawImage(bitmap, 0, 0)
  return context.getImageData(0, 0, bitmap.width, bitmap.height)
}

describe('the resize handle of a textarea', () => {
  // `::-webkit-resizer` is Chromium's: the handle is the browser's own elsewhere (WebKit ignores the styling of a textarea's)
  it.skipIf(server.browser !== 'chromium')(
    'draws two diagonal strokes, not a filled square',
    async () => {
      document.documentElement.className = globalStyle
      await render(
        <textarea
          data-testid="area"
          readOnly
          style={{
            background: 'rgb(255, 255, 255)',
            border: 0,
            boxSizing: 'border-box',
            height: 80,
            resize: 'vertical',
            width: 120,
          }}
        />,
      )

      const image = await pixelsOf('area')
      const scale = image.width / 120
      // The 12px square in the corner the handle is drawn in
      const size = Math.round(12 * scale)
      let drawn = 0
      for (let y = image.height - size; y < image.height; y += 1) {
        for (let x = image.width - size; x < image.width; x += 1) {
          const at = (y * image.width + x) * 4
          const [red, green, blue] = [image.data[at], image.data[at + 1], image.data[at + 2]]
          if (red < 200 || green < 200 || blue < 200) drawn += 1
        }
      }

      const covered = drawn / (size * size)
      // A solid square covers all of it; two strokes a small part
      expect(covered).toBeGreaterThan(0.02)
      expect(covered).toBeLessThan(0.4)
    },
  )
})
