// oxlint-disable-next-line no-restricted-imports -- the gap kit lives under core/astryx and cannot add to `_singletons`; the boundary element context is only read by the kit
import {createContext} from 'react'

/** @internal */
export interface BoundaryElementContextValue {
  version: 0
  element: HTMLElement | null
}

/** @internal */
export const BoundaryElementContext = createContext<BoundaryElementContextValue | null>(null)

/** @internal */
export const DEFAULT_BOUNDARY: BoundaryElementContextValue = {version: 0, element: null}
