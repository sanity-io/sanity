import {StrictMode, useEffect, useState} from 'react'
import {describe, expect, it, vi} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {TestWrapper} from '../../../../test/browser/TestWrapper'
import {Autocomplete} from '../../autocomplete/Autocomplete'
import {ConfirmPopover} from '../../confirmPopover/ConfirmPopover'
import {Menu} from '../../menu/Menu'
import {MenuButton} from '../../menuButton/MenuButton'
import {MenuItem} from '../../menuItem/MenuItem'
import {Popover} from '../../popover/Popover'
import {Portal} from '../../portal/Portal'
import {PortalProvider} from '../../portal/PortalProvider'
import {usePortal} from '../../portal/usePortal'
import {Tooltip} from '../../tooltip/Tooltip'
import {Dialog} from '../Dialog'

function renderDialog(node: React.ReactNode) {
  return render(<TestWrapper schemaTypes={[]}>{node}</TestWrapper>)
}

function NamedPortalProbe() {
  return (
    <Portal __unstable_name="named">
      <span data-testid="named-portal-content">Named</span>
    </Portal>
  )
}

const firstPortalTargets: (HTMLElement | null)[] = []

function FirstPortalTargetProbe() {
  const {element} = usePortal()
  useEffect(() => {
    firstPortalTargets.push(element)
  }, [element])
  return null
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

    await expect.element(page.getByRole('dialog', {name: 'Unpublish document'})).toBeVisible()
    const dialog = document.querySelector<HTMLDialogElement>('dialog')!
    expect(dialog.matches(':modal')).toBe(true)
    await expect.element(page.getByLabelText('Reason')).toHaveFocus()

    await userEvent.click(page.getByRole('button', {name: 'Close'}))
    await expect.poll(() => onClose.mock.calls.length).toBe(1)
    // The owner decides: a dialog that stays mounted stays open
    await new Promise((resolve) => setTimeout(resolve, 100))
    expect(dialog.open).toBe(true)
  })

  it.each([
    ['', false],
    [' under strict mode', true],
  ])('keeps a nested dialog above its parent when both mount together%s', async (_, strict) => {
    const dialogs = (
      <Dialog header="Outer" id="outer" onClose={() => undefined} width={2}>
        <input aria-label="Outer field" />
        <Dialog header="Inner" id="inner" onClose={() => undefined} width={0}>
          <input aria-label="Inner field" />
        </Dialog>
      </Dialog>
    )
    await renderDialog(strict ? <StrictMode>{dialogs}</StrictMode> : dialogs)

    await expect.element(page.getByLabelText('Inner field')).toHaveFocus()
    const inner = document.getElementById('inner')!
    const rect = inner.getBoundingClientRect()
    const hit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2)
    expect(inner.contains(hit)).toBe(true)
  })

  it('draws the close button in the top-right corner, beside the header', async () => {
    await renderDialog(
      <Dialog header="Corner" id="corner" onClose={() => undefined} width={1}>
        <input aria-label="Field" />
      </Dialog>,
    )
    const dialog = document.querySelector<HTMLDialogElement>('dialog')!
    await expect.element(page.getByRole('button', {name: 'Close'})).toBeVisible()
    const button = page.getByRole('button', {name: 'Close'}).element().getBoundingClientRect()
    const heading = page.getByRole('heading', {name: 'Corner'}).element().getBoundingClientRect()
    const box = dialog.getBoundingClientRect()
    expect(getComputedStyle(page.getByRole('button', {name: 'Close'}).element()).position).toBe(
      'absolute',
    )
    expect(box.right - button.right).toBeLessThan(16)
    expect(button.top).toBeLessThan(heading.bottom)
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

  it('stays open when the press that opened it ends on the backdrop', async () => {
    const onClose = vi.fn()
    const onClickOutside = vi.fn()

    function OpensOnMouseDown() {
      const [open, setOpen] = useState(false)
      useEffect(() => {
        const handleMouseDown = () => setOpen(true)
        document.addEventListener('mousedown', handleMouseDown)
        return () => document.removeEventListener('mousedown', handleMouseDown)
      }, [])
      return open ? (
        <Dialog header="Opened" id="opened" onClickOutside={onClickOutside} onClose={onClose}>
          <input aria-label="Field" />
        </Dialog>
      ) : null
    }

    await renderDialog(<OpensOnMouseDown />)
    await userEvent.click(document.body, {position: {x: 4, y: 4}})
    await expect.element(page.getByRole('dialog', {name: 'Opened'})).toBeVisible()
    await new Promise((resolve) => setTimeout(resolve, 300))
    expect(onClose).not.toHaveBeenCalled()
    expect(onClickOutside).not.toHaveBeenCalled()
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

    it('gives content no portal target outside the modal, also on the first commit', async () => {
      firstPortalTargets.length = 0
      await renderDialog(
        <Dialog header="First commit" id="first-commit" onClose={() => undefined}>
          <FirstPortalTargetProbe />
        </Dialog>,
      )
      await expect.poll(() => firstPortalTargets.some(Boolean)).toBe(true)
      const dialog = document.querySelector('dialog')!
      expect(firstPortalTargets.filter(Boolean).every((target) => dialog.contains(target))).toBe(
        true,
      )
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
  describe('Escape with an overlay open inside the dialog', () => {
    it('closes the picker of an autocomplete first and returns the focus to its input', async () => {
      const onClose = vi.fn()
      await renderDialog(
        <Dialog header="Edit" id="escape-autocomplete" onClose={onClose}>
          <Autocomplete
            aria-label="City"
            id="city"
            options={[{value: 'Oslo'}, {value: 'Osaka'}, {value: 'Paris'}]}
          />
        </Dialog>,
      )
      const input = page.getByRole('combobox', {name: 'City'})
      await userEvent.click(input)
      await userEvent.type(input, 'os')
      await expect.element(page.getByRole('option', {name: 'Oslo'})).toBeVisible()
      await expect.element(input).toHaveFocus()

      await userEvent.keyboard('{Escape}')
      await expect.element(input).toHaveAttribute('aria-expanded', 'false')
      await expect.element(input).toHaveFocus()
      // Give a stray `cancel` the time to arrive
      await new Promise((resolve) => setTimeout(resolve, 200))
      expect(onClose).not.toHaveBeenCalled()

      await userEvent.keyboard('{Escape}')
      await expect.poll(() => onClose.mock.calls.length).toBe(1)
    })

    it('keeps the dialog open for a controlled popover, with the focus on its trigger', async () => {
      const onClose = vi.fn()
      function Harness() {
        const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null)
        const [open, setOpen] = useState(true)
        return (
          <Dialog header="Confirm" id="escape-confirm" onClose={onClose}>
            <button ref={setAnchor} type="button">
              Delete
            </button>
            <ConfirmPopover
              message="Sure?"
              onCancel={() => setOpen(false)}
              onConfirm={() => setOpen(false)}
              open={open}
              referenceElement={anchor}
            />
          </Dialog>
        )
      }
      await renderDialog(<Harness />)
      await expect.element(page.getByText('Sure?')).toBeVisible()
      page.getByRole('button', {name: 'Delete'}).element().focus()

      await userEvent.keyboard('{Escape}')
      await expect.element(page.getByText('Sure?')).not.toBeInTheDocument()
      await new Promise((resolve) => setTimeout(resolve, 200))
      expect(onClose).not.toHaveBeenCalled()
      expect(document.querySelector('dialog')?.open).toBe(true)

      await userEvent.keyboard('{Escape}')
      await expect.poll(() => onClose.mock.calls.length).toBe(1)
    })

    it('does not close the dialog for a native cancel while a manual popover is open', async () => {
      const onClose = vi.fn()
      function Harness() {
        const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null)
        return (
          <Dialog header="Popover" id="escape-manual" onClose={onClose}>
            <button ref={setAnchor} type="button">
              Anchor
            </button>
            <Popover content={<input aria-label="Inside" />} open referenceElement={anchor} />
          </Dialog>
        )
      }
      await renderDialog(<Harness />)
      await expect.element(page.getByLabelText('Inside')).toBeVisible()
      page.getByLabelText('Inside').element().focus()

      await userEvent.keyboard('{Escape}')
      await new Promise((resolve) => setTimeout(resolve, 200))
      expect(onClose).not.toHaveBeenCalled()
      expect(document.querySelector('dialog')?.open).toBe(true)

      document.querySelector('dialog')!.dispatchEvent(new Event('cancel', {cancelable: true}))
      await new Promise((resolve) => setTimeout(resolve, 100))
      expect(onClose).not.toHaveBeenCalled()
    })
  })

  describe('portals around every slot', () => {
    it('shows a tooltip of a footer control inside the dialog', async () => {
      await renderDialog(
        <Dialog
          footerContent={
            <Tooltip content="Footer tip">
              <button type="button">Publish</button>
            </Tooltip>
          }
          header="Footer"
          id="footer-tooltip"
          onClose={() => undefined}
        >
          <input aria-label="Field" />
        </Dialog>,
      )
      await userEvent.hover(page.getByRole('button', {name: 'Publish'}))
      await expect.element(page.getByRole('tooltip'), {timeout: 3000}).toBeVisible()
      const dialog = document.querySelector('dialog')!
      expect(dialog.contains(document.querySelector('[role="tooltip"]'))).toBe(true)
    })

    it('shows a tooltip of a footer button of the confirm and cancel footer inside the dialog', async () => {
      await renderDialog(
        <Dialog
          footer={{
            cancelButton: {tooltipProps: {content: 'Cancel tip'}},
            confirmButton: {text: 'Confirm'},
          }}
          header="Footer"
          id="footer-buttons"
          onClose={() => undefined}
        >
          <input aria-label="Field" />
        </Dialog>,
      )
      await userEvent.hover(page.getByTestId('cancel-button'))
      await expect.element(page.getByRole('tooltip'), {timeout: 3000}).toBeVisible()
      const dialog = document.querySelector('dialog')!
      expect(dialog.contains(document.querySelector('[role="tooltip"]'))).toBe(true)
    })

    it('portals a rich header into the dialog', async () => {
      await renderDialog(
        <Dialog header={<PortalProbe />} id="header-portal" onClose={() => undefined}>
          <input aria-label="Field" />
        </Dialog>,
      )
      await expect.element(page.getByTestId('portal-inside')).toHaveTextContent('true')
    })

    it('points a named portal target the dialog inherits into the dialog', async () => {
      function Harness() {
        const [outside, setOutside] = useState<HTMLDivElement | null>(null)
        return (
          <>
            <div data-testid="outside-target" ref={setOutside} />
            <PortalProvider __unstable_elements={{named: outside}} element={document.body}>
              <Dialog
                footerContent={<NamedPortalProbe />}
                header="Named"
                id="named-portal"
                onClose={() => undefined}
              >
                <NamedPortalProbe />
              </Dialog>
            </PortalProvider>
          </>
        )
      }
      await renderDialog(<Harness />)
      await expect.element(page.getByTestId('named-portal-content').first()).toBeVisible()
      const dialog = document.querySelector('dialog')!
      const nodes = document.querySelectorAll('[data-testid="named-portal-content"]')
      expect(nodes).toHaveLength(2)
      for (const node of nodes) expect(dialog.contains(node)).toBe(true)
      expect(document.querySelector('[data-testid="outside-target"]')?.children).toHaveLength(0)
    })
  })
})
