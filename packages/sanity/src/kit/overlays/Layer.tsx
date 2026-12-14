import {type StyleXStyles} from '@stylexjs/stylex'
import {
  type ElementType,
  type HTMLProps,
  type ReactNode,
  useCallback,
  use,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import {KitLayerContext} from 'sanity/_singletons'

import {atMedia, useMediaIndex} from '../hooks/useMedia'
import {sx} from '../sx'

/** @public */
export interface LayerContextValue {
  version: 0.0
  isTopLayer: boolean
  level?: number
  registerChild: (childLevel?: number) => () => void
  size: number
  zIndex: number
}

const NOOP_UNREGISTER = () => {}

/** v4's `Layer` sits one step above its parent unless it is given an offset. */
const DEFAULT_LAYER_OFFSET = 1

/** The offset at the current breakpoint: v4 picks the entry of a responsive `zOffset` by media index. */
function offsetAt(zOffset: number | readonly number[] | undefined, mediaIndex: number): number {
  if (zOffset === undefined) return 0
  return atMedia(zOffset, mediaIndex) ?? 0
}

/** @public */
export interface LayerProviderProps {
  children?: ReactNode
  zOffset?: number | number[]
}

/**
 * Tracks how many layers are open above this one. Popups render in the browser's top layer, so
 * nothing here stacks anything with `z-index` beyond handing the numbers to the code that wants
 * them, like v4's `useLayer().zIndex`: the z-index of the layer above plus this one's `zOffset`,
 * which is 0 when it has none, so a provider without an offset does not move it.
 * @internal
 */
export function LayerProvider(props: LayerProviderProps) {
  const {children, zOffset} = props
  const parent = use(KitLayerContext)
  const [size, setSize] = useState(0)
  const level = parent ? (parent.level ?? 0) + 1 : 0
  const mediaIndex = useMediaIndex()
  const zIndex = (parent?.zIndex ?? 0) + offsetAt(zOffset, mediaIndex)
  const parentRegister = parent?.registerChild

  const registerChild = useCallback(
    (childLevel?: number) => {
      const unregisterParent = parentRegister?.(childLevel ?? level + 1) ?? NOOP_UNREGISTER
      setSize((current) => current + 1)
      return () => {
        unregisterParent()
        setSize((current) => Math.max(current - 1, 0))
      }
    },
    [level, parentRegister],
  )

  const value = useMemo<LayerContextValue>(
    () => ({isTopLayer: size === 0, level, registerChild, size, version: 0.0, zIndex}),
    [level, registerChild, size, zIndex],
  )

  return <KitLayerContext value={value}>{children}</KitLayerContext>
}

/** @internal */
export function useLayer(): LayerContextValue {
  const value = use(KitLayerContext)
  if (!value) throw new Error('useLayer(): missing context value')
  return value
}

/** @public */
export interface LayerProps extends Omit<HTMLProps<HTMLDivElement>, 'as'> {
  /** StyleX styles from the caller, applied last. */
  xstyle?: StyleXStyles
  as?: ElementType
  /**
   * Whether the layer counts as open. A closed layer is not registered with its parent, so it does
   * not stop the parent from being the top layer. Popups that stay mounted while hidden, like a
   * tooltip's content, pass their open state.
   */
  open?: boolean
  /** Fires when the layer becomes the top layer after it wasn't. */
  onActivate?: (props: {activeElement: HTMLElement | null}) => void
  zOffset?: number | number[]
}

function ActivationWatcher(props: {onActivate?: LayerProps['onActivate']}) {
  const {onActivate} = props
  const {isTopLayer} = useLayer()
  const wasTopLayer = useRef(isTopLayer)

  useEffect(() => {
    if (isTopLayer && !wasTopLayer.current) {
      onActivate?.({activeElement: document.activeElement as HTMLElement | null})
    }
    wasTopLayer.current = isTopLayer
  }, [isTopLayer, onActivate])

  return null
}

/**
 * A layer in the stack `useLayer()` reads. Same props as v4's `Layer`: `onActivate` fires when the
 * layers above it close, and `zOffset` is how far above its parent layer it sits (1 when not set).
 */
export function Layer(props: LayerProps) {
  const {
    as: Element = 'div',
    children,
    className,
    onActivate,
    open = true,
    style,
    xstyle,
    zOffset,
    ...rest
  } = props
  const parent = use(KitLayerContext)
  const registerWithParent = parent?.registerChild
  const mediaIndex = useMediaIndex()
  const layerOffset = zOffset ?? DEFAULT_LAYER_OFFSET
  const zIndex = (parent?.zIndex ?? 0) + offsetAt(layerOffset, mediaIndex)

  useEffect(() => (open ? registerWithParent?.() : undefined), [open, registerWithParent])

  return (
    <Element data-ui="Layer" {...rest} {...sx([xstyle], className, {...style, zIndex})}>
      <LayerProvider zOffset={layerOffset}>
        <ActivationWatcher onActivate={onActivate} />
        {children}
      </LayerProvider>
    </Element>
  )
}
