import {type FocusEvent, type RefObject, useEffect, useRef} from 'react'

import {useLayer} from './useLayer'

/**
 * Calls `onActivate` when the layer the caller renders in becomes the top layer again, with the
 * element inside `elementRef` that had focus while the layer was last on top. Returns the `onFocus`
 * handler that tracks that element: put it on the layer's root element.
 *
 * @internal
 */
export function useLayerActivation<E extends HTMLElement>(options: {
  elementRef: RefObject<E | null>
  onActivate?: (props: {activeElement: HTMLElement | null}) => void
  onFocus?: (event: FocusEvent<E>) => void
}): (event: FocusEvent<E>) => void {
  const {elementRef, onActivate, onFocus} = options
  const {isTopLayer} = useLayer()
  const lastFocusedRef = useRef<HTMLElement | null>(null)
  const isTopLayerRef = useRef(isTopLayer)

  useEffect(() => {
    if (isTopLayerRef.current !== isTopLayer && isTopLayer) {
      onActivate?.({activeElement: lastFocusedRef.current})
    }
    isTopLayerRef.current = isTopLayer
  }, [isTopLayer, onActivate])

  return (event) => {
    onFocus?.(event)
    const root = elementRef.current
    const target = document.activeElement
    if (isTopLayer && root && target && root.contains(target)) {
      lastFocusedRef.current = target as HTMLElement
    }
  }
}
