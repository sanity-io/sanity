import {type CSSProperties} from 'react'
import {describe, expect, test} from 'vitest'
import {render} from 'vitest-browser-react'

import {RowLayout} from '../RowLayout'

function rowOf(label: string): HTMLElement {
  return document
    .querySelector(`[data-testid="${label}"]`)!
    .closest<HTMLElement>('[class*="sanity-tone-transparent"]')!
}

describe('RowLayout', () => {
  test('a read-only row stays positioned, and its selection draws a border', async () => {
    await render(
      <div
        style={
          {
            '--sanity-color-focus-ring': 'rgb(255, 0, 0)',
            'display': 'grid',
            'gap': 8,
            'padding': 16,
            'width': 320,
          } as CSSProperties
        }
      >
        <RowLayout readOnly tone="transparent">
          <span data-testid="plain">Plain</span>
        </RowLayout>
        <RowLayout readOnly selected tone="transparent">
          <span data-testid="selected">Selected</span>
        </RowLayout>
      </div>,
    )

    const plain = rowOf('plain')
    const selected = rowOf('selected')
    expect(selected.getAttribute('aria-selected')).toBe('true')
    for (const row of [plain, selected]) expect(getComputedStyle(row).position).toBe('relative')
    expect(getComputedStyle(plain).borderTopColor).toBe('rgba(0, 0, 0, 0)')
    expect(getComputedStyle(selected).borderTopWidth).toBe('1px')
    // The border fades in
    await expect.poll(() => getComputedStyle(selected).borderTopColor).toBe('rgb(255, 0, 0)')
  })
})
