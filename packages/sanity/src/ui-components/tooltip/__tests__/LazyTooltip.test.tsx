import {act, render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {describe, expect, test, vi} from 'vitest'

import {findOpen} from '../../../ui-kit/overlays/__tests__/hiddenContent'
import {LazyTooltip} from '../LazyTooltip'

// A facade keeps what it has loaded, so each test gets its own copy of the module
async function loadFreshLazyTooltip() {
  vi.resetModules()
  return import('../LazyTooltip')
}

describe('LazyTooltip', () => {
  test('renders its child at once, and the tooltip once the implementation has loaded', async () => {
    const user = userEvent.setup()
    render(
      <LazyTooltip content="Tip" data-testid="tip" portal>
        <button type="button">reference</button>
      </LazyTooltip>,
    )
    // Without waiting for the implementation: the child is what the page renders until it arrives
    expect(screen.getByRole('button', {name: 'reference'})).toBeTruthy()

    await screen.findByTestId('tip', {}, {timeout: 10_000})
    await user.hover(screen.getByRole('button', {name: 'reference'}))
    expect((await findOpen('tip', 5000)).textContent).toContain('Tip')
  })

  test('mounts its child again when the tooltip arrives, unless it was preloaded', async () => {
    const lazy = await loadFreshLazyTooltip()
    render(
      <lazy.LazyTooltip content="Tip" data-testid="tip" portal>
        <button type="button">reference</button>
      </lazy.LazyTooltip>,
    )
    const before = screen.getByRole('button', {name: 'reference'})

    await screen.findByTestId('tip', {}, {timeout: 10_000})
    expect(screen.getByRole('button', {name: 'reference'})).not.toBe(before)
  })

  test('keeps its child, with the tooltip in the first render, once it has been preloaded', async () => {
    const lazy = await loadFreshLazyTooltip()
    await lazy.preloadLazyTooltip()
    render(
      <lazy.LazyTooltip content="Tip" data-testid="tip" portal>
        <button type="button">reference</button>
      </lazy.LazyTooltip>,
    )
    const before = screen.getByRole('button', {name: 'reference'})
    expect(screen.getByTestId('tip')).toBeTruthy()

    // oxlint-disable-next-line testing-library/no-unnecessary-act -- lets a remount, if any, happen
    await act(async () => {})
    expect(screen.getByRole('button', {name: 'reference'})).toBe(before)
  })
})
