// Local stand-ins for the layering contract that `ui-kit/layer` implements with v4's exact shapes
// (`useLayer`, `usePortal`, `LayerProvider`). Toast imports only from this file. At merge the lead
// replaces it by `export {LayerProvider, useLayer, usePortal} from '../layer'` (or deletes it and
// repoints the imports); nothing else in `toast/` changes.
//
// The stand-ins render no context, because contexts live in `src/_singletons`, where `ui-kit/layer`
// puts its own. `LayerProvider` therefore only renders its children and `useLayer()` reports a
// root layer, so a toast's z-index is `1` here instead of the offset the provider stacks up.
import {type ReactNode} from 'react'

/** @public */
export interface LayerContextValue {
  version: 0
  isTopLayer: boolean
  level?: number
  registerChild: (childLevel?: number) => () => void
  size: number
  zIndex: number
}

/** @public */
export interface PortalContextValue {
  version: 0
  boundaryElement: HTMLElement | null
  element: HTMLElement | null
  elements?: Record<string, HTMLElement | null>
}

/** @public */
export interface LayerProviderProps {
  children?: ReactNode
  zOffset?: number | number[]
}

const noop = () => {}
const registerChild = () => noop

const ROOT_LAYER: LayerContextValue = {
  version: 0,
  isTopLayer: true,
  level: 1,
  registerChild,
  size: 0,
  zIndex: 1,
}

/** Stand-in for `ui-kit/layer`'s `LayerProvider`. */
export function LayerProvider(props: LayerProviderProps) {
  return props.children
}

/** Stand-in for `ui-kit/layer`'s `useLayer`. */
export function useLayer(): LayerContextValue {
  return ROOT_LAYER
}

/** Stand-in for `ui-kit/layer`'s `usePortal`. */
export function usePortal(): PortalContextValue {
  return {
    version: 0,
    boundaryElement: null,
    element: typeof document === 'undefined' ? null : document.body,
  }
}
