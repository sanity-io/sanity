/** @internal */
export type Placement =
  | 'top'
  | 'top-start'
  | 'top-end'
  | 'right'
  | 'right-start'
  | 'right-end'
  | 'bottom'
  | 'bottom-start'
  | 'bottom-end'
  | 'left'
  | 'left-start'
  | 'left-end'

type Side = 'top' | 'right' | 'bottom' | 'left'
type Align = 'start' | 'center' | 'end'

/** Splits a v4 `placement` into the `side` and `align` the UI SDK's popups take. */
export function parsePlacement(placement: Placement | undefined): {align: Align; side: Side} {
  const [side = 'bottom', align = 'center'] = (placement ?? 'bottom').split('-') as [Side, Align?]
  return {align, side}
}
