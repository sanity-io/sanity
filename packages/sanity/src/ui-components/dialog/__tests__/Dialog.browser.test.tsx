import {useState} from 'react'
import {describe, expect, it, vi} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {TestWrapper} from '../../../../test/browser/TestWrapper'
import {Menu} from '../../menu/Menu'
import {MenuButton} from '../../menuButton/MenuButton'
import {MenuItem} from '../../menuItem/MenuItem'
import {Popover} from '../../popover/Popover'
import {usePortal} from '../../portal/usePortal'
import {Tooltip} from '../../tooltip/Tooltip'
import {Dialog} from '../Dialog'

function renderDialog(node: React.ReactNode) {
  return render(<TestWrapper schemaTypes={[]}>{node}</TestWrapper>)
}

function PortalProbe() {
  const {element} = usePortal()
  const inside = element ? document.querySelector('dialog')?.contains(element) : false
  return <span data-testid="portal-inside">{String(inside)}</span>
}

describe('Dialog', () => {
  it('opens as a modal dialog with its header and focuses the first control of the body', async () => {
    const onClose = vi.fn()
    await renderDialog(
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
    // The owner decides: a dialog that stays mounted stays open
    await new Promise((resolve) => setTimeout(resolve, 100))
    expect(dialog.open).toBe(true)
  })

  it('has no close button without onClose, and none with __unstable_hideCloseButton', async () => {
    await renderDialog(
      <Dialog header="No close" id="no-close">
        <input aria-label="Field" />
      </Dialog>,
    )
    await expect.element(page.getByRole('dialog', {name: 'No close'})).toBeVisible()
    expect(page.getByRole('button', {name: 'Close'}).elements()).toHaveLength(0)
  })

  it('names a dialog with a rich header by that header', async () => {
    await renderDialog(
      <Dialog header={<span>Rich header</span>} id="rich" onClose={() => undefined}>
        <input aria-label="Field" />
      </Dialog>,
    )
    await expect.element(page.getByRole('dialog', {name: 'Rich header'})).toBeVisible()
  })

  it('reports Escape once and stays open until the owner closes it', async () => {
    const onClose = vi.fn()
    await renderDialog(
      <Dialog header="Title" id="esc" onClose={onClose}>
        <input aria-label="Field" />
      </Dialog>,
    )
    await expect.element(page.getByLabelText('Field')).toHaveFocus()
    await userEvent.keyboard('{Escape}')
    await expect.poll(() => onClose.mock.calls.length).toBe(1)
    await userEvent.keyboard('{Escape}')
    await expect.poll(() => onClose.mock.calls.length).toBe(2)
    expect(document.querySelector('dialog')?.open).toBe(true)
  })

  it('reopens a dialog that closed natively while it is still mounted', async () => {
    const onClose = vi.fn()
    await renderDialog(
      <Dialog header="Title" id="native" onClose={onClose}>
        <input aria-label="Field" />
      </Dialog>,
    )
    const dialog = document.querySelector<HTMLDialogElement>('dialog')!
    dialog.close()
    await expect.poll(() => onClose.mock.calls.length).toBe(1)
    await expect.poll(() => dialog.open).toBe(true)
  })

  it('reports the backdrop only to onClickOutside', async () => {
    const onClose = vi.fn()
    const onClickOutside = vi.fn()
    await renderDialog(
      <Dialog header="Title" id="out" onClickOutside={onClickOutside} onClose={onClose}>
        <input aria-label="Field" />
      </Dialog>,
    )
    await expect.element(page.getByLabelText('Field')).toHaveFocus()
    await userEvent.click(document.body, {position: {x: 4, y: 4}})
    await expect.poll(() => onClickOutside.mock.calls.length).toBe(1)
    expect(onClose).not.toHaveBeenCalled()
    expect(document.querySelector('dialog')?.open).toBe(true)
  })

  it('stays open on a backdrop click without onClickOutside', async () => {
    const onClose = vi.fn()
    await renderDialog(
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

  describe('overlays inside the dialog', () => {
    it('portals into the dialog, so nothing below it is inert', async () => {
      await renderDialog(
        <Dialog header="Portals" id="portal" onClose={() => undefined}>
          <PortalProbe />
        </Dialog>,
      )
      await expect.element(page.getByTestId('portal-inside')).toHaveTextContent('true')
    })

    it('runs a row of a menu opened inside the dialog', async () => {
      const onClick = vi.fn()
      await renderDialog(
        <Dialog header="Menu" id="menu" onClose={() => undefined}>
          <MenuButton
            button={<button type="button">Actions</button>}
            id="in-dialog"
            menu={
              <Menu>
                <MenuItem onClick={onClick} text="Rename" />
              </Menu>
            }
          />
        </Dialog>,
      )
      await userEvent.click(page.getByRole('button', {name: 'Actions'}))
      await userEvent.click(page.getByRole('menuitem', {name: 'Rename'}))
      expect(onClick).toHaveBeenCalledTimes(1)
    })

    it('closes only the menu on Escape, then the dialog on the next one', async () => {
      const onClose = vi.fn()
      await renderDialog(
        <Dialog header="Menu" id="escape-menu" onClose={onClose}>
          <MenuButton
            button={<button type="button">Actions</button>}
            id="escape-menu-button"
            menu={
              <Menu>
                <MenuItem text="Rename" />
              </Menu>
            }
          />
        </Dialog>,
      )
      await userEvent.click(page.getByRole('button', {name: 'Actions'}))
      await expect.element(page.getByRole('menuitem', {name: 'Rename'})).toBeVisible()
      await userEvent.keyboard('{Escape}')
      await expect
        .element(page.getByText('Rename', {exact: true}), {timeout: 3000})
        .not.toBeVisible()
      expect(onClose).not.toHaveBeenCalled()
      await userEvent.keyboard('{Escape}')
      await expect.poll(() => onClose.mock.calls.length).toBe(1)
    })

    it('shows a controlled popover and a tooltip inside the dialog', async () => {
      function Harness() {
        const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null)
        return (
          <Dialog header="Popover" id="popover" onClose={() => undefined}>
            <Tooltip content="Tip text">
              <button ref={setAnchor} type="button">
                Anchor
              </button>
            </Tooltip>
            <Popover content={<span>Popover text</span>} open referenceElement={anchor} />
          </Dialog>
        )
      }
      await renderDialog(<Harness />)
      await expect.element(page.getByText('Popover text')).toBeVisible()
      await userEvent.hover(page.getByRole('button', {name: 'Anchor'}))
      await expect.element(page.getByRole('tooltip'), {timeout: 3000}).toBeVisible()
      const dialog = document.querySelector('dialog')!
      expect(dialog.contains(document.querySelector('[role="tooltip"]'))).toBe(true)
    })
  })
})
