import {type ReactNode, use, useMemo} from 'react'
import {type BoundaryElementContextValue, KitBoundaryElementContext} from 'sanity/_singletons'

/** @internal */
export type {BoundaryElementContextValue}

/** @internal */
export interface BoundaryElementProviderProps {
  element: HTMLElement | null
  children?: ReactNode
}

const DEFAULT_VALUE: BoundaryElementContextValue = {version: 0, element: null}

/**
 * Sets the element popovers and tooltips below it keep themselves within.
 *
 * @internal
 */
export function BoundaryElementProvider(props: BoundaryElementProviderProps): React.JSX.Element {
  const {children, element} = props
  const value = useMemo<BoundaryElementContextValue>(() => ({version: 0, element}), [element])
  return <KitBoundaryElementContext value={value}>{children}</KitBoundaryElementContext>
}

/** @internal */
export function useBoundaryElement(): BoundaryElementContextValue {
  const value = use(KitBoundaryElementContext)
  if (value && value.version !== 0) {
    throw new Error('useBoundaryElement(): the context value is not compatible')
  }
  return value ?? DEFAULT_VALUE
}
