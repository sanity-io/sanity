import {render, screen} from '@testing-library/react'
import {describe, expect, it} from 'vitest'

import {RowLayout} from '../RowLayout'
import {root} from '../RowLayout.css'

describe('RowLayout', () => {
  it('keeps the row styles and the tone of a read-only row, whose tone is a class', () => {
    render(
      <div data-testid="host">
        <RowLayout readOnly selected tone="transparent">
          Row
        </RowLayout>
      </div>,
    )

    const row = screen.getByTestId('host').firstElementChild!
    expect(row).toHaveAttribute('aria-selected', 'true')
    for (const name of root.split(' ')) expect(row).toHaveClass(name)
    expect(row).toHaveClass('sanity-tone-transparent')
  })

  it('keeps the row styles next to the tone prop of a row in a tone v5 has', () => {
    render(
      <div data-testid="host">
        <RowLayout readOnly={false} tone="critical">
          Row
        </RowLayout>
      </div>,
    )

    const row = screen.getByTestId('host').firstElementChild!
    for (const name of root.split(' ')) expect(row).toHaveClass(name)
    expect(row.className).toContain('sui-tone-critical')
  })
})
