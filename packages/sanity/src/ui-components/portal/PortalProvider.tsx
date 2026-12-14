import {type ReactNode, useMemo} from 'react'
import {PortalContext} from 'sanity/_singletons'

/** @internal */
export interface PortalProviderProps {
  children?: ReactNode
  /** The element `<Portal>` renders into. */
  element?: HTMLElement | null
  /** Named targets for `<Portal __unstable_name>`. */
  __unstable_elements?: Record<string, HTMLElement | null | undefined>
}

/** @internal */
export function PortalProvider({children, element, __unstable_elements}: PortalProviderProps) {
  const value = useMemo(
    () => ({element: element ?? null, elements: __unstable_elements}),
    [element, __unstable_elements],
  )
  return <PortalContext.Provider value={value}>{children}</PortalContext.Provider>
}
