import {type StyleXStyles} from '@stylexjs/stylex'
import {
  // oxlint-disable-next-line eslint/no-restricted-imports -- the kit is imported relatively into the one `sanity` bundle, so its contexts cannot be duplicated
  createContext,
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

const LayerContext = createContext<LayerContextValue | null>(null)

function firstOffset(zOffset: number | readonly number[] | undefined): number {
  if (zOffset === undefined) return 0
  return typeof zOffset === 'number' ? zOffset : (zOffset[0] ?? 0)
}

/** @public */
export interface LayerProviderProps {
  children?: ReactNode
  zOffset?: number | number[]
}

/**
 * Tracks how many layers are open above this one. Popups render in the browser's top layer, so
 * nothing here stacks anything with `z-index` beyond handing the numbers to the code that wants
 * them, like v4's `useLayer().zIndex`.
 */
export function LayerProvider(props: LayerProviderProps) {
  const {children, zOffset} = props
  const parent = use(LayerContext)
  const [size, setSize] = useState(0)
  const level = parent ? (parent.level ?? 0) + 1 : 0
  const zIndex = (parent?.zIndex ?? 0) + (parent ? 1 : 0) + firstOffset(zOffset)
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

  return <LayerContext value={value}>{children}</LayerContext>
}

/** @public */
export function useLayer(): LayerContextValue {
  const value = use(LayerContext)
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
 * layers above it close, and `zOffset` moves its `zIndex`.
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
  const parent = use(LayerContext)
  const registerWithParent = parent?.registerChild
  const zIndex = (parent?.zIndex ?? 0) + 1 + firstOffset(zOffset)

  useEffect(() => (open ? registerWithParent?.() : undefined), [open, registerWithParent])

  return (
    <Element {...rest} {...sx([xstyle], className, {...style, zIndex})} data-ui="Layer">
      <LayerProvider zOffset={zOffset}>
        <ActivationWatcher onActivate={onActivate} />
        {children}
      </LayerProvider>
    </Element>
  )
}
