// jsdom's `<dialog>` has no `showModal()` or `close()`. This stands in for the parts of a modal
// dialog the tests rely on, as a browser does them:
// - `showModal()` opens it and moves focus into it, and `close()` gives focus back to what had it
//   before, if focus is still in the dialog. The `close` event fires in a later task.
// - Escape closes the topmost open dialog once the key event is done, unless a handler cancelled
//   the key. The popover setup cancels it when it closes a popover, which is topmost then.
const FOCUSABLE = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'

const openDialogs: HTMLDialogElement[] = []
const previouslyFocused = new WeakMap<HTMLDialogElement, Element | null>()

function focusInto(dialog: HTMLDialogElement) {
  const target =
    dialog.querySelector<HTMLElement>('[autofocus]') ??
    dialog.querySelector<HTMLElement>(FOCUSABLE) ??
    dialog
  target.focus()
}

Object.defineProperties(HTMLDialogElement.prototype, {
  open: {
    configurable: true,
    get(this: HTMLDialogElement) {
      return this.hasAttribute('open')
    },
    set(this: HTMLDialogElement, value: boolean) {
      this.toggleAttribute('open', value)
    },
  },
  showModal: {
    configurable: true,
    writable: true,
    value(this: HTMLDialogElement) {
      if (this.open) return
      previouslyFocused.set(this, document.activeElement)
      this.setAttribute('open', '')
      openDialogs.push(this)
      focusInto(this)
    },
  },
  show: {
    configurable: true,
    writable: true,
    value(this: HTMLDialogElement) {
      if (this.open) return
      this.setAttribute('open', '')
    },
  },
  close: {
    configurable: true,
    writable: true,
    value(this: HTMLDialogElement) {
      if (!this.open) return
      this.removeAttribute('open')
      openDialogs.splice(openDialogs.indexOf(this), 1)
      const previous = previouslyFocused.get(this)
      previouslyFocused.delete(this)
      if (previous instanceof HTMLElement && this.contains(document.activeElement)) {
        previous.focus()
      }
      setTimeout(() => this.dispatchEvent(new Event('close')))
    },
  },
  requestClose: {
    configurable: true,
    writable: true,
    value(this: HTMLDialogElement) {
      if (!this.open) return
      if (this.dispatchEvent(new Event('cancel', {cancelable: true}))) this.close()
    },
  },
})

document.addEventListener(
  'keydown',
  (event) => {
    if (event.key !== 'Escape') return
    queueMicrotask(() => {
      if (event.defaultPrevented) return
      openDialogs.findLast((dialog) => dialog.isConnected)?.requestClose()
    })
  },
  true,
)
