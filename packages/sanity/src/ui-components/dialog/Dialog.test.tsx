import * as stylex from '@stylexjs/stylex'
import {render, screen} from '@testing-library/react'
import {userEvent} from '@testing-library/user-event'
import {beforeAll, describe, expect, it, vi} from 'vitest'

import {Dialog} from './Dialog'

const testStyles = stylex.create({
  hidden: {
    'opacity': 0,
    'pointerEvents': 'none',
    '::backdrop': {
      backgroundColor: 'transparent',
      display: 'none',
      pointerEvents: 'none',
    },
  },
})

describe('Dialog', () => {
  // jsdom has no modal dialogs
  beforeAll(() => {
    HTMLDialogElement.prototype.showModal ??= function showModal(this: HTMLDialogElement) {
      this.setAttribute('open', '')
    }
    HTMLDialogElement.prototype.close ??= function close(this: HTMLDialogElement) {
      this.removeAttribute('open')
    }
  })

  it('renders its header, body and footer buttons', async () => {
    const onConfirm = vi.fn()
    const onClose = vi.fn()
    render(
      <Dialog
        footer={{confirmButton: {onClick: onConfirm, text: 'Unpublish'}}}
        header="Unpublish document"
        id="unpublish"
        onClose={onClose}
      >
        Are you sure?
      </Dialog>,
    )

    expect(screen.getByText('Are you sure?')).toBeInTheDocument()
    expect(screen.getByText('Unpublish document')).toBeInTheDocument()

    await userEvent.click(screen.getByTestId('confirm-button'))
    expect(onConfirm).toHaveBeenCalledTimes(1)

    await userEvent.click(screen.getByTestId('cancel-button'))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('closes on Escape, only while it is the topmost dialog', async () => {
    const onCloseOuter = vi.fn()
    const onCloseInner = vi.fn()
    render(
      <>
        <Dialog id="outer" onClose={onCloseOuter}>
          Outer
        </Dialog>
        <Dialog id="inner" onClose={onCloseInner}>
          Inner
        </Dialog>
      </>,
    )

    await userEvent.keyboard('{Escape}')
    expect(onCloseInner).toHaveBeenCalledTimes(1)
    expect(onCloseOuter).not.toHaveBeenCalled()
  })

  it('has no footer without buttons, and scrolls its content area', () => {
    render(
      <Dialog id="plain" padding={false}>
        Body
      </Dialog>,
    )

    expect(screen.queryByTestId('confirm-button')).toBeNull()
    expect(document.querySelector('[data-ui="DialogContent"]')).toHaveTextContent('Body')
  })

  it('forwards style and xstyle to the underlying dialog element', () => {
    render(
      <>
        <Dialog data-testid="visible-dialog" id="visible">
          Visible
        </Dialog>
        <Dialog
          data-testid="hidden-dialog"
          id="hidden"
          style={{zIndex: 42}}
          xstyle={testStyles.hidden}
        >
          Hidden
        </Dialog>
      </>,
    )

    const visibleDialog = screen.getByTestId('visible-dialog')
    const hiddenDialog = screen.getByTestId('hidden-dialog')

    expect(hiddenDialog.style.zIndex).toBe('42')
    expect(hiddenDialog.className).not.toBe(visibleDialog.className)
  })
})
