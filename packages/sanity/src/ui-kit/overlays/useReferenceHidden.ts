import {useEffect, useState} from 'react'

/** How far inside the boundary the reference has to be to count as visible, in px */
const PADDING = 4

/**
 * Whether the `reference` of a popup has scrolled out of `boundary`, which is what `referenceBoundary`
 * of `@sanity/ui` v4 did through Floating UI's `hide` middleware: the popup hides while its
 * reference is out of sight. Base UI hides a popup whose reference is clipped by its clipping
 * ancestors, but cannot be given a boundary of its own for that.
 *
 * Tracked only while `enabled` (the popup is open).
 */
export function useReferenceHidden(
  reference: Pick<Element, 'getBoundingClientRect'> | null,
  boundary: Element | null | undefined,
  enabled: boolean,
): boolean {
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    if (!enabled || !reference || !boundary) return undefined

    const update = () => {
      const referenceRect = reference.getBoundingClientRect()
      const boundaryRect = boundary.getBoundingClientRect()
      setHidden(
        referenceRect.bottom <= boundaryRect.top + PADDING ||
          referenceRect.top >= boundaryRect.bottom - PADDING ||
          referenceRect.right <= boundaryRect.left + PADDING ||
          referenceRect.left >= boundaryRect.right - PADDING,
      )
    }

    // The observer reports once when it starts, which measures the reference for the first time. A
    // virtual reference (an object with `getBoundingClientRect()`, as a text selection) has no
    // size to observe: it is measured when the boundary does, and when the page scrolls or resizes
    const observer = new ResizeObserver(update)
    if (reference instanceof Element) observer.observe(reference)
    observer.observe(boundary)
    // Scrolling does not bubble: capture it on the document to hear every scroll container
    document.addEventListener('scroll', update, {capture: true, passive: true})
    window.addEventListener('resize', update)

    return () => {
      observer.disconnect()
      document.removeEventListener('scroll', update, {capture: true})
      window.removeEventListener('resize', update)
      setHidden(false)
    }
  }, [boundary, enabled, reference])

  return enabled && hidden
}
