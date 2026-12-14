// Browser test setup - runs in a real browser, so no need for
// IntersectionObserver/ResizeObserver/matchMedia mocks.

// oxlint-disable-next-line no-unassigned-import
import './preferences'
// Studio UI stack eval (Astryx arm): the cascade layer order, before any stylesheet names a layer
import '@repo/stylex/layers.css'
// The studio's own static styles: the `.css.ts` modules under test resolve to class names, and
// `@repo/pandacss` (vitest.browser.config.mts) fills this stylesheet with their CSS — the
// counterpart of the `sanity/bundle.css` import the built entry chunks carry, loaded first like it.
import '@repo/pandacss/panda.css'
// Both @sanity/ui generations ship their static styles as stylesheets consumers import
// themselves; load both for test files that do not import the `sanity` entry point, which
// would otherwise render `ui5` components without the v5 stylesheet. Same order as the studio
// entry point (`src/_exports/index.ts`) and the Storybook preview — `ui5` first, then
// `@sanity/ui` — so the cascade Chromatic archives is the one production renders where the
// two stylesheets overlap (resets, tokens, `prefers-reduced-motion` rules).
import 'ui5/styles.css'
import '@sanity/ui/styles.css'
// Studio UI stack eval (Astryx arm): what the `sanity` entry point imports next to the two
// stylesheets above. Astryx's prebuilt component styles (cascade layer `astryx-base`; the theme
// tokens join `astryx-theme` when a `<Theme>` mounts) and the shared theme's self-hosted fonts.
// Astryx's global `reset.css` stays out until `ui5` leaves, as in the studio.
import '@astryxdesign/core/astryx.css'
import '@fontsource-variable/inter/index.css'
import '@fontsource/ibm-plex-mono/400.css'
import '@fontsource/ibm-plex-mono/500.css'
import '@fontsource/ibm-plex-mono/600.css'
import '@fontsource/ibm-plex-mono/700.css'
// Fail any test during which react-dom reports a prop leaking onto a DOM element (see the module
// for the matched diagnostics). Installed before the console overrides below so those wrap it.
// oxlint-disable-next-line no-unassigned-import
import '@repo/test-config/vitest/failOnReactDomPropWarnings'

import {afterEach, beforeEach} from 'vitest'
import {cleanup} from 'vitest-browser-react'
import {page, server, userEvent} from 'vitest/browser'

import {parkPointer, releaseFloatingUiSnapLock, removePointerPark} from '../browser/testHelpers'

// Keep this in sync with the `browser.viewport` default in
// vitest.browser.config.mts. Tests that call `page.viewport(...)` (e.g. toolbar
// collapse tests) mutate it for the whole iframe, so reset between tests.
const DEFAULT_VIEWPORT = {width: 1280, height: 900}

// Pointer park lifecycle (the whole of it; `settleChromaticEndState` reuses
// the same element and `testHelpers.ts` documents the element itself):
//
//   beforeEach  mount the park, move the real pointer onto it
//   test        park stays mounted; a settle step hovers it again at the end
//   archive     Chromatic's afterEach captures with the park in the DOM
//   afterEach   cleanup() → release snap observer → restore the viewport →
//               parkPointer() (pointer back in the default corner) →
//               removePointerPark()
//
// Park the real pointer on the transparent park element in the bottom-right
// corner of the (default) viewport right before each test renders anything,
// and leave the park mounted (topmost, 4×4) until `afterEach`. Chromium
// dispatches `mouseover` to content that appears under a stationary pointer,
// so with the pointer over bare `body` a control rendered at that coordinate
// would start out `:hover`ed and could open its tooltip mid-test; with the
// park in place the hit test at that coordinate keeps resolving to the park.
// In a fresh page the pointer sits at Chromium's default top-left position
// (over the harness's first control) until this moves it; after a previous
// test `afterEach` has already left it in this corner, but over bare `body`,
// so the park has to be mounted again before the test renders.
beforeEach(async () => {
  await parkPointer()
})

// Playwright's Firefox driver sends a drag's `dragover` and `drop` without a pointer id, so
// Firefox records them for pointer 0, while every other mouse event the driver sends is a pointer
// of its own. Firefox keeps a hovering pointer at its last position and dispatches pointer
// boundary events there after each layout change, so after a real drag pointer 0 stays at the
// drop point, and every later test file on the same page gets `pointerover` and `:hover` on
// whatever renders there while the mouse rests on the park. Only drag events move pointer 0, so
// a test that started a real drag ends with one more drag, onto the park.
let firefoxDragPointerOffPark = false
if (server.browser === 'firefox') {
  window.addEventListener(
    'dragstart',
    (event) => {
      if (event.isTrusted) firefoxDragPointerOffPark = true
    },
    true,
  )
}

async function dragFirefoxDragPointerOntoPark(park: HTMLElement): Promise<void> {
  const handle = window.document.createElement('div')
  handle.draggable = true
  handle.style.cssText =
    'position:fixed;right:40px;bottom:8px;width:16px;height:16px;z-index:2147483647'
  window.document.body.appendChild(handle)
  try {
    await userEvent.dragAndDrop(page.elementLocator(handle), page.elementLocator(park))
  } finally {
    handle.remove()
    firefoxDragPointerOffPark = false
  }
}

// Unmount any rendered component trees between tests. Without this, each
// test's render() stacks another tree in the DOM, so locators like
// getByTestId('field-body') resolve ambiguously (or to a stale tree) in
// later tests within the same file.
//
// With `sequence.hooks: 'list'` this runs after the Chromatic plugin's
// afterEach has archived the end state, so the pointer park element mounted
// by `beforeEach` (and hovered again by `settleChromaticEndState`) is still
// present in the archive (it is transparent) and only removed here. The
// Floating UI snap observer is released here for the same reason: it must
// keep rounding offsets until the archive is taken, and must not outlive the
// test.
//
// Order matters for the pointer: restore the viewport first, then park the
// pointer once more on the (still mounted) park, now back in the default
// viewport's corner, and only then remove the park. A test that reduced the
// viewport (the 350×500 toolbar tests) otherwise leaves the real pointer at
// its reduced-viewport corner, and a test that ended on a click leaves it
// there — so where the pointer rests between tests would depend on the
// previous test. Nothing is mounted at this point (`cleanup()` ran), so the
// move can only hit `body` and the park.
afterEach(async () => {
  await cleanup()
  releaseFloatingUiSnapLock()
  await page.viewport(DEFAULT_VIEWPORT.width, DEFAULT_VIEWPORT.height)
  const park = await parkPointer()
  if (firefoxDragPointerOffPark) await dragFirefoxDragPointerOntoPark(park)
  removePointerPark()
})

// Suppress noisy warnings in test output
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
