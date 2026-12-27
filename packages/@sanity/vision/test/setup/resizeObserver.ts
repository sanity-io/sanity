// jsdom has no `ResizeObserver`. Tests that need to report a size stub their own with
// `vi.stubGlobal`, which takes precedence over this one.
if (typeof globalThis.ResizeObserver === 'undefined') {
  globalThis.ResizeObserver = class ResizeObserver {
    observe(): void {}
    unobserve(): void {}
    disconnect(): void {}
  }
}
