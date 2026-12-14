/**
 * jsdom has no `HTMLDialogElement.showModal()` or `.close()`, which `@sanity/ui` 5's `Dialog`
 * calls to open and close its native `<dialog>`. This opens the dialog by setting `open`, and
 * closing it fires `close`. A modal dialog is not made inert, and has no backdrop or top layer.
 */
if (typeof HTMLDialogElement !== 'undefined') {
  const prototype = HTMLDialogElement.prototype

  prototype.show ??= function show(this: HTMLDialogElement) {
    this.setAttribute('open', '')
  }

  prototype.showModal ??= function showModal(this: HTMLDialogElement) {
    this.setAttribute('open', '')
  }

  prototype.close ??= function close(this: HTMLDialogElement) {
    if (!this.hasAttribute('open')) return
    this.removeAttribute('open')
    this.dispatchEvent(new Event('close'))
  }
}
