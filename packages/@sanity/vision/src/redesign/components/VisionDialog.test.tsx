import {studioTheme, ThemeProvider} from '@sanity/ui'
import {act, cleanup, fireEvent, render, screen, waitFor} from '@testing-library/react'
import {Activity, StrictMode, useState} from 'react'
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
    // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
    <ThemeProvider theme={studioTheme}>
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
            <button data-testid="action" onClick={() => setOpen(false)} type="button">
              Action
            </button>
          </VisionDialog>
        )}
      </Activity>
    </ThemeProvider>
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

    fireEvent.keyDown(document.activeElement ?? dialog, {key: 'Escape'})
    await waitFor(() => expect(screen.queryByTestId('dialog')).toBeNull())
    expect(document.activeElement).toBe(opener)
  })

  it('stays open when StrictMode closes and reopens it as it mounts', async () => {
    render(
      <StrictMode>
        <Harness />
      </StrictMode>,
    )
    fireEvent.click(screen.getByTestId('opener'))
    // The `close` event of the first close arrives in a later task
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 50))
    })
    const dialog = screen.getByTestId('dialog') as HTMLDialogElement
    expect(dialog.open).toBe(true)
  })

  it('returns focus when the close button closes it', async () => {
    const {opener} = openDialog()
    fireEvent.click(screen.getByLabelText('Close'))
    await waitFor(() => expect(screen.queryByTestId('dialog')).toBeNull())
    expect(document.activeElement).toBe(opener)
  })

  it('returns focus when its action unmounts it while open', async () => {
    const {opener} = openDialog()
    fireEvent.click(screen.getByTestId('action'))
    expect(screen.queryByTestId('dialog')).toBeNull()
    await waitFor(() => expect(document.activeElement).toBe(opener))
  })

  it('closes on a click on the backdrop', async () => {
    const {opener} = openDialog()
    const dialog = screen.getByTestId('dialog')
    fireEvent.mouseDown(dialog, {clientX: -10, clientY: -10})
    fireEvent.click(dialog, {clientX: -10, clientY: -10})
    await waitFor(() => expect(screen.queryByTestId('dialog')).toBeNull())
    expect(document.activeElement).toBe(opener)
  })

  it('stays open for a drag that starts in its content and ends on the backdrop', () => {
    openDialog()
    const dialog = screen.getByTestId('dialog')
    fireEvent.mouseDown(screen.getByTestId('action'))
    fireEvent.click(dialog, {clientX: -10, clientY: -10})
    expect(screen.getByTestId('dialog')).toBe(dialog)
  })

  it('keeps Escape from the handlers around it', async () => {
    const onKeyDown = vi.fn()
    render(
      // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
      <ThemeProvider theme={studioTheme}>
        <div onKeyDown={onKeyDown}>
          <VisionDialog data-testid="dialog" header="Dialog" onClose={() => {}}>
            Content
          </VisionDialog>
        </div>
      </ThemeProvider>,
    )
    fireEvent.keyDown(screen.getByLabelText('Close'), {key: 'Escape'})
    fireEvent.keyDown(screen.getByLabelText('Close'), {key: 'Enter'})
    expect(onKeyDown).toHaveBeenCalledTimes(1)
    expect(onKeyDown).toHaveBeenCalledWith(expect.objectContaining({key: 'Enter'}))
  })

  it('closes when the tree is hidden, so it does not leave the page inert', async () => {
    const {view} = openDialog()
    const dialog = screen.getByTestId('dialog')
    expect(dialog.hasAttribute('open')).toBe(true)

    view.rerender(<Harness mode="hidden" />)
    expect(dialog.hasAttribute('open')).toBe(false)
    await waitFor(() => expect(screen.queryByTestId('dialog')).toBeNull())
    view.rerender(<Harness mode="visible" />)
    expect(screen.queryByTestId('dialog')).toBeNull()
  })
})
