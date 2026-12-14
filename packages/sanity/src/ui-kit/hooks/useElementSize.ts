import {useEffect, useState} from 'react'

/**
 * @public
 */
export interface ElementRectValue {
  width: number
  height: number
}

/**
 * @public
 */
export interface ElementSize {
  content: ElementRectValue
  border: ElementRectValue
  /** Internal: the raw `contentRect` of the `ResizeObserver` entry. */
  _contentRect: DOMRectReadOnly
}

type ElementSizeSubscriber = (elementRect: ElementSize) => void

interface ElementSizeObserver {
  subscribe: (element: HTMLElement, subscriber: ElementSizeSubscriber) => () => void
}

function createResizeObserverSubscription(
  element: HTMLElement,
  subscriber: ElementSizeSubscriber,
): () => void {
  const resizeObserver = new ResizeObserver(([entry]) => {
    subscriber({
      _contentRect: entry.contentRect,
      border: {
        width: entry.borderBoxSize[0].inlineSize,
        height: entry.borderBoxSize[0].blockSize,
      },
      content: {width: entry.contentRect.width, height: entry.contentRect.height},
    })
  })
  resizeObserver.observe(element)
  return () => {
    resizeObserver.unobserve(element)
    resizeObserver.disconnect()
  }
}

/** One `ResizeObserver` per element, shared by every subscriber of that element. */
function createElementSizeObserver(): ElementSizeObserver {
  const disposeCache = new WeakMap<HTMLElement, () => void>()
  const subscribersCache = new WeakMap<HTMLElement, ElementSizeSubscriber[]>()

  return {
    subscribe(element, subscriber) {
      let subscribers = subscribersCache.get(element)
      if (!subscribers) {
        const currentSubscribers: ElementSizeSubscriber[] = []
        subscribers = currentSubscribers
        subscribersCache.set(element, subscribers)
        disposeCache.set(
          element,
          createResizeObserverSubscription(element, (elementRect) => {
            for (const sub of currentSubscribers) sub(elementRect)
          }),
        )
      }
      subscribers.push(subscriber)

      return () => {
        const idx = subscribers.indexOf(subscriber)
        if (idx > -1) subscribers.splice(idx, 1)
        if (subscribers.length === 0 && subscribersCache.get(element) === subscribers) {
          disposeCache.get(element)?.()
          disposeCache.delete(element)
          subscribersCache.delete(element)
        }
      }
    },
  }
}

/** @internal */
export const _elementSizeObserver: ElementSizeObserver = createElementSizeObserver()

/**
 * Subscribes to the size of a DOM element. `null` until the element has been measured, and while
 * `element` is `null`.
 *
 * @public
 */
export function useElementSize(element: HTMLElement | null): ElementSize | null {
  const [size, setSize] = useState<ElementSize | null>(null)

  useEffect(() => {
    if (element) return _elementSizeObserver.subscribe(element, setSize)
    return undefined
  }, [element])

  return size
}
