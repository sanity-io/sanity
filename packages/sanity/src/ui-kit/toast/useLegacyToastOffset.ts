import {type RefObject, useEffect} from 'react'

/** The custom property `Toast.css.ts` reads for the `bottom` of the viewport */
const OFFSET_PROPERTY = '--kit-toast-offset'

/** The `ul` viewport of the `ToastProvider` of `@sanity/ui` v4 */
const LEGACY_VIEWPORT_SELECTOR = 'ul[data-ui="ToastProvider"]'

/**
 * The studio mounts a `@sanity/ui` v4 `ToastProvider` next to the kit's while the ports are going
 * on, and both viewports sit in the same corner. While `active`, this keeps the kit's viewport
 * above the toasts of the v4 one: it measures where the highest of them starts and lifts the kit
 * viewport by that much (`--kit-toast-offset`), keeping the gap between toasts. A v4 toast
 * animates in and out, so it measures on every frame.
 *
 * Phase B only: it goes with the v4 provider.
 *
 * @internal
 */
export function useLegacyToastOffset(viewportRef: RefObject<HTMLElement | null>, active: boolean) {
  useEffect(() => {
    const viewport = viewportRef.current
    if (!active || !viewport) return undefined

    let frame = 0
    const measure = () => {
      const legacy = document.querySelector(LEGACY_VIEWPORT_SELECTOR)
      let top = Number.POSITIVE_INFINITY
      for (const child of legacy?.children ?? []) {
        const rect = child.getBoundingClientRect()
        if (rect.height > 0) top = Math.min(top, rect.top)
      }
      const style = getComputedStyle(viewport)
      const gap = Number.parseFloat(style.rowGap) || 0
      const padding = Number.parseFloat(style.paddingBottom) || 0
      const offset = Number.isFinite(top)
        ? Math.max(0, window.innerHeight - top + gap - padding)
        : 0
      viewport.style.setProperty(OFFSET_PROPERTY, `${Math.round(offset)}px`)
      frame = requestAnimationFrame(measure)
    }
    measure()

    return () => {
      cancelAnimationFrame(frame)
      viewport.style.removeProperty(OFFSET_PROPERTY)
    }
  }, [active, viewportRef])
}
