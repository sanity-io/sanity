import {useState} from 'react'
import {describe, expect, it, vi} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {Tooltip} from '../../tooltip/Tooltip'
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

  it('portals a nested dialog inside the parent modal so it can be focused and closed independently', async () => {
    const onOuterClose = vi.fn()
    const onConfirm = vi.fn()

    function NestedDialogs() {
      const [nestedOpen, setNestedOpen] = useState(false)
      return (
        <Dialog header="Outer dialog" id="outer" onClose={onOuterClose}>
          <button type="button" onClick={() => setNestedOpen(true)}>
            Open nested
          </button>
          {nestedOpen && (
            <Dialog header="Inner dialog" id="inner" onClose={() => setNestedOpen(false)}>
              <button type="button" onClick={onConfirm}>
                Confirm inner
              </button>
            </Dialog>
          )}
        </Dialog>
      )
    }

    await render(<NestedDialogs />)

    await userEvent.click(page.getByRole('button', {name: 'Open nested'}))
    await expect.element(page.getByRole('dialog', {name: 'Inner dialog'})).toBeVisible()
    await expect.element(page.getByRole('button', {name: 'Confirm inner'})).toHaveFocus()

    const outer = document.getElementById('outer')!
    const inner = document.getElementById('inner')!
    expect(outer.contains(inner)).toBe(true)

    await userEvent.click(page.getByRole('button', {name: 'Confirm inner'}))
    expect(onConfirm).toHaveBeenCalledTimes(1)

    await userEvent.keyboard('{Escape}')
    await expect.poll(() => document.getElementById('inner')).toBeNull()
    expect(onOuterClose).not.toHaveBeenCalled()
    expect(document.getElementById('outer')).not.toBeNull()
  })

  it('portals tooltips inside the modal dialog element', async () => {
    await render(
      <Dialog header="Dialog with tooltip" id="tooltip-dialog" onClose={() => undefined}>
        <Tooltip content="Helpful tip">
          <button type="button">Hover target</button>
        </Tooltip>
      </Dialog>,
    )

    await userEvent.hover(page.getByRole('button', {name: 'Hover target'}))
    await expect.element(page.getByRole('tooltip'), {timeout: 3000}).toBeVisible()

    const dialog = document.getElementById('tooltip-dialog')!
    const tooltip = document.querySelector('[role="tooltip"]')!
    expect(dialog.contains(tooltip)).toBe(true)
  })
})
