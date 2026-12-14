// oxlint-disable-next-line no-restricted-imports -- the kit's contexts are read only by the kit, which is one bundle, so they need no `_singletons` entry
import {createContext, use, type ReactNode} from 'react'

export interface BoundaryElementContextValue {
  version: 0
  element: HTMLElement | null
}

const BoundaryElementContext = createContext<BoundaryElementContextValue>({
  version: 0,
  element: null,
})

/** Sets the element popovers and tooltips in `children` keep inside, as the viewport otherwise. */
export function BoundaryElementProvider(props: {children: ReactNode; element: HTMLElement | null}) {
  const {children, element} = props
  return <BoundaryElementContext value={{version: 0, element}}>{children}</BoundaryElementContext>
}

export function useBoundaryElement(): BoundaryElementContextValue {
  return use(BoundaryElementContext)
}
