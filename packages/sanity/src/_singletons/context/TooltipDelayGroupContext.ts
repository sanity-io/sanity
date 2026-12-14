import {createContext} from 'react'

/** @internal */
export interface TooltipDelayGroupContextValue {
  /** The delay, in ms, before a tooltip in the group opens right now. */
  getOpenDelay: () => number
  /** A tooltip in the group opened. */
  notifyOpen: () => void
  /** A tooltip in the group closed. */
  notifyClose: () => void
}

/** @internal */
export const TooltipDelayGroupContext = createContext<TooltipDelayGroupContextValue | null>(null)
