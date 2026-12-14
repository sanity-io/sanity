import {HStack} from '@astryxdesign/core/HStack'
import {Tooltip} from '@astryxdesign/core/Tooltip'
import {type ComponentProps, type ReactNode} from 'react'

import {type Placement, toAstryxPlacement} from '../../ui/placement'
import {noteTooltipOpenChange, useTooltipGroupWarm} from '../../ui/tooltipDelayGroup'
import {VisionKeys} from '../../ui/VisionKeys'
import {cx} from '../util/cx'
import * as styles from './redesign.module.css'

/** How long the first tooltip waits, so passing the pointer over a control does not flash one */
const OPEN_DELAY_MS = 400

export interface VisionTooltipProps {
  /** The control the tooltip describes, which must render a focusable element */
  children: React.JSX.Element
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
  placement?: Placement
}

/**
 * The redesign's tooltip: a label, and any hotkeys inline after it. Its trigger must be a control
 * that takes focus: wrap anything else in a `VisionTooltipTarget`. The first tooltip waits a
 * moment; once one is open, its neighbours open without waiting.
 */
export function VisionTooltip(props: VisionTooltipProps) {
  const {children, content, disabled, hotkeys, placement: placementProp = 'bottom'} = props
  const isWarm = useTooltipGroupWarm()
  const {placement, alignment} = toAstryxPlacement(placementProp)
  const hasContent =
    content !== undefined && content !== null && content !== false && content !== ''
  const isEnabled = !disabled && hasContent

  // A disabled tooltip is no tooltip: Astryx still renders the content of one as the trigger's
  // description, which a screen reader would announce
  let body: ReactNode = null
  if (isEnabled) {
    body =
      typeof content === 'string' && hotkeys ? (
        <HStack align="center" gap={2}>
          <span>{content}</span>
          <VisionKeys keys={hotkeys} />
        </HStack>
      ) : (
        content
      )
  }

  return (
    <Tooltip
      alignment={alignment}
      content={body}
      delay={isWarm ? 0 : OPEN_DELAY_MS}
      hasHoverIndication={false}
      isEnabled={isEnabled}
      onOpenChange={noteTooltipOpenChange}
      placement={placement}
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
    <button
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
