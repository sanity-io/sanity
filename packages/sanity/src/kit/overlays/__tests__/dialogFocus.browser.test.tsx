import {Activity, useEffect, useRef, useState} from 'react'
import {describe, expect, test} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {Dialog, KitRoot, Menu, MenuButton, MenuItem} from '../..'

function activeTestId(): string | null {
  return document.activeElement?.getAttribute('data-testid') ?? null
}

function Harness(props: {mode?: 'visible' | 'hidden'; moveFocusOnClose?: boolean}) {
  const [open, setOpen] = useState(false)
  const elsewhere = useRef<HTMLButtonElement | null>(null)
  const wasOpen = useRef(false)
  useEffect(() => {
    // The caller takes focus once the dialog has left the document, as a shortcut handler does
    if (wasOpen.current && !open && props.moveFocusOnClose) elsewhere.current?.focus()
    wasOpen.current = open
  }, [open, props.moveFocusOnClose])
  return (
    <KitRoot>
      <button data-testid="opener" onClick={() => setOpen(true)} type="button">
        Open
      </button>
      <button data-testid="elsewhere" ref={elsewhere} type="button">
        Elsewhere
      </button>
      <Activity mode={props.mode ?? 'visible'}>
        {open && (
          <Dialog
            closeButtonLabel="Close dialog"
            data-testid="dialog"
            header="Dialog"
            id="dialog"
            onClose={() => setOpen(false)}
          >
            Content
          </Dialog>
        )}
      </Activity>
    </KitRoot>
  )
}

function MenuHarness() {
  const [open, setOpen] = useState(false)
  return (
    <KitRoot>
      <MenuButton
        button={
          <button data-testid="menu-trigger" type="button">
            Actions
          </button>
        }
        id="actions"
        menu={
          <Menu>
            <MenuItem data-testid="menu-item" onClick={() => setOpen(true)} text="Export" />
          </Menu>
        }
      />
      {open && (
        <Dialog data-testid="dialog" header="Export" id="dialog" onClose={() => setOpen(false)}>
          Content
        </Dialog>
      )}
    </KitRoot>
  )
}

async function openDialog() {
  const screen = await render(<Harness />)
  const opener = page.getByTestId('opener')
  await opener.click()
  await expect.element(page.getByTestId('dialog')).toBeVisible()
  return {opener, screen}
}

describe('Dialog focus', () => {
  test('moves focus into the dialog and back to what opened it on Escape', async () => {
    await openDialog()
    const dialog = page.getByTestId('dialog').element()
    expect(dialog.contains(document.activeElement)).toBe(true)

    await userEvent.keyboard('{Escape}')
    await expect.element(page.getByTestId('dialog')).not.toBeInTheDocument()
    await expect.poll(activeTestId).toBe('opener')
  })

  test('returns focus when the close button closes it', async () => {
    await openDialog()
    await page.getByRole('button', {name: 'Close dialog'}).click()
    await expect.element(page.getByTestId('dialog')).not.toBeInTheDocument()
    await expect.poll(activeTestId).toBe('opener')
  })

  test('leaves focus where it is when it was moved to another control as the dialog closed', async () => {
    await render(<Harness moveFocusOnClose />)
    await page.getByTestId('opener').click()
    await expect.element(page.getByTestId('dialog')).toBeVisible()

    await userEvent.keyboard('{Escape}')
    await expect.element(page.getByTestId('dialog')).not.toBeInTheDocument()
    await expect.poll(activeTestId).toBe('elsewhere')
    await new Promise((resolve) => setTimeout(resolve, 100))
    expect(activeTestId()).toBe('elsewhere')
  })

  test('does not move focus out of an open dialog when the tree is hidden', async () => {
    const {opener, screen} = await openDialog()
    const dialog = page.getByTestId('dialog').element()
    expect(dialog.contains(document.activeElement)).toBe(true)

    await screen.rerender(<Harness mode="hidden" />)
    await new Promise((resolve) => setTimeout(resolve, 100))
    expect(document.activeElement).not.toBe(opener.element())
  })

  test('returns focus to the menu button when the dialog was opened from a menu item that unmounted', async () => {
    await render(<MenuHarness />)
    await page.getByTestId('menu-trigger').click()
    await expect.element(page.getByTestId('menu-item')).toBeVisible()
    await page.getByTestId('menu-item').click()
    await expect.element(page.getByTestId('dialog')).toBeVisible()
    expect(page.getByTestId('dialog').element().contains(document.activeElement)).toBe(true)

    await userEvent.keyboard('{Escape}')
    await expect.element(page.getByTestId('dialog')).not.toBeInTheDocument()
    await expect.poll(activeTestId).toBe('menu-trigger')
  })
})
