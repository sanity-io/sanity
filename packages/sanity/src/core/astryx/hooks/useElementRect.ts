import {useEffect, useState} from 'react'

import {observeElement} from './useElementSize'

/** The position and size of an element's content box, in px. */
export interface ElementRect {
  x: number
  y: number
  width: number
  height: number
  top: number
  right: number
  bottom: number
  left: number
}

/**
 * The content rect of a DOM element, kept up to date with a `ResizeObserver`. `null` until the
 * element has been measured, and while `element` is `null`. v4 removed this hook, so the Studio
 * does not call it today; prefer `useElementSize`.
 *
 * @internal
 */
export function useElementRect(element: HTMLElement | null): ElementRect | null {
  // Each measurement is kept with the element it belongs to, so a new or removed element never
  // reads the previous one's rect
  const [measured, setMeasured] = useState<{element: HTMLElement; rect: ElementRect} | null>(null)

  useEffect(() => {
    if (!element) return undefined
    return observeElement(element, ({contentRect}) => {
      const rect = {
        x: contentRect.x,
        y: contentRect.y,
        width: contentRect.width,
        height: contentRect.height,
        top: contentRect.top,
        right: contentRect.right,
        bottom: contentRect.bottom,
        left: contentRect.left,
      }
      setMeasured({element, rect})
    })
  }, [element])

  return measured && measured.element === element ? measured.rect : null
}
