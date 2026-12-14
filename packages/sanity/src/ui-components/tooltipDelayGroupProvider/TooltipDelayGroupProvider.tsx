import {type ReactNode} from 'react'

/** @internal */
export interface TooltipDelayGroupProviderProps {
  children?: ReactNode
}

/**
 * Opinionated tooltip delay group: every studio tooltip opens after the same delay, and opens at
 * once while another one was just open. Astryx has no delay group, so the studio's `Tooltip`
 * shares one for the whole page and this provider only marks where a group begins.
 *
 * @internal
 */
export const TooltipDelayGroupProvider = (props: TooltipDelayGroupProviderProps) => {
  return props.children
}
