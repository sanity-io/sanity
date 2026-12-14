import {useLayoutEffect, useState} from 'react'

import {
  type AnchoredLayout,
  type Rectangular,
  sameLayout,
  trackAnchoredLayer,
} from '../_shared/anchoredPosition'
import {type Placement} from '../_shared/placement'

/**
 * Places an open popover against its anchor with measured coordinates (`trackAnchoredLayer`), with
 * the boundary behaviour of the `@sanity/ui` 4 popover:
 *
 * - `floatingBoundary` (the viewport without one): the popover stays inside it. It takes the first
 *   of `placement` and `fallbackPlacements` that has room for its content, else the one with the
 *   most room, and its height is capped to the room on that side, so it never covers what the
 *   boundary leaves out (a pane's sticky header and footer).
 * - `referenceBoundary`: the popover hides while its anchor is scrolled out of the boundary.
 *
 * The layout resets to the requested placement while the popover is closed.
 */
export function useAnchoredLayout(options: {
  /** The element the popover is anchored to, or a virtual one with only a rectangle. */
  anchor: Rectangular | null
  /** The popover's own box, inside the positioned layer. */
  body: HTMLElement | null
  fallbackPlacements: Placement[] | undefined
  floatingBoundary: HTMLElement | null | undefined
  isShown: boolean
  placement: Placement
  referenceBoundary: HTMLElement | null | undefined
}): AnchoredLayout {
  const {
    anchor,
    body,
    fallbackPlacements,
    floatingBoundary,
    isShown,
    placement,
    referenceBoundary,
  } = options
  const [layout, setLayout] = useState<AnchoredLayout>(() => ({
    placement,
    maxHeight: undefined,
    hidden: false,
    anchorWidth: undefined,
  }))
  // Callers pass the list inline, so the effect keys on its content
  const fallbackKey = fallbackPlacements?.join(',')

  useLayoutEffect(() => {
    if (!isShown || !anchor) {
      // oxlint-disable-next-line react/set-state-in-effect -- the layout of a closed popover resets, so it opens at its own placement
      setLayout((current) => {
        const next = {placement, maxHeight: undefined, hidden: false, anchorWidth: undefined}
        return sameLayout(current, next) ? current : next
      })
      return undefined
    }
    return trackAnchoredLayer({
      anchor: () => anchor,
      // The popover's box sits in Astryx's surface, inside the element in the top layer
      layer: () => body?.closest<HTMLElement>('[popover]') ?? null,
      content: () => body,
      placement,
      fallbackPlacements:
        fallbackKey === undefined
          ? undefined
          : (fallbackKey.split(',').filter(Boolean) as Placement[]),
      floatingBoundary,
      referenceBoundary,
      onLayout: (next) => setLayout((current) => (sameLayout(current, next) ? current : next)),
    })
  }, [anchor, body, fallbackKey, floatingBoundary, isShown, placement, referenceBoundary])

  return layout
}
