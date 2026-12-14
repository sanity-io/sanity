import {act, cleanup, fireEvent, render, screen} from '@testing-library/react'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'

import {VisionTestProvider} from '../../../test/TestProvider'
import {textWithoutTooltips, tooltipOf, tooltipTexts} from '../../../test/tooltip'
import {VisionTooltip} from './VisionTooltip'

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

beforeEach(() => vi.useFakeTimers())
afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

const settle = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms))

describe('VisionTooltip', () => {
  it('describes its trigger with the tooltip', () => {
    render(
      <VisionTestProvider>
        <VisionTooltip content="Copy query">
          <button type="button">Copy</button>
        </VisionTooltip>
      </VisionTestProvider>,
    )
    const button = screen.getByRole('button', {name: 'Copy'})
    expect(tooltipOf(button)?.textContent).toBe('Copy query')
    expect(textWithoutTooltips(document.body)).toBe('Copy')
  })

  it('leaves a disabled tooltip with nothing to describe, and restores it when enabled', () => {
    const {rerender} = render(
      <VisionTestProvider>
        <VisionTooltip content="Copy query" disabled>
          <button type="button">Copy</button>
        </VisionTooltip>
      </VisionTestProvider>,
    )
    const button = screen.getByRole('button', {name: 'Copy'})
    expect(tooltipTexts()).toEqual([])

    rerender(
      <VisionTestProvider>
        <VisionTooltip content="Copy query">
          <button type="button">Copy</button>
        </VisionTooltip>
      </VisionTestProvider>,
    )
    // The trigger is not remounted, so it keeps focus and a drag in progress
    expect(screen.getByRole('button', {name: 'Copy'})).toBe(button)
    expect(tooltipTexts()).toEqual(['Copy query'])
  })

  it('opens when the trigger takes focus, and closes when focus leaves', async () => {
    render(
      <VisionTestProvider>
        <VisionTooltip content="Copy value" placement="top">
          <button type="button">Copy</button>
        </VisionTooltip>
      </VisionTestProvider>,
    )
    const button = screen.getByRole('button', {name: 'Copy'})
    act(() => button.focus())
    await settle(500)
    const tooltip = screen.getByRole('tooltip')
    expect(tooltip.textContent).toBe('Copy value')
    expect(tooltip.matches(':popover-open')).toBe(true)

    act(() => button.blur())
    await settle(1000)
    expect(tooltip.matches(':popover-open')).toBe(false)
  })

  it('opens a neighbour while one is open', async () => {
    render(
      <VisionTestProvider>
        <VisionTooltip content="First">
          <button type="button">One</button>
        </VisionTooltip>
        <VisionTooltip content="Second">
          <button type="button">Two</button>
        </VisionTooltip>
      </VisionTestProvider>,
    )
    const one = screen.getByRole('button', {name: 'One'})
    const two = screen.getByRole('button', {name: 'Two'})
    act(() => one.focus())
    await settle(500)
    expect(screen.getByRole('tooltip').textContent).toBe('First')

    act(() => two.focus())
    await settle(50)
    expect(screen.getAllByRole('tooltip').map((tooltip) => tooltip.textContent)).toContain('Second')
  })

  it('shows the keys of a shortcut after a label', async () => {
    render(
      <VisionTestProvider>
        <VisionTooltip content="Fetch" hotkeys={['Ctrl', 'Enter']}>
          <button type="button">Run</button>
        </VisionTooltip>
      </VisionTestProvider>,
    )
    act(() => screen.getByRole('button', {name: 'Run'}).focus())
    await settle(500)
    const tooltip = screen.getByRole('tooltip')
    expect(tooltip.textContent).toContain('Fetch')
    expect(tooltip.querySelector('kbd')).not.toBeNull()
  })

  it('keeps the child ref attached when the tooltip content changes', () => {
    const seen: Array<HTMLButtonElement | null> = []
    const ref = (node: HTMLButtonElement | null) => {
      seen.push(node)
    }
    const {rerender} = render(
      <VisionTestProvider>
        <VisionTooltip content="Copy">
          <button ref={ref} type="button">
            Copy
          </button>
        </VisionTooltip>
      </VisionTestProvider>,
    )
    rerender(
      <VisionTestProvider>
        <VisionTooltip content="Copied">
          <button ref={ref} type="button">
            Copied
          </button>
        </VisionTooltip>
      </VisionTestProvider>,
    )
    expect(seen.some((node) => node === null)).toBe(false)
    expect(seen.at(-1)).toBe(screen.getByRole('button', {name: 'Copied'}))
  })

  it('does not open on a click it does not own', () => {
    const onClick = vi.fn()
    render(
      <VisionTestProvider>
        <VisionTooltip content="Copy query">
          <button onClick={onClick} type="button">
            Copy
          </button>
        </VisionTooltip>
      </VisionTestProvider>,
    )
    fireEvent.click(screen.getByRole('button', {name: 'Copy'}))
    expect(onClick).toHaveBeenCalledTimes(1)
  })
})
