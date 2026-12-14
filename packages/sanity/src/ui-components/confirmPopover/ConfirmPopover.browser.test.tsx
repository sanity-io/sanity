import {useRef, useState} from 'react'
import {describe, expect, it, vi} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {TestWrapper} from '../../../test/browser/TestWrapper'
import {Button} from '../button/Button'
import {Dialog} from '../dialog/Dialog'
import {ConfirmPopover} from './ConfirmPopover'

function Harness(props: {onCancel: () => void}) {
  const [dialogOpen, setDialogOpen] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const anchorRef = useRef<HTMLButtonElement | null>(null)

  return (
    <TestWrapper schemaTypes={[]}>
      <Button text="Open dialog" onClick={() => setDialogOpen(true)} />
      {dialogOpen && (
        <Dialog header="Document" id="dialog" onClose={() => setDialogOpen(false)}>
          <Button
            ref={(element) => {
              anchorRef.current = element
              setAnchor(element)
            }}
            text="Delete"
            onClick={() => setConfirmOpen(true)}
          />
          <ConfirmPopover
            message="Really delete?"
            onCancel={() => {
              props.onCancel()
              setConfirmOpen(false)
            }}
            onConfirm={() => setConfirmOpen(false)}
            open={confirmOpen}
            referenceElement={anchor}
          />
        </Dialog>
      )}
    </TestWrapper>
  )
}

describe('ConfirmPopover in a dialog', () => {
  it('takes the first Escape press, and leaves the second to the dialog, which gives focus back', async () => {
    const onCancel = vi.fn()
    void render(<Harness onCancel={onCancel} />)

    const opener = page.getByRole('button', {name: 'Open dialog'})
    await opener.click()
    await expect.element(page.getByRole('dialog')).toBeVisible()

    await page.getByRole('button', {name: 'Delete'}).click()
    await expect.element(page.getByText('Really delete?')).toBeVisible()

    await userEvent.keyboard('{Escape}')
    await expect.poll(() => onCancel.mock.calls.length).toBe(1)
    await expect.element(page.getByText('Really delete?')).not.toBeInTheDocument()
    // The confirmation took the press: the dialog it sits in is still open
    await expect.element(page.getByRole('dialog')).toBeVisible()

    await userEvent.keyboard('{Escape}')
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument()
    expect(onCancel).toHaveBeenCalledTimes(1)
    await expect.element(opener).toHaveFocus()
  })
})
