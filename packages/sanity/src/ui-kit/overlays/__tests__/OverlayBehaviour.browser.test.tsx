import {useEffect, useState} from 'react'
import {describe, expect, it, vi} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {Dialog, DialogProvider, Popover, Tooltip} from '..'
import {PortalProvider} from '../../layer'
import {shownElement} from './shownElement'

/**
 * A dialog that closes itself on Escape, like the studio's dialogs do, with a popover the studio
 * closes on Escape too: a window listener, since popovers never close themselves.
 */
function Harness(props: {onDialogClose: () => void; onPopoverEscape?: () => void}) {
  const [popoverOpen, setPopoverOpen] = useState(true)
  return (
    <div data-scheme="light">
      <Dialog header="Dialog" id="dialog" onClose={props.onDialogClose} width={1}>
        <div style={{padding: 20, display: 'flex', gap: 16}}>
          <button data-testid="first" type="button">
            First
          </button>
          <Popover
            content={
              <button data-testid="in-popover" type="button">
                In popover
              </button>
            }
            open={popoverOpen}
            portal
          >
            <button data-testid="popover-reference" type="button">
              Reference
            </button>
          </Popover>
          <Tooltip content="Tip" data-testid="tooltip" portal>
            <button data-testid="tooltip-reference" type="button">
              Tooltip reference
            </button>
          </Tooltip>
          <button data-testid="close-popover" onClick={() => setPopoverOpen(false)} type="button">
            Close popover
          </button>
          <PopoverEscapeListener
            onEscape={() => {
              props.onPopoverEscape?.()
              setPopoverOpen(false)
            }}
          />
        </div>
      </Dialog>
    </div>
  )
}

function PopoverEscapeListener(props: {onEscape: () => void}) {
  const {onEscape} = props
  useWindowEscape(onEscape)
  return null
}

function useWindowEscape(onEscape: () => void) {
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onEscape()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onEscape])
}

describe('overlay behaviour', () => {
  it('hands Escape to the popover on top of the dialog first, then to the dialog', async () => {
    const onDialogClose = vi.fn()
    const onPopoverEscape = vi.fn()
    await render(<Harness onDialogClose={onDialogClose} onPopoverEscape={onPopoverEscape} />)
    await expect.element(page.getByTestId('in-popover')).toBeVisible()

    // The popover is the top layer: the window sees the key, the dialog does not close
    await userEvent.keyboard('{Escape}')
    expect(onPopoverEscape).toHaveBeenCalledTimes(1)
    expect(onDialogClose).not.toHaveBeenCalled()
    // A popover that has been opened keeps its content, hidden
    await expect.element(page.getByTestId('in-popover')).not.toBeVisible()

    // Nothing is stacked on the dialog anymore
    await userEvent.keyboard('{Escape}')
    expect(onDialogClose).toHaveBeenCalledTimes(1)
  })

  it('moves focus into the dialog, keeps it there, and returns it when the dialog goes', async () => {
    function Host() {
      const [open, setOpen] = useState(false)
      return (
        <div data-scheme="light">
          <button data-testid="opener" onClick={() => setOpen(true)} type="button">
            Open
          </button>
          {open ? (
            <Dialog header="Dialog" id="focus-dialog" onClose={() => setOpen(false)}>
              <button data-testid="inside-a" type="button">
                A
              </button>
              <button data-testid="inside-b" type="button">
                B
              </button>
            </Dialog>
          ) : null}
        </div>
      )
    }
    await render(<Host />)
    const opener = document.querySelector<HTMLElement>('[data-testid="opener"]')!
    opener.focus()
    await userEvent.click(page.getByTestId('opener'))

    const dialog = () => document.querySelector<HTMLElement>('[data-ui="Dialog"]')!
    await expect.poll(() => dialog()?.contains(document.activeElement)).toBe(true)

    // Tabbing around never leaves the dialog
    for (let index = 0; index < 8; index += 1) {
      await userEvent.tab()
      expect(dialog().contains(document.activeElement)).toBe(true)
    }
    for (let index = 0; index < 8; index += 1) {
      await userEvent.tab({shift: true})
      expect(dialog().contains(document.activeElement)).toBe(true)
    }

    await userEvent.keyboard('{Escape}')
    await expect.poll(() => document.querySelector('[data-ui="Dialog"]')).toBeNull()
    expect(document.activeElement).toBe(opener)
  })

  it('does not take focus when autoFocus is off', async () => {
    await render(
      <div data-scheme="light">
        <button data-testid="outside" type="button">
          outside
        </button>
        <Dialog __unstable_autoFocus={false} id="no-focus" onClose={() => {}}>
          <button type="button">inside</button>
        </Dialog>
      </div>,
    )
    await expect.element(page.getByRole('dialog')).toBeVisible()
    expect(document.querySelector('[data-ui="Dialog"]')!.contains(document.activeElement)).toBe(
      false,
    )
  })

  it('reports a press on the backdrop to onClickOutside, but not one in the card', async () => {
    const onClickOutside = vi.fn()
    await render(
      <div data-scheme="light">
        <Dialog id="outside-dialog" onClickOutside={onClickOutside}>
          <button data-testid="inside" type="button">
            inside
          </button>
        </Dialog>
      </div>,
    )
    await expect.element(page.getByTestId('inside')).toBeVisible()

    await userEvent.click(page.getByTestId('inside'))
    expect(onClickOutside).not.toHaveBeenCalled()

    await userEvent.click(document.querySelector<HTMLElement>('[data-ui="Dialog"]')!, {
      position: {x: 10, y: 10},
    })
    expect(onClickOutside).toHaveBeenCalledTimes(1)
  })

  it('closes a tooltip on Escape without closing the dialog under it', async () => {
    const onDialogClose = vi.fn()
    await render(<Harness onDialogClose={onDialogClose} />)
    // Close the popover so the tooltip is the only layer on the dialog
    await userEvent.click(page.getByTestId('close-popover'))
    await userEvent.hover(page.getByTestId('tooltip-reference'))
    await expect.element(page.getByTestId('tooltip')).toBeVisible()

    await userEvent.keyboard('{Escape}')
    await expect.poll(() => shownElement('[data-testid="tooltip"]')).toBeNull()
    expect(onDialogClose).not.toHaveBeenCalled()
  })

  it('fills the portal element it is positioned in when its position is absolute', async () => {
    function Host() {
      const [element, setElement] = useState<HTMLElement | null>(null)
      return (
        <div data-scheme="light">
          <div
            data-testid="pane"
            ref={setElement}
            style={{position: 'relative', margin: 40, width: 480, height: 320}}
          />
          <PortalProvider element={element}>
            <DialogProvider position="absolute">
              <Dialog id="pane-dialog" padding={0}>
                <span data-testid="pane-dialog-content">content</span>
              </Dialog>
            </DialogProvider>
          </PortalProvider>
        </div>
      )
    }
    await render(<Host />)
    await expect.element(page.getByTestId('pane-dialog-content')).toBeVisible()

    const pane = document.querySelector('[data-testid="pane"]')!.getBoundingClientRect()
    const dialog = document.querySelector('[data-ui="Dialog"]')!.getBoundingClientRect()
    expect({x: dialog.x, y: dialog.y, width: dialog.width, height: dialog.height}).toEqual({
      x: pane.x,
      y: pane.y,
      width: pane.width,
      height: pane.height,
    })
  })

  it('sizes the card from the container scale and keeps it in the viewport', async () => {
    await render(
      <div data-scheme="light">
        <Dialog id="wide" width={2}>
          <div style={{height: 3000}}>tall</div>
        </Dialog>
      </div>,
    )
    await expect.element(page.getByRole('dialog')).toBeVisible()

    const card = document.querySelector('[data-ui="DialogCard"]')!.getBoundingClientRect()
    expect(card.width).toBe(960)
    // The content scrolls inside the card instead of growing it past the viewport
    const cardElement = document.querySelector('[data-ui="Card"]')!.getBoundingClientRect()
    expect(cardElement.height).toBeLessThanOrEqual(window.innerHeight)
    const content = document.querySelector<HTMLElement>('[data-ui="DialogContent"]')!
    expect(content.scrollHeight).toBeGreaterThan(content.clientHeight)
  })
})
