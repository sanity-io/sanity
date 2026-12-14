import {useEffect, useState} from 'react'

/** @internal */
export interface ElementSize {
  border: {width: number; height: number}
  content: {width: number; height: number}
}

/**
 * Tracks an element's border-box and content-box size with a `ResizeObserver`. Returns `null`
 * until the first measurement.
 *
 * @internal
 */
export function useElementSize(element: HTMLElement | null | undefined): ElementSize | null {
  const [size, setSize] = useState<ElementSize | null>(null)

  useEffect(() => {
    if (!element) return undefined
    const observer = new ResizeObserver(([entry]) => {
      const border = entry.borderBoxSize?.[0]
      const content = entry.contentBoxSize?.[0]
      setSize({
        border: {
          width: border?.inlineSize ?? entry.contentRect.width,
          height: border?.blockSize ?? entry.contentRect.height,
        },
        content: {
          width: content?.inlineSize ?? entry.contentRect.width,
          height: content?.blockSize ?? entry.contentRect.height,
        },
      })
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [element])

  return element ? size : null
}
