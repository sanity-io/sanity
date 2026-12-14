import {useEffect, useState} from 'react'

export interface ElementRectValue {
  height: number
  width: number
  x: number
  y: number
}

export interface ElementSize {
  content: ElementRectValue
  border: ElementRectValue
}

type Listener = (size: ElementSize) => void

const listeners = new Map<Element, Set<Listener>>()
const lastSizes = new Map<Element, ElementSize>()
let observer: ResizeObserver | undefined

function toSize(entry: ResizeObserverEntry): ElementSize {
  const content = entry.contentRect
  const [box] = entry.borderBoxSize
  return {
    content: {height: content.height, width: content.width, x: content.x, y: content.y},
    border: {
      height: box ? box.blockSize : entry.target.getBoundingClientRect().height,
      width: box ? box.inlineSize : entry.target.getBoundingClientRect().width,
      x: content.x,
      y: content.y,
    },
  }
}

/** One observer serves every `useElementSize()`; an element is observed while someone listens. */
function observe(element: Element, listener: Listener): () => void {
  observer ??= new ResizeObserver((entries) => {
    for (const entry of entries) {
      const size = toSize(entry)
      lastSizes.set(entry.target, size)
      for (const listen of listeners.get(entry.target) ?? []) listen(size)
    }
  })
  let set = listeners.get(element)
  if (!set) {
    set = new Set()
    listeners.set(element, set)
    observer.observe(element)
  }
  set.add(listener)
  return () => {
    set.delete(listener)
    if (set.size === 0) {
      listeners.delete(element)
      lastSizes.delete(element)
      observer?.unobserve(element)
    }
  }
}

/**
 * The size of an element, or `null` until it has been measured. `border` is its border box and
 * `content` its content box. It follows the element when it resizes.
 */
export function useElementSize(element: HTMLElement | null): ElementSize | null {
  const [measured, setMeasured] = useState<{element: HTMLElement; size: ElementSize} | null>(null)

  useEffect(() => {
    if (!element) return undefined
    return observe(element, (size) => setMeasured({element, size}))
  }, [element])

  return measured && measured.element === element ? measured.size : null
}

/** The size and position of an element, `null` until it has been measured. */
export function useElementRect(element: HTMLElement | null): ElementRectValue | null {
  return useElementSize(element)?.border ?? null
}
