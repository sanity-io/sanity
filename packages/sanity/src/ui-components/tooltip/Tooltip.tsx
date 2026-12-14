import {HStack} from '@astryxdesign/core/HStack'
import {Tooltip as AstryxTooltip} from '@astryxdesign/core/Tooltip'
import {
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
  type RefAttributes,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'
import {createPortal} from 'react-dom'

import {usePortal} from '../../core/astryx'
import {Hotkeys} from '../../core/components/Hotkeys'
import {trackAnchoredLayer} from '../_shared/anchoredPosition'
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
const CONTENTS: CSSProperties = {display: 'contents'}
/** Astryx's tooltip clearance, its `--spacing-1`. */
const TOOLTIP_OFFSET = 4

/**
 * Places the tooltip that opens inside `host` against its anchor with measured coordinates while it
 * is open. Astryx places it with CSS anchor positioning, which older engines lack and Firefox gets
 * wrong for an anchor in a scrolled container.
 */
function useMeasuredTooltipPosition(
  host: HTMLElement | null,
  anchorRef: {current: HTMLElement | null},
  placement: Placement,
): void {
  useEffect(() => {
    if (!host) return undefined
    let stop: (() => void) | undefined
    // `beforetoggle` does not bubble, so the host listens in the capture phase
    const handleBeforeToggle = (event: Event) => {
      const layer = event.target
      if (!(layer instanceof HTMLElement) || layer.getAttribute('role') !== 'tooltip') return
      stop?.()
      stop =
        (event as ToggleEvent).newState === 'open'
          ? trackAnchoredLayer({
              anchor: () => anchorRef.current,
              layer: () => layer,
              placement,
              offset: TOOLTIP_OFFSET,
            })
          : undefined
    }
    host.addEventListener('beforetoggle', handleBeforeToggle, {capture: true})
    return () => {
      host.removeEventListener('beforetoggle', handleBeforeToggle, {capture: true})
      stop?.()
    }
  }, [anchorRef, host, placement])
}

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
  const portal = usePortal()
  const anchorRef = useRef<HTMLElement | null>(null)
  const setWrapper = useCallback((wrapper: HTMLElement | null) => {
    // An SVG icon is a trigger too: it is an `Element` with a `style`, but not an `HTMLElement`,
    // which is all Astryx reads of its anchor
    const trigger = wrapper?.firstElementChild
    anchorRef.current =
      trigger instanceof HTMLElement || trigger instanceof SVGElement
        ? (trigger as HTMLElement)
        : null
  }, [])
  const [tooltipHost, setTooltipHost] = useState<HTMLDivElement | null>(null)
  useMeasuredTooltipPosition(tooltipHost, anchorRef, placementProp)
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

  const tooltip = (
    <AstryxTooltip
      alignment={alignment}
      anchorRef={anchorRef}
      content={tooltipContent}
      delay={isWarm ? 0 : open}
      focusTrigger="always"
      hideDelay={close}
      hasHoverIndication={false}
      isEnabled={isEnabled}
      onOpenChange={noteTooltipOpenChange}
      placement={placement}
    />
  )

  const hostedTooltip = (
    <div ref={setTooltipHost} style={CONTENTS}>
      {tooltip}
    </div>
  )

  // Astryx renders the trigger's hidden description (a copy of the tooltip's text, until the tooltip
  // first opens) next to the trigger. That puts the text of every tooltip into the text of whatever
  // holds the trigger, and into text queries on it. The tooltip is mounted apart from the trigger
  // instead, in the portal element as the `@sanity/ui` 4 tooltip was.
  return (
    <>
      <div ref={setWrapper} style={CONTENTS}>
        {children}
      </div>
      {portal.element ? createPortal(hostedTooltip, portal.element) : hostedTooltip}
    </>
  )
}
