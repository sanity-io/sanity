// Pop out: the Design options window in a window of its own, ported from the old Variants 2.0
// design studio (design-options/DesignOptions.tsx). Document Picture-in-Picture where the browser
// has it (Chromium: an always-on-top window you can move to another screen), otherwise a plain
// pop-up window. The React tree stays in the studio page and is portalled into the other window,
// so a switch there changes the studio at once, and the studio's styles are copied across and kept
// in step.

import {Card, PortalProvider} from '@sanity/ui'
import {type ReactNode, useEffect, useState} from 'react'
import {createPortal} from 'react-dom'

/** The text of a sheet's rules, or null when it cannot be read (cross-origin). */
function sheetText(sheet: CSSStyleSheet): string | null {
  try {
    return Array.from(sheet.cssRules)
      .map((rule) => rule.cssText)
      .join('\n')
  } catch {
    return null
  }
}

/**
 * Keep another document's styles in step with the studio's. Components inject their CSS the first
 * time they render, so a one-off copy at open time misses everything that renders later. This copies
 * new sheets, re-copies a sheet whose rule count changed, and runs on a timer and when `<head>`
 * changes. The root element's attributes (colour scheme, theme classes) are copied too.
 */
function startStyleSync(target: Document): () => void {
  const copies = new Map<CSSStyleSheet, {el: HTMLElement; rules: number}>()

  const sync = () => {
    for (const attr of Array.from(document.documentElement.attributes)) {
      if (target.documentElement.getAttribute(attr.name) !== attr.value) {
        target.documentElement.setAttribute(attr.name, attr.value)
      }
    }
    const sheets = [...Array.from(document.styleSheets), ...document.adoptedStyleSheets]
    for (const sheet of sheets) {
      const existing = copies.get(sheet)
      if (sheet.href) {
        if (!existing) {
          const link = target.createElement('link')
          link.rel = 'stylesheet'
          link.href = sheet.href
          target.head.append(link)
          copies.set(sheet, {el: link, rules: -1})
        }
        continue
      }
      let rules = 0
      try {
        rules = sheet.cssRules.length
      } catch {
        continue
      }
      if (existing && existing.rules === rules) continue
      const text = sheetText(sheet)
      if (text === null) continue
      if (existing) {
        existing.el.textContent = text
        existing.rules = rules
      } else {
        const style = target.createElement('style')
        style.textContent = text
        target.head.append(style)
        copies.set(sheet, {el: style, rules})
      }
    }
  }

  sync()
  const observer = new MutationObserver(sync)
  observer.observe(document.head, {childList: true, subtree: true, characterData: true})
  const timer = window.setInterval(sync, 500)
  return () => {
    observer.disconnect()
    window.clearInterval(timer)
  }
}

interface PipApi {
  requestWindow(options: {width: number; height: number}): Promise<Window>
}

/**
 * Open a window for the panel: Document Picture-in-Picture where the browser has it, otherwise a
 * pop-up. Browsers open either only from a click, so call this from a click handler.
 */
export async function openExternalWindow(size: {w: number; h: number}): Promise<Window | null> {
  const pip = (window as unknown as {documentPictureInPicture?: PipApi}).documentPictureInPicture
  let win: Window | null = null
  try {
    if (pip) win = await pip.requestWindow({width: size.w, height: size.h})
  } catch {
    win = null
  }
  // No Picture-in-Picture, or it was refused: a pop-up window instead.
  if (!win) win = window.open('', 'design-options', `popup,width=${size.w},height=${size.h}`)
  if (!win) return null
  win.document.title = 'Design options'
  win.document.body.style.margin = '0'
  return win
}

/** The other window's width, kept current, so the body can go icon-only when it is narrow. */
export function useWindowWidth(win: Window): number {
  const [width, setWidth] = useState(win.innerWidth)
  useEffect(() => {
    const onResize = () => setWidth(win.innerWidth)
    win.addEventListener('resize', onResize)
    return () => win.removeEventListener('resize', onResize)
  }, [win])
  return width
}

/**
 * Render children into another window. Closing that window (its own close button, or the studio
 * page unloading) calls `onBack`, which brings the panel back into the page.
 */
export function ExternalWindow(props: {win: Window; onBack: () => void; children: ReactNode}) {
  const {win, onBack, children} = props
  // Menus and popovers portal into the other window, not into the studio page.
  const [portal] = useState(() => {
    const el = win.document.createElement('div')
    el.setAttribute('data-portal', 'design-options')
    win.document.body.append(el)
    return el
  })
  useEffect(() => {
    const stopSync = startStyleSync(win.document)
    win.addEventListener('pagehide', onBack)
    return () => {
      stopSync()
      win.removeEventListener('pagehide', onBack)
    }
  }, [win, onBack])
  return createPortal(
    <PortalProvider element={portal}>
      <Card style={{display: 'flex', flexDirection: 'column', height: '100vh'}}>{children}</Card>
    </PortalProvider>,
    win.document.body,
  )
}
