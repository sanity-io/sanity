/**
 * jsdom has no `HTMLDialogElement.showModal()` or `.close()`, which `@sanity/ui` 5's `Dialog`
 * calls to open and close its native `<dialog>`. This opens the dialog by setting `open`, and
 * closing it fires `close`. Escape asks the topmost modal dialog to close: it fires a cancelable
 * `cancel` first, as a browser does. A modal dialog is not made inert, and has no backdrop or top
 * layer.
 */
if (typeof HTMLDialogElement !== 'undefined') {
  const prototype = HTMLDialogElement.prototype

  prototype.show ??= function show(this: HTMLDialogElement) {
    this.setAttribute('open', '')
  }

  const modalDialogs = new Set<HTMLDialogElement>()

  prototype.showModal ??= function showModal(this: HTMLDialogElement) {
    this.setAttribute('open', '')
    modalDialogs.add(this)
  }

  prototype.close ??= function close(this: HTMLDialogElement) {
    if (!this.hasAttribute('open')) return
    this.removeAttribute('open')
    modalDialogs.delete(this)
    this.dispatchEvent(new Event('close'))
  }

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || event.defaultPrevented) return
    const dialog = [...modalDialogs].findLast((candidate) => candidate.hasAttribute('open'))
    if (!dialog) return
    const cancel = new Event('cancel', {cancelable: true})
    dialog.dispatchEvent(cancel)
    if (!cancel.defaultPrevented) dialog.close()
  })
}
