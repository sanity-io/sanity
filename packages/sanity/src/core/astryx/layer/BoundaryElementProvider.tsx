import {type ReactNode} from 'react'

import {BoundaryElementContext} from './boundaryContext'

/** @internal */
export interface BoundaryElementProviderProps {
  children?: ReactNode
  /** The element that floating UI below should stay inside, or `null` for the viewport. */
  element: HTMLElement | null
}

/**
 * Tells everything below which element popovers, menus and tooltips should stay inside. Read it
 * with `useBoundaryElement`.
 *
 * @internal
 */
export function BoundaryElementProvider({children, element}: BoundaryElementProviderProps) {
  const value = {version: 0 as const, element}
  return <BoundaryElementContext value={value}>{children}</BoundaryElementContext>
}
