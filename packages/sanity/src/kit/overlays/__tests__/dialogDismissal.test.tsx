import {render, screen} from '@testing-library/react'
import {userEvent} from '@testing-library/user-event'
import {describe, expect, it, vi} from 'vitest'

import {Dialog, Layer, Popover} from '..'

describe('Dialog outside press', () => {
  it('is ignored while a popup opened from the dialog is showing, and reported once it is closed', async () => {
    const onClickOutside = vi.fn()
    function Example(props: {popupOpen: boolean}) {
      return (
        <Dialog header="Title" id="dialog" onClickOutside={onClickOutside} onClose={vi.fn()}>
          <Popover content={<p>Popup</p>} open={props.popupOpen}>
            <button type="button">Anchor</button>
          </Popover>
        </Dialog>
      )
    }
    const {rerender} = render(<Example popupOpen />)
    const dialog = screen.getByRole('dialog', {hidden: true, name: 'Title'})

    await userEvent.click(dialog)
    expect(onClickOutside).not.toHaveBeenCalled()

    rerender(<Example popupOpen={false} />)
    await userEvent.click(dialog)
    expect(onClickOutside).toHaveBeenCalledTimes(1)
  })

  it('is ignored while a layer inside the dialog is open, and not for one that is closed', async () => {
    const onClickOutside = vi.fn()
    function Example(props: {open: boolean}) {
      return (
        <Dialog header="Title" id="dialog" onClickOutside={onClickOutside}>
          <Layer open={props.open}>Layer</Layer>
        </Dialog>
      )
    }
    const {rerender} = render(<Example open />)
    const dialog = screen.getByRole('dialog', {hidden: true})
    await userEvent.click(dialog)
    expect(onClickOutside).not.toHaveBeenCalled()

    rerender(<Example open={false} />)
    await userEvent.click(dialog)
    expect(onClickOutside).toHaveBeenCalledTimes(1)
  })

  it('is not reported for a press inside the card', async () => {
    const onClickOutside = vi.fn()
    render(
      <Dialog header="Title" id="dialog" onClickOutside={onClickOutside}>
        <p>Body</p>
      </Dialog>,
    )
    await userEvent.click(screen.getByText('Body'))
    expect(onClickOutside).not.toHaveBeenCalled()
  })
})

describe('Dialog close button', () => {
  it('is only there when the dialog can close', () => {
    const {rerender} = render(
      <Dialog closeButtonLabel="Close dialog" header="Title" id="dialog">
        Body
      </Dialog>,
    )
    expect(screen.queryByRole('button', {hidden: true, name: 'Close dialog'})).toBeNull()

    rerender(
      <Dialog closeButtonLabel="Close dialog" header="Title" id="dialog" onClose={vi.fn()}>
        Body
      </Dialog>,
    )
    expect(screen.getByRole('button', {hidden: true, name: 'Close dialog'})).toBeInTheDocument()

    rerender(
      <Dialog
        __unstable_hideCloseButton
        closeButtonLabel="Close dialog"
        header="Title"
        id="dialog"
        onClose={vi.fn()}
      >
        Body
      </Dialog>,
    )
    expect(screen.queryByRole('button', {hidden: true, name: 'Close dialog'})).toBeNull()
  })

  it('leaves no header without a title, a close handler or a header', () => {
    const {container} = render(
      <Dialog id="dialog">
        <p>Body</p>
      </Dialog>,
    )
    expect(
      container.querySelector('[data-ui="DialogCard"] h2, [data-ui="DialogCard"] button'),
    ).toBe(null)
  })
})
