// Stand-ins for the hooks of `ui-kit/layer`, which another worker builds with exactly these shapes
// (the v4 ones). Replace this module with `../layer` when the areas are merged, nothing else in
// `menu/`, `tabs/` or `autocomplete/` changes.

/** @internal */
export interface LayerContextValue {
  version: 0.0
  isTopLayer: boolean
  level?: number
  registerChild: (childLevel?: number) => () => void
  size: number
  /** The value of the `{zIndex.popover}` token */
  zIndex: number
}

/** @internal */
export interface PortalContextValue {
  version: 0.0
  boundaryElement: HTMLElement | null
  element: HTMLElement | null
  elements?: Record<string, HTMLElement | null | undefined>
}

/** @internal */
export interface BoundaryElementContextValue {
  version: 0.0
  element: HTMLElement | null
}

const noopUnregister = () => {}

const LAYER: LayerContextValue = {
  version: 0.0,
  isTopLayer: true,
  level: 1,
  registerChild: () => noopUnregister,
  size: 1,
  zIndex: 400,
}

const PORTAL: PortalContextValue = {version: 0.0, boundaryElement: null, element: null}

const BOUNDARY: BoundaryElementContextValue = {version: 0.0, element: null}

/** @internal */
export function useLayer(): LayerContextValue {
  return LAYER
}

/** @internal */
export function usePortal(): PortalContextValue {
  return PORTAL
}

/** @internal */
export function useBoundaryElement(): BoundaryElementContextValue {
  return BOUNDARY
}
