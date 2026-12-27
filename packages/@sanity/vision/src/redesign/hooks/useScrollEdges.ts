import {useLayoutEffect, useState} from 'react'

interface ScrollEdgesState {
  /** The scroller the edges were measured for, so they do not outlive that element */
  element: HTMLElement
  start: boolean
  end: boolean
}

export interface ScrollEdges {
  /** Content is scrolled out of view before the start edge */
  start: boolean
  /** Content is scrolled out of view past the end edge */
  end: boolean
  /** Pass to the `ref` of the sideways scroller */
  setScroller: (element: HTMLElement | null) => void
}

/** A sub-pixel remainder is rounding, not content that is out of view */
const TOLERANCE = 1

/**
 * Whether a sideways scroller has content out of view before its start or past its end, so the
 * edge can fade to hint that it scrolls. It is measured again when the scroller or its children
 * resize, when children are added or removed, and on every scroll.
 */
export function useScrollEdges(): ScrollEdges {
  const [element, setElement] = useState<HTMLElement | null>(null)
  const [state, setState] = useState<ScrollEdgesState | null>(null)

  useLayoutEffect(() => {
    if (!element) return undefined
    const measure = () => {
      const start = element.scrollLeft > TOLERANCE
      const end = element.scrollLeft + element.clientWidth < element.scrollWidth - TOLERANCE
      setState((current) =>
        current && current.element === element && current.start === start && current.end === end
          ? current
          : {element, start, end},
      )
    }
    const resizeObserver = new ResizeObserver(measure)
    const observeChildren = () => {
      resizeObserver.disconnect()
      resizeObserver.observe(element)
      for (const child of element.children) resizeObserver.observe(child)
      measure()
    }
    const mutationObserver = new MutationObserver(observeChildren)
    mutationObserver.observe(element, {childList: true})
    element.addEventListener('scroll', measure, {passive: true})
    observeChildren()
    return () => {
      element.removeEventListener('scroll', measure)
      resizeObserver.disconnect()
      mutationObserver.disconnect()
    }
  }, [element])

  const current = state && state.element === element ? state : null
  return {start: current?.start ?? false, end: current?.end ?? false, setScroller: setElement}
}
