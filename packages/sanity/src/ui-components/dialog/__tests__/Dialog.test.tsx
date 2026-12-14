import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {StrictMode} from 'react'
import {describe, expect, it, vi} from 'vitest'

import {Dialog} from '../Dialog'

describe('Dialog', () => {
  it('opens a native dialog with its header and body, and reports the close button', async () => {
    const onClose = vi.fn()
    render(
      <Dialog header="Edit title" id="edit" onClose={onClose}>
        <p>Body</p>
      </Dialog>,
    )

    const dialog = screen.getByRole('dialog', {name: 'Edit title'})
    expect(dialog).toHaveAttribute('open')
    expect(screen.getByText('Body')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', {name: /close-button/}))
    expect(onClose).toHaveBeenCalledTimes(1)
    // Only the owner closes it
    expect(dialog).toHaveAttribute('open')
  })

  it('has no close button without onClose', () => {
    render(
      <Dialog header="Edit title" id="edit">
        Body
      </Dialog>,
    )
    expect(screen.queryByRole('button', {name: /close-button/})).toBeNull()
  })

  it('names a dialog with a header that is not a string by that header', () => {
    render(
      <Dialog header={<span>Rich header</span>} id="rich" onClose={() => undefined}>
        Body
      </Dialog>,
    )
    expect(screen.getByRole('dialog', {name: 'Rich header'})).toBeInTheDocument()
  })

  it('reports Escape to onClose and keeps the dialog open', async () => {
    const onClose = vi.fn()
    render(
      <Dialog header="Edit title" id="edit" onClose={onClose}>
        Body
      </Dialog>,
    )
    await userEvent.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('dialog')).toHaveAttribute('open')
  })

  it('forwards the props it does not own to the dialog element', () => {
    render(
      <Dialog data-testid="forwarded" header="Edit title" id="edit" onClose={() => undefined}>
        Body
      </Dialog>,
    )
    expect(screen.getByTestId('forwarded').tagName).toBe('DIALOG')
  })

  it('stays open when strict mode closes and reopens it on mount', async () => {
    // A browser fires `close` in a task after `close()`, not during it as the jsdom polyfill does
    const close = HTMLDialogElement.prototype.close
    const spy = vi.spyOn(HTMLDialogElement.prototype, 'close').mockImplementation(function (
      this: HTMLDialogElement,
    ) {
      this.removeAttribute('open')
      setTimeout(() => this.dispatchEvent(new Event('close')))
    })
    const onClose = vi.fn()

    render(
      <StrictMode>
        <Dialog header="Edit title" id="strict" onClose={onClose}>
          <p>Body</p>
        </Dialog>
      </StrictMode>,
    )
    await new Promise((resolve) => setTimeout(resolve, 20))
    spy.mockRestore()
    HTMLDialogElement.prototype.close = close

    expect(onClose).not.toHaveBeenCalled()
  })
})
