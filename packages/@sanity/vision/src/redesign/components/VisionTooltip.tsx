import {type ComponentProps, type ReactNode} from 'react'
import {
  Flex,
  Hotkeys,
  PressArea,
  Text,
  Tooltip,
  type TooltipProps,
} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy'

import {cx} from '../util/cx'
import * as styles from './redesign.module.css'

export type VisionTooltipProps = Omit<TooltipProps, 'content'> & {
  /** A label, laid out like Studio's own tooltips, or richer content */
  content: ReactNode
  /**
   * Keys of the control's shortcut, already named for the platform (`VISION_SHORTCUTS`), shown
   * as keycaps after a string `content`
   */
  hotkeys?: string[]
  /**
   * Keeps the tooltip from opening. The tooltip stays rendered, so the trigger it wraps is not
   * remounted (and does not lose focus or a drag in progress) when this changes.
   */
  disabled?: boolean
}

/**
 * The redesign's tooltip: a label in small trimmed text, and any hotkeys inline after it. Its
 * trigger can be any element that takes a ref and the usual event handlers; give a tooltip to
 * something that is not a control, like a status icon, with a `VisionTooltipTarget`.
 */
export function VisionTooltip(props: VisionTooltipProps) {
  const {children, content, disabled, hotkeys, ...rest} = props
  return (
    <Tooltip
      content={
        disabled ? null : typeof content === 'string' ? (
          <Flex alignItems="center" gap={2}>
            <Text as="div" size={1} trim={true}>
              {content}
            </Text>
            {hotkeys && <Hotkeys keys={hotkeys} />}
          </Flex>
        ) : (
          content
        )
      }
      disabled={disabled}
      {...rest}
    >
      {children}
    </Tooltip>
  )
}

/**
 * The trigger of a tooltip on something that is not a control, like a status icon. A tooltip
 * opens from a button, so this is one, which also puts the explanation in the tab order.
 */
export function VisionTooltipTarget({
  className,
  tone,
  ...props
}: ComponentProps<'button'> & {tone?: 'critical'}) {
  return (
    <PressArea
      className={cx(
        styles.tooltipTarget,
        tone === 'critical' && styles.tooltipTargetCritical,
        className,
      )}
      type="button"
      {...props}
    />
  )
}
