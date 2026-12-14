/**
 * Code that runs in the studio page. Every function here is serialised by Playwright, so it may
 * only use its arguments and browser globals.
 */
import {type Rect} from '../diff/mask'
import {type StyleSample} from '../theme/conformance'

export interface InitOptions {
  seed: number
  scheme: 'light' | 'dark'
}

/** Installed before any studio script runs. */
export function determinismInit({seed, scheme}: InitOptions): void {
  // tsx compiles with keepNames, which wraps named functions in `__name(…)`
  ;(globalThis as {__name?: unknown}).__name = (fn: unknown) => fn

  let state = seed >>> 0
  Math.random = () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }

  try {
    localStorage.setItem('sanityStudio:ui:colorScheme', scheme)
  } catch {
    // Storage may be unavailable on about:blank
  }

  const css = `*,*::before,*::after{transition-duration:0s!important;transition-delay:0s!important;animation-duration:0s!important;animation-delay:0s!important;animation-iteration-count:1!important;caret-color:transparent!important;scroll-behavior:auto!important}`
  const install = () => {
    if (document.getElementById('ui-eval-determinism')) return
    const style = document.createElement('style')
    style.id = 'ui-eval-determinism'
    style.textContent = css
    document.head.appendChild(style)
  }
  if (document.head) install()
  else document.addEventListener('DOMContentLoaded', install, {once: true})
}

/** Resolves once the DOM has not changed for `quietMs`, or after `timeoutMs`. */
export function waitForDomQuiet({
  quietMs,
  timeoutMs,
}: {
  quietMs: number
  timeoutMs: number
}): Promise<{quiet: boolean; waitedMs: number}> {
  return new Promise((resolve) => {
    const start = performance.now()
    let last = start
    const observer = new MutationObserver(() => {
      last = performance.now()
    })
    observer.observe(document, {
      subtree: true,
      childList: true,
      attributes: true,
      characterData: true,
    })
    const check = () => {
      const now = performance.now()
      if (now - last >= quietMs || now - start >= timeoutMs) {
        observer.disconnect()
        resolve({quiet: now - last >= quietMs, waitedMs: Math.round(now - start)})
        return
      }
      setTimeout(check, 50)
    }
    setTimeout(check, 50)
  })
}

/** Round Floating UI placement to whole pixels (as `test/browser/testHelpers.ts` does). */
export function snapFloatingUi(): number {
  const roundPx = (value: string) =>
    value.replace(/(-?\d+\.?\d*)px/g, (token) => `${Math.round(Number.parseFloat(token))}px`)
  const anchors = document.querySelectorAll<HTMLElement>(
    '[data-ui="Popover"], [data-ui="Tooltip"], [role="menu"], [role="listbox"], [role="dialog"], [data-testid="popover-edit-dialog"]',
  )
  const snapped = new Set<HTMLElement>()
  for (const anchor of anchors) {
    let node: HTMLElement | null = anchor
    for (let depth = 0; depth < 12 && node; depth++, node = node.parentElement) {
      if (snapped.has(node)) break
      const {transform, top, left, translate} = node.style
      const hasTransform = Boolean(transform) && transform !== 'none'
      if (!hasTransform && !top && !left && !translate) continue
      snapped.add(node)
      if (hasTransform) node.style.transform = roundPx(transform)
      if (translate) node.style.translate = roundPx(translate)
      if (top) node.style.top = roundPx(top)
      if (left) node.style.left = roundPx(left)
      break
    }
  }
  return snapped.size
}

export interface PageSnapshot {
  /** Line boxes of visible text and form-control values, in CSS pixels, clipped to the viewport. */
  textRects: Rect[]
  /** Visible text in document order, used to tell content drift from rendering changes. */
  text: string
  /** Boxes of the manifest's volatile elements (live data such as presence), masked like text. */
  volatileRects: Rect[]
  styleSamples: StyleSample[]
  counts: {elements: number; textRects: number; candidates: number}
}

/** Text boxes for masking, visible text, and computed-style samples for theme conformance. */
export function collectSnapshot({
  maxSamples,
  volatile,
}: {
  maxSamples: number
  volatile: string[]
}): PageSnapshot {
  const vw = window.innerWidth
  const vh = window.innerHeight
  const visible = (el: Element) =>
    el.checkVisibility({
      opacityProperty: true,
      visibilityProperty: true,
      contentVisibilityAuto: true,
    })
  const clip = (rect: DOMRect): [number, number, number, number] | null => {
    const x = Math.max(0, rect.left)
    const y = Math.max(0, rect.top)
    const right = Math.min(vw, rect.right)
    const bottom = Math.min(vh, rect.bottom)
    if (right - x < 1 || bottom - y < 1) return null
    return [Math.floor(x), Math.floor(y), Math.ceil(right - x), Math.ceil(bottom - y)]
  }

  const textRects: [number, number, number, number][] = []
  const textParts: string[] = []
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  const range = document.createRange()
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const value = node.nodeValue ?? ''
    if (!value.trim()) continue
    const parent = node.parentElement
    if (!parent || !visible(parent)) continue
    if (parent.closest('script, style, noscript, template')) continue
    range.selectNodeContents(node)
    let shown = false
    for (const rect of range.getClientRects()) {
      const clipped = clip(rect)
      if (clipped) {
        textRects.push(clipped)
        shown = true
      }
    }
    if (shown) textParts.push(value.trim())
  }
  for (const control of document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
    'input:not([type=checkbox]):not([type=radio]):not([type=hidden]):not([type=range]):not([type=color]), textarea, select',
  )) {
    if (!visible(control)) continue
    const value = 'value' in control ? control.value : ''
    const placeholder = control.getAttribute('placeholder') ?? ''
    if (!value && !placeholder) continue
    const clipped = clip(control.getBoundingClientRect())
    if (clipped) {
      textRects.push(clipped)
      textParts.push(value || placeholder)
    }
  }

  const interesting =
    'button, a[href], input, textarea, select, label, h1, h2, h3, h4, h5, h6, nav, header, [role], [data-testid], [data-ui]'
  const candidates: Element[] = []
  for (const el of document.body.querySelectorAll('*')) {
    if (el.closest('svg') && el.tagName.toLowerCase() !== 'svg') continue
    const rect = el.getBoundingClientRect()
    if (rect.width < 4 || rect.height < 4) continue
    if (rect.bottom <= 0 || rect.right <= 0 || rect.top >= vh || rect.left >= vw) continue
    const ownText = [...el.childNodes].some(
      (child) => child.nodeType === Node.TEXT_NODE && (child.nodeValue ?? '').trim(),
    )
    if (!ownText && !el.matches(interesting)) continue
    if (!visible(el)) continue
    candidates.push(el)
  }
  const step = candidates.length > maxSamples ? candidates.length / maxSamples : 1
  const picked: Element[] = []
  for (let i = 0; i < candidates.length && picked.length < maxSamples; i += step) {
    picked.push(candidates[Math.floor(i)])
  }

  const describe = (el: Element) => {
    const testId = el.getAttribute('data-testid')
    const ui = el.getAttribute('data-ui')
    const role = el.getAttribute('role')
    let label = el.tagName.toLowerCase()
    if (testId) label += `[data-testid="${testId}"]`
    else if (ui) label += `[data-ui="${ui}"]`
    else if (role) label += `[role="${role}"]`
    return label
  }
  const styleSamples: StyleSample[] = picked.map((el) => {
    const style = getComputedStyle(el)
    const sides = ['Top', 'Right', 'Bottom', 'Left'] as const
    const borderSide = sides.find(
      (side) =>
        Number.parseFloat(style.getPropertyValue(`border-${side.toLowerCase()}-width`)) > 0 &&
        style.getPropertyValue(`border-${side.toLowerCase()}-style`) !== 'none',
    )
    return {
      el: describe(el),
      color: style.color,
      backgroundColor: style.backgroundColor,
      borderColor: borderSide
        ? style.getPropertyValue(`border-${borderSide.toLowerCase()}-color`)
        : null,
      borderRadius: style.borderTopLeftRadius,
      fontFamily: style.fontFamily,
      fontSize: style.fontSize,
      padding: [style.paddingTop, style.paddingRight, style.paddingBottom, style.paddingLeft],
      gap: style.rowGap,
    }
  })

  const volatileRects: [number, number, number, number][] = []
  for (const selector of volatile) {
    for (const el of document.querySelectorAll(selector)) {
      const clipped = visible(el) ? clip(el.getBoundingClientRect()) : null
      if (clipped) volatileRects.push(clipped)
    }
  }

  return {
    textRects,
    text: textParts.join('\n'),
    volatileRects,
    styleSamples,
    counts: {
      elements: document.body.getElementsByTagName('*').length,
      textRects: textRects.length,
      candidates: candidates.length,
    },
  }
}

export interface FocusStop {
  el: string
  text: string
  rect: [number, number, number, number] | null
  focusVisible: boolean
  inOverlay: boolean
}

export function describeActiveElement(): FocusStop | null {
  let el: Element | null = document.activeElement
  while (el?.shadowRoot?.activeElement) el = el.shadowRoot.activeElement
  if (!el || el === document.body || el === document.documentElement) return null
  const testId = el.getAttribute('data-testid')
  const role = el.getAttribute('role')
  const label = el.getAttribute('aria-label')
  let name = el.tagName.toLowerCase()
  if (testId) name += `[data-testid="${testId}"]`
  if (role) name += `[role="${role}"]`
  if (label) name += `[aria-label="${label}"]`
  const rect = el.getBoundingClientRect()
  return {
    el: name,
    text: (el.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 60),
    rect:
      rect.width > 0 && rect.height > 0
        ? [Math.round(rect.x), Math.round(rect.y), Math.round(rect.width), Math.round(rect.height)]
        : null,
    focusVisible: el.matches(':focus-visible'),
    inOverlay: Boolean(el.closest('[data-ui="Popover"], [role="dialog"], [role="menu"]')),
  }
}
