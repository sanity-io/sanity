// Loaded before Sanity Studio by `olderBrowsers()` in olderBrowsers.ts. Each polyfill checks for
// the native API first, so browsers that have it run none of this code.

// Firefox before 125
// oxlint-disable-next-line import/no-unassigned-import -- a polyfill installs itself
import '@formatjs/intl-segmenter/polyfill.js'
// Firefox before 142 and Safari before 26
// oxlint-disable-next-line import/no-unassigned-import -- a polyfill installs itself
import 'urlpattern-polyfill'

// Firefox before 124 and Safari before 17.4
if (typeof AbortSignal.any !== 'function') {
  AbortSignal.any = function any(signals: AbortSignal[]): AbortSignal {
    const controller = new AbortController()
    const aborted = signals.find((signal) => signal.aborted)
    if (aborted) {
      controller.abort(aborted.reason)
      return controller.signal
    }
    for (const signal of signals) {
      signal.addEventListener('abort', () => controller.abort(signal.reason), {
        once: true,
        signal: controller.signal,
      })
    }
    return controller.signal
  }
}
