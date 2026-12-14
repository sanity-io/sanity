import {clsx} from 'clsx'
import {
  type ComponentProps,
  type ElementType,
  type HTMLProps,
  useImperativeHandle,
  useRef,
} from 'react'

import {layer as layerClass} from './Layer.css'
import {LayerProvider} from './LayerProvider'
import {useLayer} from './useLayer'
import {useLayerActivation} from './useLayerActivation'

/** @internal */
export interface LayerProps {
  as?: ElementType | keyof React.JSX.IntrinsicElements
  /** A callback that fires when the layer becomes the top layer when it was not the top layer before. */
  onActivate?: (props: {activeElement: HTMLElement | null}) => void
  zOffset?: number | number[]
}

function LayerChildren(props: Omit<LayerProps, 'zOffset'> & Omit<HTMLProps<HTMLDivElement>, 'as'>) {
  const {
    as: Component = 'div',
    children,
    className,
    onActivate,
    onFocus,
    ref,
    style,
    ...rest
  } = props
  const {zIndex} = useLayer()
  const elementRef = useRef<HTMLDivElement | null>(null)

  useImperativeHandle(ref, () => elementRef.current as HTMLDivElement)

  const handleFocus = useLayerActivation({elementRef, onActivate, onFocus})

  const ComponentAsAny = Component as ElementType<ComponentProps<'div'>>

  return (
    <ComponentAsAny
      data-ui="Layer"
      {...rest}
      className={clsx(layerClass, className)}
      onFocus={handleFocus}
      ref={elementRef}
      style={{...style, zIndex}}
    >
      {children}
    </ComponentAsAny>
  )
}

/**
 * A positioned element in the layer stack. It stacks above the layer it renders in by `zOffset`
 * (default 1) and tells it apart from the layers above it through `useLayer()`.
 *
 * @internal
 */
export function Layer(
  props: LayerProps & Omit<HTMLProps<HTMLDivElement>, 'as'>,
): React.JSX.Element {
  const {zOffset = 1, ...rest} = props
  return (
    <LayerProvider zOffset={zOffset}>
      <LayerChildren {...rest} />
    </LayerProvider>
  )
}
