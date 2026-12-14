import {type ReactNode, useMemo} from 'react'
import {BoundaryElementContext} from 'sanity/_singletons'

/** @internal */
export interface BoundaryElementProviderProps {
  children?: ReactNode
  element: HTMLElement | null
}

/**
 * Names the element that floating content (popovers, menus, tooltips) should stay inside.
 *
 * @internal
 */
export function BoundaryElementProvider({children, element}: BoundaryElementProviderProps) {
  const value = useMemo(() => ({element}), [element])
  return <BoundaryElementContext.Provider value={value}>{children}</BoundaryElementContext.Provider>
}
