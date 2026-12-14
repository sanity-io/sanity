import {render, screen} from '@testing-library/react'
import {describe, expect, test} from 'vitest'

import {LazyDialog} from '../LazyDialog'

describe('LazyDialog', () => {
  test('renders nothing until the implementation has loaded, then the dialog', async () => {
    render(
      <LazyDialog header="Title" id="dialog" onClose={() => undefined} width={1}>
        <p>body</p>
      </LazyDialog>,
    )
    expect(screen.queryByRole('dialog')).toBeNull()

    const dialog = await screen.findByRole('dialog', {}, {timeout: 10_000})
    expect(dialog.textContent).toContain('body')
    expect(screen.getByRole('button', {name: 'Close dialog'})).toBeTruthy()
  })
})
