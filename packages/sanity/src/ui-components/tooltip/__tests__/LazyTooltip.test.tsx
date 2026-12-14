import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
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
})
