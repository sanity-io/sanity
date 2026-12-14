import {act, render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {type ComponentType, lazy, Suspense} from 'react'
import {describe, expect, test} from 'vitest'

import {findOpen} from '../../../ui-kit/overlays/__tests__/hiddenContent'
import {LazyTooltip} from '../LazyTooltip'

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

  test('leaves a child that suspends to the boundary above it, then renders it', async () => {
    let resolveIcon!: (module: {default: ComponentType}) => void
    const Icon = lazy(
      () =>
        new Promise<{default: ComponentType}>((resolve) => {
          resolveIcon = resolve
        }),
    )

    // oxlint-disable-next-line testing-library/no-unnecessary-act -- the child suspends during mount, and React only resumes work that suspended inside an awaited async `act`
    await act(async () => {
      render(
        <Suspense fallback={<div data-testid="fallback" />}>
          <LazyTooltip content="Tip" portal>
            <button type="button">
              <Icon />
            </button>
          </LazyTooltip>
        </Suspense>,
      )
    })
    expect(screen.getByTestId('fallback')).toBeTruthy()

    await act(async () => {
      resolveIcon({default: () => <svg data-testid="icon" />})
    })
    expect(screen.queryByTestId('fallback')).toBeNull()
    expect(screen.getByTestId('icon')).toBeTruthy()
  })
})
