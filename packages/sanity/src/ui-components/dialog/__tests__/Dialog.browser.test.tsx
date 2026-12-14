import {describe, expect, it, vi} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {Dialog} from '../Dialog'

describe('Dialog', () => {
  it('opens as a modal dialog with its header and focuses the first control of the body', async () => {
    const onClose = vi.fn()
    await render(
      <Dialog header="Unpublish document" id="test-dialog" onClose={onClose} width={1}>
        <input aria-label="Reason" />
      </Dialog>,
    )

    const dialog = document.querySelector<HTMLDialogElement>('dialog')!
    expect(dialog.matches(':modal')).toBe(true)
    await expect.element(page.getByRole('dialog', {name: 'Unpublish document'})).toBeVisible()
    await expect.element(page.getByLabelText('Reason')).toHaveFocus()

    await userEvent.click(page.getByRole('button', {name: 'Close'}))
    await expect.poll(() => onClose.mock.calls.length).toBe(1)
  })

  it('reports Escape, and the backdrop only to onClickOutside', async () => {
    const onClose = vi.fn()
    const onClickOutside = vi.fn()
    await render(
      <Dialog header="Title" id="esc" onClickOutside={onClickOutside} onClose={onClose}>
        <input aria-label="Field" />
      </Dialog>,
    )
    await expect.element(page.getByLabelText('Field')).toHaveFocus()

    await userEvent.click(document.body, {position: {x: 4, y: 4}})
    await expect.poll(() => onClickOutside.mock.calls.length).toBe(1)
    expect(onClose).not.toHaveBeenCalled()
    expect(document.querySelector('dialog')?.open).toBe(true)

    await userEvent.keyboard('{Escape}')
    await expect.poll(() => onClose.mock.calls.length).toBe(1)
  })

  it('stays open on a backdrop click without onClickOutside', async () => {
    const onClose = vi.fn()
    await render(
      <Dialog header="Title" id="stay" onClose={onClose}>
        <input aria-label="Field" />
      </Dialog>,
    )
    await expect.element(page.getByLabelText('Field')).toHaveFocus()
    await userEvent.click(document.body, {position: {x: 4, y: 4}})
    await new Promise((resolve) => setTimeout(resolve, 300))
    expect(onClose).not.toHaveBeenCalled()
    expect(document.querySelector('dialog')?.open).toBe(true)
  })
})
