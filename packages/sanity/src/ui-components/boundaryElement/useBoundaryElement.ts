import {use} from 'react'
import {BoundaryElementContext, type BoundaryElementContextValue} from 'sanity/_singletons'

const NO_BOUNDARY: BoundaryElementContextValue = {element: null}

/** @internal */
export function useBoundaryElement(): BoundaryElementContextValue {
  return use(BoundaryElementContext) ?? NO_BOUNDARY
}
