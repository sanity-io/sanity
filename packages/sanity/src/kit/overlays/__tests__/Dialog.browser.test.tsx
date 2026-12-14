import {describe, expect, test} from 'vitest'
import {render} from 'vitest-browser-react'
import {page} from 'vitest/browser'

import {Dialog, KitRoot} from '../..'

function backdropOf(content: HTMLElement): HTMLElement {
  const backdrop = content.previousElementSibling
  if (!(backdrop instanceof HTMLElement)) throw new Error('The dialog has no backdrop')
  return backdrop
}

describe('Dialog backdrop', () => {
  test('is hidden for a dialog that carries data-dialog-hidden', async () => {
    await render(
      <KitRoot>
        <Dialog header="Open" id="open" data-testid="open" />
        <Dialog header="Hidden" id="hidden" data-testid="hidden" data-dialog-hidden="" />
      </KitRoot>,
    )

    const open = page.getByTestId('open').element() as HTMLElement
    const hidden = page.getByTestId('hidden').element() as HTMLElement

    expect(getComputedStyle(backdropOf(open)).backgroundColor).not.toBe('rgba(0, 0, 0, 0)')
    expect(getComputedStyle(backdropOf(hidden)).backgroundColor).toBe('rgba(0, 0, 0, 0)')
  })
})
