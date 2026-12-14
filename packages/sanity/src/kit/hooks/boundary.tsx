import {useMemo, type ReactNode} from 'react'

import {BridgeBoundaryElementProvider, useBridgedBoundaryElement} from '../legacyBridge'

export interface BoundaryElementContextValue {
  version: 0
  element: HTMLElement | null
}

/** Sets the element popovers and tooltips in `children` keep inside, as the viewport otherwise. */
// While v4 renders, the boundary lives in v4's context only: a kit provider sets it there, so the
// nearest provider of either kind wins, including a v4 one that sets `null` (the viewport).
/** @internal */
export function BoundaryElementProvider(props: {children: ReactNode; element: HTMLElement | null}) {
  return (
    <BridgeBoundaryElementProvider element={props.element}>
      {props.children}
    </BridgeBoundaryElementProvider>
  )
}

/** @internal */
export function useBoundaryElement(): BoundaryElementContextValue {
  const element = useBridgedBoundaryElement()
  return useMemo(() => ({version: 0, element}), [element])
}
