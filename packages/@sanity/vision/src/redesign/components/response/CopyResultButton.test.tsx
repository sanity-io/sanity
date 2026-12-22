import {LayerProvider, ThemeProvider} from '@sanity/ui'
import {buildTheme} from '@sanity/ui/theme'
import {act, cleanup, fireEvent, render, screen} from '@testing-library/react'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'

import {COPIED_FEEDBACK_MS, CopyResultButton} from './CopyResultButton'

vi.stubGlobal(
  'matchMedia',
  vi.fn((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
)

const theme = buildTheme()

function renderButton(onCopy: () => Promise<boolean>) {
  render(
    <ThemeProvider theme={theme}>
      <LayerProvider>
        <CopyResultButton label="Copy result" onCopy={onCopy} />
      </LayerProvider>
    </ThemeProvider>,
  )
}

const button = () => screen.getByTestId('vision-copy-result')
const copied = () => button().getAttribute('data-copied') === 'true'
const shownIcon = () =>
  button().querySelector('[data-sanity-icon]')?.getAttribute('data-sanity-icon')

async function click() {
  await act(async () => {
    fireEvent.click(screen.getByTestId('vision-copy-result'))
  })
}

describe('CopyResultButton', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => {
    cleanup()
    vi.useRealTimers()
  })

  it('shows a checkmark for a moment after the result was copied', async () => {
    const onCopy = vi.fn(() => Promise.resolve(true))
    renderButton(onCopy)
    expect(copied()).toBe(false)

    await click()
    expect(onCopy).toHaveBeenCalledTimes(1)
    expect(copied()).toBe(true)
    expect(shownIcon()).toBe('checkmark')

    act(() => {
      vi.advanceTimersByTime(COPIED_FEEDBACK_MS - 1)
    })
    expect(copied()).toBe(true)
    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(copied()).toBe(false)
    expect(shownIcon()).toBe('copy')
  })

  it('keeps the checkmark longer when copied again while it shows', async () => {
    renderButton(() => Promise.resolve(true))
    await click()
    act(() => {
      vi.advanceTimersByTime(COPIED_FEEDBACK_MS - 500)
    })
    await click()
    act(() => {
      vi.advanceTimersByTime(COPIED_FEEDBACK_MS - 1)
    })
    expect(copied()).toBe(true)
    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(copied()).toBe(false)
  })

  it('shows no checkmark when the copy failed', async () => {
    renderButton(() => Promise.resolve(false))
    await click()
    expect(copied()).toBe(false)
  })

  it('shows its label next to the copy icon', () => {
    renderButton(() => Promise.resolve(true))
    expect(button().textContent).toBe('Copy result')
    expect(shownIcon()).toBe('copy')
  })

  it('copies nothing while disabled', async () => {
    const onCopy = vi.fn(() => Promise.resolve(true))
    render(
      <ThemeProvider theme={theme}>
        <LayerProvider>
          <CopyResultButton disabled label="Copy result" onCopy={onCopy} />
        </LayerProvider>
      </ThemeProvider>,
    )
    await click()
    expect(onCopy).not.toHaveBeenCalled()
  })

  it.each([false, true])('passes tabIndex to the button when iconOnly is %s', (iconOnly) => {
    render(
      <ThemeProvider theme={theme}>
        <LayerProvider>
          <CopyResultButton
            iconOnly={iconOnly}
            label="Copy result"
            onCopy={() => Promise.resolve(true)}
            tabIndex={-1}
          />
        </LayerProvider>
      </ThemeProvider>,
    )
    expect(button().getAttribute('tabindex')).toBe('-1')
  })
})
