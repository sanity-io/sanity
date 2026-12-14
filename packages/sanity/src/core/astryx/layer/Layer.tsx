import {
  type ComponentPropsWithRef,
  type ElementType,
  type FocusEvent,
  type ReactNode,
  useEffect,
  useImperativeHandle,
  useRef,
} from 'react'

import {LayerProvider} from './LayerProvider'
import {useLayer} from './useLayer'

/** @internal */
export interface LayerOwnProps {
  /** The element to render. */
  as?: ElementType
  children?: ReactNode
  /** Called when this layer becomes the top layer again, with the element that last had focus in it. */
  onActivate?: (props: {activeElement: HTMLElement | null}) => void
  /**
   * Added to the `z-index` of the parent layer.
   *
   * @defaultValue `1`
   */
  zOffset?: number | number[]
}

/** @internal */
export type LayerProps = LayerOwnProps & Omit<ComponentPropsWithRef<'div'>, keyof LayerOwnProps>

function LayerElement({
  as: Component = 'div',
  onActivate,
  onFocus,
  ref: forwardedRef,
  style,
  ...rest
}: Omit<LayerProps, 'zOffset'>) {
  const {isTopLayer, zIndex} = useLayer()
  const elementRef = useRef<HTMLDivElement>(null)
  const lastFocusedRef = useRef<HTMLElement | null>(null)
  const wasTopLayerRef = useRef(isTopLayer)

  useImperativeHandle(forwardedRef, () => elementRef.current as HTMLDivElement)

  useEffect(() => {
    if (!wasTopLayerRef.current && isTopLayer) {
      onActivate?.({activeElement: lastFocusedRef.current})
    }
    wasTopLayerRef.current = isTopLayer
  }, [isTopLayer, onActivate])

  const handleFocus = (event: FocusEvent<HTMLDivElement>) => {
    onFocus?.(event)
    const root = elementRef.current
    const target = document.activeElement
    if (isTopLayer && root && target instanceof HTMLElement && root.contains(target)) {
      lastFocusedRef.current = target
    }
  }

  return (
    <Component
      data-ui="Layer"
      {...rest}
      onFocus={handleFocus}
      ref={elementRef}
      style={{...style, zIndex}}
    />
  )
}

/**
 * An element that starts a layer of its own and takes its `z-index` from it. Components inside it
 * can call `useLayer` to learn whether it is the top layer.
 *
 * Astryx overlays use the browser's top layer and need no `z-index`, so reach for this only to
 * stack plain elements, or to know which of several open surfaces is the topmost one.
 *
 * @internal
 */
export function Layer({zOffset = 1, ...props}: LayerProps) {
  return (
    <LayerProvider zOffset={zOffset}>
      <LayerElement {...props} />
    </LayerProvider>
  )
}
