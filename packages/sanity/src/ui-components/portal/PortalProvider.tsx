import {type ReactNode, use, useMemo} from 'react'
import {PortalContext} from 'sanity/_singletons'

/** @internal */
export interface PortalProviderProps {
  children?: ReactNode
  /** The element `<Portal>` renders into. Omit it to keep the parent provider's element. */
  element?: HTMLElement | null
  /** Named targets for `<Portal __unstable_name>`, added to the parent provider's. */
  __unstable_elements?: Record<string, HTMLElement | null | undefined>
}

/** @internal */
export function PortalProvider({children, element, __unstable_elements}: PortalProviderProps) {
  const parent = use(PortalContext)
  const parentElement = parent?.element ?? null
  const parentElements = parent?.elements

  const value = useMemo(
    () => ({
      element: element === undefined ? parentElement : element,
      elements:
        parentElements && __unstable_elements
          ? {...parentElements, ...__unstable_elements}
          : (__unstable_elements ?? parentElements),
    }),
    [element, parentElement, __unstable_elements, parentElements],
  )
  return <PortalContext.Provider value={value}>{children}</PortalContext.Provider>
}
