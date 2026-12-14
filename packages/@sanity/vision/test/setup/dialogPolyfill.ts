// jsdom implements `<dialog>` but not its methods. Astryx's `Dialog` and `AlertDialog` (Studio UI
// stack eval, Astryx arm) open with `showModal()` and close with `close()`, as Astryx's migration
// guide warns, so the jsdom suites get the subset of the behaviour they observe: the `open`
// attribute, `returnValue`, and the `close` and `cancel` events. Real browsers keep their own.
if (typeof HTMLDialogElement !== 'undefined' && !HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.show = function show(this: HTMLDialogElement) {
    this.setAttribute('open', '')
  }
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.setAttribute('open', '')
  }
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement, returnValue) {
    if (!this.hasAttribute('open')) return
    if (returnValue !== undefined) this.returnValue = returnValue
    this.removeAttribute('open')
    this.dispatchEvent(new Event('close'))
  }
  HTMLDialogElement.prototype.requestClose = function requestClose(this: HTMLDialogElement) {
    if (this.dispatchEvent(new Event('cancel', {cancelable: true}))) this.close()
  }
}
