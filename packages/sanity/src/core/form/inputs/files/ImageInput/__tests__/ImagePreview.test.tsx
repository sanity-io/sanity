import {ThemeProvider} from '@sanity/ui'
import {buildTheme} from '@sanity/ui/theme'
import {act, render, screen, waitFor} from '@testing-library/react'
import {describe, expect, test, vi} from 'vitest'

import {ImagePreview} from '../ImagePreview'

vi.mock('@sanity/ui', async (importOriginal) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const actual: any = await importOriginal()
  return {
    ...actual,
    Card: ({children, ...props}: any) => (
      <div {...props} data-ui="Card">
        {children}
      </div>
    ),
  }
})

const theme = buildTheme()

function renderImagePreview(src?: string) {
  return render(
    <ThemeProvider theme={theme}>
      <div style={{'--image-width': 100, '--image-height': 100} as React.CSSProperties}>
        <ImagePreview src={src} alt="test image" />
      </div>
    </ThemeProvider>,
  )
}

describe('ImagePreview', () => {
  test('shows loading overlay initially when image is not yet loaded', async () => {
    renderImagePreview('https://example.com/image.jpg')

    expect(screen.getByTestId('loading-block')).toBeInTheDocument()
  })

  test('removes loading overlay when onLoad fires', async () => {
    renderImagePreview('https://example.com/image.jpg')

    const img = screen.getByTestId('hotspot-image-input')
    expect(img).toBeInTheDocument()

    await act(async () => {
      img.dispatchEvent(new Event('load'))
    })

    await waitFor(() => {
      expect(screen.queryByTestId('loading-block')).not.toBeInTheDocument()
    })
  })

  test('does not show loading overlay for already-complete images (cached)', async () => {
    renderImagePreview('https://example.com/cached.jpg')

    const img = screen.getByTestId('hotspot-image-input') as HTMLImageElement
    Object.defineProperty(img, 'complete', {value: true, configurable: true})
    Object.defineProperty(img, 'naturalWidth', {value: 100, configurable: true})

    await act(async () => {
      img.dispatchEvent(new Event('load'))
    })

    await waitFor(() => {
      expect(screen.queryByTestId('loading-block')).not.toBeInTheDocument()
    })
  })

  test('handles src changes correctly', async () => {
    const {rerender} = renderImagePreview('https://example.com/first.jpg')

    const firstImg = screen.getByTestId('hotspot-image-input')
    await act(async () => {
      firstImg.dispatchEvent(new Event('load'))
    })

    await waitFor(() => {
      expect(screen.queryByTestId('loading-block')).not.toBeInTheDocument()
    })

    rerender(
      <ThemeProvider theme={theme}>
        <div style={{'--image-width': 100, '--image-height': 100} as React.CSSProperties}>
          <ImagePreview src="https://example.com/second.jpg" alt="test image" />
        </div>
      </ThemeProvider>,
    )

    expect(screen.getByTestId('loading-block')).toBeInTheDocument()

    const secondImg = screen.getByTestId('hotspot-image-input')
    await act(async () => {
      secondImg.dispatchEvent(new Event('load'))
    })

    await waitFor(() => {
      expect(screen.queryByTestId('loading-block')).not.toBeInTheDocument()
    })
  })
})
