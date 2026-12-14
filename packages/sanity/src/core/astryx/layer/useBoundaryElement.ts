import {use} from 'react'

import {
  BoundaryElementContext,
  type BoundaryElementContextValue,
  DEFAULT_BOUNDARY,
} from './boundaryContext'

/**
 * The boundary element of the nearest `BoundaryElementProvider`: `{element: null}` outside one.
 *
 * @internal
 */
export function useBoundaryElement(): BoundaryElementContextValue {
  return use(BoundaryElementContext) ?? DEFAULT_BOUNDARY
}
