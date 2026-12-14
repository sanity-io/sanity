import {createContext} from 'react'

/**
 * Whether a `Tooltip` sits inside a `TooltipDelayGroupProvider`, whose delays then win over the
 * tooltip's own `delay`.
 *
 * @internal
 */
export const KitTooltipDelayGroupContext = createContext<boolean>(false)
