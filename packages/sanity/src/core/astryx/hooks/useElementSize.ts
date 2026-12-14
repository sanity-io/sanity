import {useEffect, useState} from 'react'

/** A width and a height, in px. */
export interface ElementRectValue {
  width: number
  height: number
}

/** @internal */
export interface ElementSize {
  /** The content box. */
  content: ElementRectValue
  /** The border box. */
  border: ElementRectValue
  /** The raw `ResizeObserverEntry.contentRect`. */
  _contentRect: DOMRectReadOnly
}

type Subscriber = (entry: ResizeObserverEntry) => void

/** One `ResizeObserver` per element, shared by everyone who observes it. */
const subscribersByElement = new WeakMap<
  Element,
  {subscribers: Set<Subscriber>; dispose: () => void}
>()

/** Observes an element's size. Returns the function that stops it. */
export function observeElement(element: HTMLElement, subscriber: Subscriber): () => void {
  let shared = subscribersByElement.get(element)
  if (!shared) {
    const subscribers = new Set<Subscriber>()
    const observer = new ResizeObserver(([entry]) => {
      if (!entry) return
      for (const current of subscribers) current(entry)
    })
    observer.observe(element)
    shared = {
      subscribers,
      dispose: () => {
        observer.unobserve(element)
        observer.disconnect()
      },
    }
    subscribersByElement.set(element, shared)
  }

  const {subscribers, dispose} = shared
  subscribers.add(subscriber)
  return () => {
    subscribers.delete(subscriber)
    if (subscribers.size === 0 && subscribersByElement.get(element)?.subscribers === subscribers) {
      dispose()
      subscribersByElement.delete(element)
    }
  }
}

/**
 * The size of a DOM element, kept up to date with a `ResizeObserver`. `null` until the element has
 * been measured, and while `element` is `null`.
 *
 * @internal
 */
export function useElementSize(element: HTMLElement | null): ElementSize | null {
  // Each measurement is kept with the element it belongs to, so a new or removed element never
  // reads the previous one's size
  const [measured, setMeasured] = useState<{element: HTMLElement; size: ElementSize} | null>(null)

  useEffect(() => {
    if (!element) return undefined
    return observeElement(element, (entry) => {
      const borderBox = entry.borderBoxSize[0]
      setMeasured({
        element,
        size: {
          _contentRect: entry.contentRect,
          border: {width: borderBox.inlineSize, height: borderBox.blockSize},
          content: {width: entry.contentRect.width, height: entry.contentRect.height},
        },
      })
    })
  }, [element])

  return measured && measured.element === element ? measured.size : null
}
