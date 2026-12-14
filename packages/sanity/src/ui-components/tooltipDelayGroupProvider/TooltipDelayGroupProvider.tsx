import {
  TooltipDelayGroupProvider as KitTooltipDelayGroupProvider,
  type TooltipDelayGroupProviderProps as KitTooltipDelayGroupProviderProps,
} from '../../kit'
import {TOOLTIP_DELAY_PROPS} from '../tooltip/constants'

/** @internal */
export type TooltipDelayGroupProviderProps = Omit<KitTooltipDelayGroupProviderProps, 'delay'>

/**
 * Opinionated Studio kit <TooltipDelayGroupProvider> which forces the same delay to all tooltips.
 *
 * @internal
 */
export const TooltipDelayGroupProvider = (props: TooltipDelayGroupProviderProps) => {
  return (
    <KitTooltipDelayGroupProvider delay={TOOLTIP_DELAY_PROPS}>
      {props.children}
    </KitTooltipDelayGroupProvider>
  )
}
