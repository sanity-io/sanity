import {render, screen} from '@testing-library/react'
import {userEvent} from '@testing-library/user-event'
import {describe, expect, it, vi} from 'vitest'

import {ConfirmPopover} from './ConfirmPopover'

function Harness(props: {open: boolean; onCancel: () => void; onConfirm: () => void}) {
  return (
    <>
      <button data-testid="reference" type="button">
        Delete
      </button>
      <ConfirmPopover
        confirmButtonText="Delete"
        message="Delete this document?"
        onCancel={props.onCancel}
        onConfirm={props.onConfirm}
        open={props.open}
        referenceElement={document.querySelector<HTMLElement>('[data-testid="reference"]')}
      />
    </>
  )
}

describe('ConfirmPopover', () => {
  it('renders nothing while it is closed', () => {
    render(<Harness onCancel={vi.fn()} onConfirm={vi.fn()} open={false} />)
    expect(screen.queryByTestId('confirm-popover-confirm-button')).toBeNull()
  })

  it('confirms and cancels through its buttons', async () => {
    const onCancel = vi.fn()
    const onConfirm = vi.fn()
    render(<Harness onCancel={onCancel} onConfirm={onConfirm} open />)

    expect(screen.getByText('Delete this document?')).toBeInTheDocument()

    await userEvent.click(screen.getByTestId('confirm-popover-confirm-button'))
    expect(onConfirm).toHaveBeenCalledTimes(1)

    await userEvent.click(screen.getByTestId('confirm-popover-cancel-button'))
    expect(onCancel).toHaveBeenCalledTimes(1)
  })

  it('cancels on Escape and on a press outside', async () => {
    const onCancel = vi.fn()
    render(<Harness onCancel={onCancel} onConfirm={vi.fn()} open />)

    await userEvent.keyboard('{Escape}')
    expect(onCancel).toHaveBeenCalledTimes(1)

    await userEvent.click(document.body)
    expect(onCancel).toHaveBeenCalledTimes(2)
  })
})
