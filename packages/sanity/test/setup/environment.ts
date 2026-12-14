// oxlint-disable-next-line no-unassigned-import
import 'blob-polyfill'
// oxlint-disable-next-line no-unassigned-import
import './clipboardItemPolyfill'
// oxlint-disable-next-line no-unassigned-import
import './dialogPolyfill'
// oxlint-disable-next-line no-unassigned-import
import './preferences'
// oxlint-disable-next-line no-unassigned-import
import '@testing-library/jest-dom/vitest'
// Fail any test during which react-dom reports a prop leaking onto a DOM element (see the module
// for the matched diagnostics). Installed before the console overrides below so those wrap it.
// oxlint-disable-next-line no-unassigned-import
import '@repo/test-config/vitest/failOnReactDomPropWarnings'

import {cleanup} from '@testing-library/react'
import {afterEach, beforeEach, expect, vi} from 'vitest'

import {toMatchEmissions} from '../matchers/toMatchEmissions'

expect.extend({
  toMatchEmissions,
})

afterEach(async () => {
  cleanup()
  // The default plugins' providers preload their lazy components with fire-and-forget `import()`
  // calls, and a chunk a test never rendered may still be loading when the test ends. Let those
  // imports finish before Vitest tears the environment down; otherwise it rejects them with an
  // `EnvironmentTeardownError` that counts as an unhandled error even though every test passed.
  await vi.dynamicImportSettled()
})
;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

// jsdom lays nothing out, so Floating UI's `hide` middleware reads all-zero rects and reports
// every reference element as fully clipped, and `@sanity/ui` renders its *open* popovers with
// the `hidden` attribute (`data-placement` is what its floating cards carry). From jsdom 31 the
// UA stylesheet's `[hidden] {display: none}` also decides what can take focus, so nothing inside
// an open popover could be focused or typed into. Override the attribute for those cards; the
// closed ones stay hidden by the inline `display: none !important` that `<Activity>` sets. A few
// files in this project run in the `node` environment (`@vitest-environment node`), where there
// is no document to style.
if (typeof document !== 'undefined') {
  const floatingCardStyles = document.createElement('style')
  floatingCardStyles.textContent = '[data-placement][hidden] { display: flex; }'
  document.head.append(floatingCardStyles)
}

// jsdom has no Popover API, which the `@sanity/ui` 5 components (the Toaster, and the overlays
// built on it) call. Track which elements are open so `:popover-open`, which jsdom's selector
// engine rejects, still answers.
if (typeof HTMLElement !== 'undefined' && !('showPopover' in HTMLElement.prototype)) {
  const openPopovers = new WeakSet<Element>()
  Object.assign(HTMLElement.prototype, {
    showPopover(this: HTMLElement) {
      openPopovers.add(this)
    },
    hidePopover(this: HTMLElement) {
      openPopovers.delete(this)
    },
    togglePopover(this: HTMLElement, force?: boolean) {
      const open = force ?? !openPopovers.has(this)
      if (open) openPopovers.add(this)
      else openPopovers.delete(this)
      return open
    },
  })
  const matches = Element.prototype.matches
  Object.assign(Element.prototype, {
    matches(this: Element, selectors: string) {
      return selectors === ':popover-open' ? openPopovers.has(this) : matches.call(this, selectors)
    },
  })
}

// get rid of context warning
const warn = console.warn
const error = console.error
;(globalThis as any).console = {
  ...(globalThis as any).console,
  warn: (...args: any[]) => {
    if (!/No context provided/.test(args[0])) {
      warn(...args)
    }
  },
  error: (...args: any[]) => {
    if (!/flushSync/.test(args[0])) {
      error(...args)
    }
  },
}

// IntersectionObserver isn't available in the test browser environment
class MockIntersectionObserver {
  observe(): void {
    // no-op
  }
  unobserve(): void {
    // no-op
  }
  disconnect(): void {
    // no-op
  }
  takeRecords(): any[] {
    return []
  }
}

;(globalThis as any).IntersectionObserver = MockIntersectionObserver

// ResizeObserver isn't available in the test browser environment
class MockResizeObserver {
  observe(): void {
    // no-op
  }
  unobserve(): void {
    // no-op
  }
  disconnect(): void {
    // no-op
  }
}
;(globalThis as any).ResizeObserver = MockResizeObserver

// Tests must never open a real socket. Rendering anything that subscribes to the presence store
// makes `@sanity/bifur-client` connect to the mock client's project, and it defers closing a
// socket that is still connecting until the handshake settles, so the socket outlives the test.
// When it then opens, Node's WebSocket dispatches jsdom's global `Event` on itself and throws an
// uncaught `ERR_INVALID_ARG_TYPE` that fails the run. This one stays `CONNECTING` forever.
class MockWebSocket extends EventTarget {
  static CONNECTING = 0
  static OPEN = 1
  static CLOSING = 2
  static CLOSED = 3
  CONNECTING = 0
  OPEN = 1
  CLOSING = 2
  CLOSED = 3
  readyState = 0
  url: string
  onopen = null
  onclose = null
  onerror = null
  onmessage = null
  constructor(url: string | URL) {
    super()
    this.url = String(url)
  }
  send(): void {
    // no-op
  }
  close(): void {
    this.readyState = this.CLOSED
  }
}
;(globalThis as any).WebSocket = MockWebSocket
;(globalThis as any).matchMedia = vi.fn().mockImplementation((query) => ({
  matches: false,
  media: query,
  onchange: null,
  addListener: vi.fn(), // deprecated
  removeListener: vi.fn(), // deprecated
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
  dispatchEvent: vi.fn(),
}))

// Resets the matchMedia mock
beforeEach(() => {
  ;(globalThis as any).matchMedia = vi.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(), // deprecated
    removeListener: vi.fn(), // deprecated
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }))
})
