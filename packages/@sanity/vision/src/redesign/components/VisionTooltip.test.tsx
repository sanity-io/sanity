import {cleanup, render, screen} from '@testing-library/react'
import {KitRoot} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy'
import {afterEach, describe, expect, it} from 'vitest'

import {VisionTooltip} from './VisionTooltip'

afterEach(cleanup)

const tooltip = () => screen.queryByRole('tooltip', {hidden: true})

describe('VisionTooltip', () => {
  it('names its trigger by the tooltip', () => {
    render(
      <KitRoot>
        <VisionTooltip content="Copy query">
          <button type="button">Copy</button>
        </VisionTooltip>
      </KitRoot>,
    )
    const button = screen.getByRole('button', {name: 'Copy'})
    expect(tooltip()?.textContent).toBe('Copy query')
    expect(button.getAttribute('aria-describedby') ?? button.getAttribute('aria-labelledby')).toBe(
      tooltip()?.id,
    )
  })

  it('shows the keys of the shortcut after a label', () => {
    render(
      <KitRoot>
        <VisionTooltip content="Run query" hotkeys={['Ctrl', 'Enter']}>
          <button type="button">Run</button>
        </VisionTooltip>
      </KitRoot>,
    )
    expect(tooltip()?.textContent).toBe('Run queryCtrlEnter')
  })

  it('leaves a disabled tooltip with nothing to show, and keeps the trigger it wraps', () => {
    const {rerender} = render(
      <KitRoot>
        <VisionTooltip content="Copy query" disabled>
          <button type="button">Copy</button>
        </VisionTooltip>
      </KitRoot>,
    )
    const button = screen.getByRole('button', {name: 'Copy'})
    expect(tooltip()).toBeNull()

    rerender(
      <KitRoot>
        <VisionTooltip content="Copy query">
          <button type="button">Copy</button>
        </VisionTooltip>
      </KitRoot>,
    )
    expect(screen.getByRole('button', {name: 'Copy'})).toBe(button)
    expect(tooltip()?.textContent).toBe('Copy query')

    rerender(
      <KitRoot>
        <VisionTooltip content="Copy query" disabled>
          <button type="button">Copy</button>
        </VisionTooltip>
      </KitRoot>,
    )
    expect(screen.getByRole('button', {name: 'Copy'})).toBe(button)
    expect(tooltip()).toBeNull()
  })

  it('keeps the child ref attached when the tooltip content changes', () => {
    const seen: Array<HTMLButtonElement | null> = []
    const ref = (node: HTMLButtonElement | null) => {
      seen.push(node)
    }
    const {rerender} = render(
      <KitRoot>
        <VisionTooltip content="Copy">
          <button ref={ref} type="button">
            Copy
          </button>
        </VisionTooltip>
      </KitRoot>,
    )
    rerender(
      <KitRoot>
        <VisionTooltip content="Copied">
          <button ref={ref} type="button">
            Copied
          </button>
        </VisionTooltip>
      </KitRoot>,
    )
    expect(seen.some((node) => node === null)).toBe(false)
    expect(seen.at(-1)).toBe(screen.getByRole('button', {name: 'Copied'}))
  })
})
