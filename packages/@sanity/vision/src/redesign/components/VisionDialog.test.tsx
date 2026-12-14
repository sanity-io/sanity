import {act, cleanup, fireEvent, render, screen, waitFor} from '@testing-library/react'
import {Activity, useState} from 'react'
import {afterEach, describe, expect, it, vi} from 'vitest'

import {VisionDialog} from './VisionDialog'

vi.stubGlobal(
  'matchMedia',
  vi.fn((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
)

function Harness({mode = 'visible'}: {mode?: 'visible' | 'hidden'}) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button data-testid="opener" onClick={() => setOpen(true)} type="button">
        Open
      </button>
      <button data-testid="elsewhere" type="button">
        Elsewhere
      </button>
      <Activity mode={mode}>
        {open && (
          <VisionDialog
            data-testid="dialog"
            header="Dialog"
            id="dialog"
            onClose={() => setOpen(false)}
          >
            Content
          </VisionDialog>
        )}
      </Activity>
    </>
  )
}

function openDialog() {
  const view = render(<Harness />)
  const opener = screen.getByTestId('opener')
  opener.focus()
  fireEvent.click(opener)
  return {opener, view}
}

describe('VisionDialog', () => {
  afterEach(cleanup)

  it('moves focus into the dialog and back to what opened it on Escape', async () => {
    const {opener} = openDialog()
    const dialog = screen.getByTestId('dialog')
    expect(dialog.contains(document.activeElement)).toBe(true)

    fireEvent.keyDown(dialog, {key: 'Escape'})
    expect(screen.queryByTestId('dialog')).toBeNull()
    await waitFor(() => expect(document.activeElement).toBe(opener))
  })

  it('returns focus when the close button closes it', async () => {
    const {opener} = openDialog()
    fireEvent.click(screen.getByRole('button', {name: 'Close'}))
    expect(screen.queryByTestId('dialog')).toBeNull()
    await waitFor(() => expect(document.activeElement).toBe(opener))
  })

  it('leaves focus where it is when it was moved to another control before closing', async () => {
    openDialog()
    const elsewhere = screen.getByTestId('elsewhere')
    elsewhere.focus()
    fireEvent.keyDown(screen.getByTestId('dialog'), {key: 'Escape'})
    expect(screen.queryByTestId('dialog')).toBeNull()
    await act(async () => {})
    expect(document.activeElement).toBe(elsewhere)
  })

  it('does not move focus out of an open dialog when the tree is hidden', async () => {
    const {opener, view} = openDialog()
    expect(screen.getByTestId('dialog').contains(document.activeElement)).toBe(true)

    view.rerender(<Harness mode="hidden" />)
    await act(async () => {})
    expect(document.activeElement).not.toBe(opener)
  })

  it('ignores a `close` the browser fires for a dialog that is open again, as strict mode leaves it', () => {
    openDialog()
    const dialog = screen.getByTestId('dialog') as HTMLDialogElement
    expect(dialog.open).toBe(true)
    // Strict mode closes and reopens the native dialog on mount, and the browser fires `close`
    // for the first of those in a task after it
    fireEvent(dialog, new Event('close'))
    expect(screen.queryByTestId('dialog')).not.toBeNull()
  })
})
