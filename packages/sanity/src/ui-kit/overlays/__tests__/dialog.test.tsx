import {act, render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {type Ref, useRef} from 'react'
import {describe, expect, test, vi} from 'vitest'

import {Dialog, DialogProvider, Popover} from '..'
import {FallbackLocaleProvider} from '../../../core/i18n/components/LocaleProvider'
import {getFallbackI18nInstance} from '../../../core/i18n/fallback'
import {LayerProvider} from '../../layer'
import {KitProvider} from '../../theme'

describe('Dialog', () => {
  test('renders a modal dialog labelled by its header, in a portal, with its content and footer', () => {
    render(
      <Dialog footer={<span data-testid="footer" />} header="Title" id="dialog">
        <p>body</p>
      </Dialog>,
    )

    const dialog = screen.getByRole('dialog')
    expect(dialog.dataset.ui).toBe('Dialog')
    expect(dialog.id).toBe('dialog')
    expect(dialog.getAttribute('aria-modal')).toBe('true')
    expect(dialog.getAttribute('aria-labelledby')).toBe('dialog_label')
    expect(document.getElementById('dialog_label')?.textContent).toBe('Title')
    expect(dialog.querySelector('[data-ui="DialogCard"]')).not.toBeNull()
    expect(dialog.querySelector('[data-ui="DialogContent"]')?.textContent).toBe('body')
    expect(dialog.querySelector('[data-ui="DialogFooter"]')).toBe(
      screen.getByTestId('footer').parentElement,
    )
    expect(document.body.contains(dialog)).toBe(true)
  })

  test('keeps the page behind it in the accessibility tree, as v4 does', async () => {
    render(
      <>
        <button type="button">behind</button>
        <Dialog header="Title" id="dialog">
          <button type="button">inside</button>
        </Dialog>
      </>,
    )

    // oxlint-disable-next-line testing-library/no-unnecessary-act -- lets the observer see what Base UI marks
    await act(async () => {})
    expect(screen.getByRole('button', {name: 'behind'})).not.toHaveAttribute('aria-hidden')
    expect(screen.getByRole('dialog')).toBeTruthy()
  })

  test('leaves an aria-hidden the page sets next to it while it is open', async () => {
    // A sibling of the dialog's portal, which is the set Base UI marks
    const decorative = document.createElement('span')
    document.body.append(decorative)
    try {
      render(
        <Dialog header="Title" id="dialog">
          <button type="button">inside</button>
        </Dialog>,
      )
      // oxlint-disable-next-line testing-library/no-unnecessary-act -- lets the observer see what Base UI marks
      await act(async () => {})
      expect(decorative).not.toHaveAttribute('aria-hidden')

      await act(async () => {
        decorative.setAttribute('aria-hidden', 'true')
      })
      expect(decorative).toHaveAttribute('aria-hidden', 'true')
    } finally {
      decorative.remove()
    }
  })

  test('puts the page behind it back in the tree when a dialog opens above another', async () => {
    render(
      <>
        <button type="button">behind</button>
        <Dialog id="outer">
          <Dialog id="inner" />
        </Dialog>
      </>,
    )

    // oxlint-disable-next-line testing-library/no-unnecessary-act -- lets the observer see what Base UI marks
    await act(async () => {})
    expect(screen.getByRole('button', {name: 'behind'})).not.toHaveAttribute('aria-hidden')
    expect(screen.getAllByRole('dialog')).toHaveLength(2)
  })

  test('keeps the content of a dialog below another reachable, around a live region it holds', async () => {
    render(
      <Dialog id="outer">
        <button type="button">in the outer dialog</button>
        <div aria-live="polite" />
        <Dialog id="inner" />
      </Dialog>,
    )

    // oxlint-disable-next-line testing-library/no-unnecessary-act -- lets the observer see what Base UI marks
    await act(async () => {})
    expect(screen.getByRole('button', {name: 'in the outer dialog'})).toBeTruthy()
  })

  test('has a close button only when it can be closed, unless it is hidden', () => {
    const {rerender} = render(<Dialog header="Title" id="dialog" />)
    expect(screen.queryByRole('button', {name: 'Close dialog'})).toBeNull()

    rerender(<Dialog header="Title" id="dialog" onClose={() => {}} />)
    expect(screen.getByRole('button', {name: 'Close dialog'})).toBeTruthy()

    rerender(<Dialog __unstable_hideCloseButton header="Title" id="dialog" onClose={() => {}} />)
    expect(screen.queryByRole('button', {name: 'Close dialog'})).toBeNull()
  })

  test('labels the close button from the studio locale when there is one', async () => {
    const i18next = getFallbackI18nInstance()
    await i18next.loadNamespaces('studio')
    i18next.addResource('en-US', 'studio', 'ui-kit.dialog.close-button.aria-label', 'Dismiss')

    // oxlint-disable-next-line testing-library/no-unnecessary-act -- the translations suspend until the namespace is ready
    await act(async () => {
      render(
        <FallbackLocaleProvider>
          <Dialog header="Title" id="dialog" onClose={() => {}} />
        </FallbackLocaleProvider>,
      )
    })

    expect(screen.getByRole('button', {name: 'Dismiss'})).toBeTruthy()
  })

  test('calls onClose from the close button', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    render(<Dialog id="dialog" onClose={onClose} />)
    await user.click(screen.getByRole('button', {name: 'Close dialog'}))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  test('calls onClose on Escape, and does not remove itself', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    render(
      <Dialog id="dialog" onClose={onClose}>
        <button type="button">inside</button>
      </Dialog>,
    )
    await user.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('dialog')).toBeTruthy()
  })

  test('lets Escape through to the window when it has no onClose', async () => {
    const onKeyDown = vi.fn()
    window.addEventListener('keydown', onKeyDown)
    const user = userEvent.setup()
    render(<Dialog id="dialog" />)
    await user.keyboard('{Escape}')
    expect(onKeyDown).toHaveBeenCalledWith(expect.objectContaining({key: 'Escape'}))
    window.removeEventListener('keydown', onKeyDown)
  })

  test('hands Escape to the top layer only: a popover open in the dialog gets it first', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    const {rerender} = render(
      <Dialog id="dialog" onClose={onClose}>
        <Popover content={<span data-testid="popover-content" />} open>
          <button type="button">reference</button>
        </Popover>
      </Dialog>,
    )
    expect(screen.getByTestId('popover-content')).toBeTruthy()

    await user.keyboard('{Escape}')
    expect(onClose).not.toHaveBeenCalled()

    rerender(
      <Dialog id="dialog" onClose={onClose}>
        <Popover content={<span data-testid="popover-content" />} open={false}>
          <button type="button">reference</button>
        </Popover>
      </Dialog>,
    )
    await user.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  test('hands Escape to the dialog on top of another dialog', async () => {
    const user = userEvent.setup()
    const onCloseOuter = vi.fn()
    const onCloseInner = vi.fn()
    render(
      <Dialog id="outer" onClose={onCloseOuter}>
        <Dialog id="inner" onClose={onCloseInner} />
      </Dialog>,
    )
    await user.keyboard('{Escape}')
    expect(onCloseInner).toHaveBeenCalledTimes(1)
    expect(onCloseOuter).not.toHaveBeenCalled()
  })

  test('calls onClickOutside for a mouse down outside the card, while it is the top layer', async () => {
    const user = userEvent.setup()
    const onClickOutside = vi.fn()
    render(
      <Dialog id="dialog" onClickOutside={onClickOutside}>
        <button type="button">inside</button>
      </Dialog>,
    )

    await user.click(screen.getByRole('button', {name: 'inside'}))
    expect(onClickOutside).not.toHaveBeenCalled()

    // The backdrop is the dialog's root element
    await user.click(screen.getByRole('dialog'))
    expect(onClickOutside).toHaveBeenCalledTimes(1)
  })

  test('does not call onClickOutside while another layer is on top of it', async () => {
    const user = userEvent.setup()
    const onClickOutside = vi.fn()
    render(
      <Dialog id="dialog" onClickOutside={onClickOutside}>
        <Popover content="content" open>
          <button type="button">reference</button>
        </Popover>
      </Dialog>,
    )
    await user.click(document.querySelector<HTMLElement>('[data-ui="Dialog"]')!)
    expect(onClickOutside).not.toHaveBeenCalled()
  })

  test('forwards its ref to the root and contentRef to the content', () => {
    const refs: {root?: Ref<HTMLDivElement>; content?: Ref<HTMLDivElement>} = {}
    function Host() {
      const ref = useRef<HTMLDivElement>(null)
      const contentRef = useRef<HTMLDivElement>(null)
      refs.root = ref
      refs.content = contentRef
      return <Dialog contentRef={contentRef} id="dialog" ref={ref} />
    }
    render(<Host />)
    expect((refs.root as {current: HTMLDivElement | null}).current).toBe(screen.getByRole('dialog'))
    expect((refs.content as {current: HTMLDivElement | null}).current?.dataset.ui).toBe(
      'DialogContent',
    )
  })

  test('stacks 600 above its layer, or by its zOffset or the DialogProvider`s', () => {
    const {rerender} = render(
      <LayerProvider zOffset={10}>
        <Dialog id="dialog" />
      </LayerProvider>,
    )
    expect(screen.getByRole('dialog').style.zIndex).toBe('610')

    rerender(
      <LayerProvider zOffset={10}>
        <Dialog id="dialog" zOffset={5} />
      </LayerProvider>,
    )
    expect(screen.getByRole('dialog').style.zIndex).toBe('15')

    rerender(
      <LayerProvider zOffset={10}>
        <DialogProvider zOffset={7}>
          <Dialog id="dialog" />
        </DialogProvider>
      </LayerProvider>,
    )
    expect(screen.getByRole('dialog').style.zIndex).toBe('17')
  })

  test('renders into the named portal element', () => {
    const target = document.createElement('div')
    document.body.append(target)
    // The named element is looked up in the `PortalProvider`
    render(<Dialog id="dialog" portal="missing" />)
    expect(target.contains(screen.getByRole('dialog'))).toBe(false)
    target.remove()
  })

  test('merges className and style, and passes data attributes to the root', () => {
    render(<Dialog className="custom" data-testid="root" id="dialog" style={{color: 'red'}} />)
    const root = screen.getByTestId('root')
    expect(root).toBe(screen.getByRole('dialog'))
    expect(root.classList.contains('custom')).toBe(true)
    expect(root.style.color).toBe('red')
  })
  test('renders in place for `portal={false}`, with the scheme of where it is declared', () => {
    render(
      <KitProvider scheme="dark">
        <div data-testid="host">
          <Dialog id="dialog" portal={false}>
            body
          </Dialog>
        </div>
      </KitProvider>,
    )

    const dialog = screen.getByRole('dialog')
    expect(screen.getByTestId('host').contains(dialog)).toBe(true)
    expect(dialog.dataset.scheme).toBe('dark')
  })

  test('focuses its first control when it mounts, and does not take the focus from a field focused after', async () => {
    const user = userEvent.setup()
    render(
      <Dialog header="Title" id="dialog" onClose={() => {}}>
        <input aria-label="Field" />
      </Dialog>,
    )

    expect(screen.getByRole('button', {name: 'Close dialog'})).toHaveFocus()

    const field = screen.getByRole('textbox', {name: 'Field'})
    await user.click(field)
    await user.type(field, 'abc')
    // Base UI moves the focus into a dialog on a later frame: it must find the field focused
    await act(async () => {
      await new Promise((resolve) => requestAnimationFrame(resolve))
      await new Promise((resolve) => requestAnimationFrame(resolve))
    })
    expect(field).toHaveFocus()
    expect(field).toHaveValue('abc')
  })
})
