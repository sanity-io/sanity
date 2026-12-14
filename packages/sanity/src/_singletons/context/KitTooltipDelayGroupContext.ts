import {createContext} from 'react'

import type {TooltipDelayGroupContextValue} from '../../kit/overlays/Tooltip'

/** @internal */
export const KitTooltipDelayGroupContext = createContext<TooltipDelayGroupContextValue | null>(null)
