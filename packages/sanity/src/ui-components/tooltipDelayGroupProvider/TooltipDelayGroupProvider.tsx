import {type ReactNode, useMemo, useRef} from 'react'
import {TooltipDelayGroupContext, type TooltipDelayGroupContextValue} from 'sanity/_singletons'

import {TOOLTIP_GROUP_WARM_MS, TOOLTIP_OPEN_DELAY} from '../tooltip/constants'

/** @internal */
export interface TooltipDelayGroupProviderProps {
  children?: ReactNode
}

/**
 * Groups the tooltips below it: the first still waits the shared open delay, but while one is
 * showing, and for a moment after it closes, the others open at once.
 *
 * @internal
 */
export const TooltipDelayGroupProvider = (props: TooltipDelayGroupProviderProps) => {
  const openCount = useRef(0)
  const lastClosedAt = useRef(Number.NEGATIVE_INFINITY)

  const value = useMemo(
    (): TooltipDelayGroupContextValue => ({
      getOpenDelay: () =>
        openCount.current > 0 || performance.now() - lastClosedAt.current < TOOLTIP_GROUP_WARM_MS
          ? 0
          : TOOLTIP_OPEN_DELAY,
      notifyOpen: () => {
        openCount.current += 1
      },
      notifyClose: () => {
        openCount.current = Math.max(0, openCount.current - 1)
        lastClosedAt.current = performance.now()
      },
    }),
    [],
  )

  return (
    <TooltipDelayGroupContext.Provider value={value}>
      {props.children}
    </TooltipDelayGroupContext.Provider>
  )
}
