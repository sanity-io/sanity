import {HStack} from '@astryxdesign/core/HStack'
import {Tooltip as AstryxTooltip} from '@astryxdesign/core/Tooltip'
import {type CSSProperties, type HTMLAttributes, type ReactNode, type RefAttributes} from 'react'

import {Hotkeys} from '../../core/components/Hotkeys'
import {type Delay, type Placement, resolveDelay, toAstryxPlacement} from '../_shared/placement'
import {TOOLTIP_DELAY_PROPS} from './constants'
import {noteTooltipOpenChange, useTooltipGroupWarm} from './delayGroup'

/** @internal */
export type TooltipProps = {
  /** The element the tooltip describes. */
  children?: React.JSX.Element
  content?: ReactNode
  disabled?: boolean
  /**
   * Adds a delay to open or close the tooltip. A single `number` is used for both opening and
   * closing, `{open, close}` sets each one.
   */
  delay?: Delay
  /** Astryx flips a tooltip that does not fit by itself, so the list is not needed. */
  fallbackPlacements?: Placement[]
  placement?: Placement
  /** Tooltips render in the top layer, so there is no portal to pick. */
  portal?: boolean | string
  /** Astryx keeps a tooltip inside the viewport, so a boundary element has no effect. */
  boundaryElement?: HTMLElement | null
  animate?: boolean
  /** Not used: a tooltip follows the colour scheme of the page. */
  scheme?: 'light' | 'dark'
  /** Not used: Astryx paints the tooltip's own radius. */
  radius?: number | number[]
  zOffset?: number | number[]
  hotkeys?: string[]
}

const NO_SHRINK: CSSProperties = {flexGrow: 0, flexShrink: 0}

/**
 * Customized Astryx <Tooltip> with limited layout options and support for showing hotkeys.
 *
 * In just about all cases, its strongly recommended that you pass a string to the `content` prop.
 * This helps simplify i18n and encourages short and concise.
 *
 * Passing ReactNode values to `content` is supported, but discouraged.
 *
 * @internal
 */
export function Tooltip(
  props: TooltipProps &
    Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'content'> &
    RefAttributes<HTMLDivElement>,
) {
  const {
    children,
    content,
    delay = TOOLTIP_DELAY_PROPS,
    disabled,
    hotkeys,
    placement: placementProp = 'bottom',
  } = props
  const isWarm = useTooltipGroupWarm()
  const {placement, alignment} = toAstryxPlacement(placementProp)
  const {open, close} = resolveDelay(delay)

  const hasContent =
    content !== undefined && content !== null && content !== false && content !== ''

  const isEnabled = !disabled && hasContent

  // A disabled tooltip is no tooltip: Astryx still renders its content as the trigger's hidden
  // description, which a screen reader would announce and a text query would find
  let tooltipContent: ReactNode = null
  if (isEnabled) {
    tooltipContent =
      typeof content === 'string' && hotkeys ? (
        <HStack align="center" gap={2}>
          <span>{content}</span>
          <span style={NO_SHRINK}>
            <Hotkeys keys={hotkeys} />
          </span>
        </HStack>
      ) : (
        content
      )
  }

  return (
    <AstryxTooltip
      alignment={alignment}
      content={tooltipContent}
      delay={isWarm ? 0 : open}
      hideDelay={close}
      hasHoverIndication={false}
      isEnabled={isEnabled}
      onOpenChange={noteTooltipOpenChange}
      placement={placement}
    >
      {children}
    </AstryxTooltip>
  )
}
