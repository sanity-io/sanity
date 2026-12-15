import {Tooltip as TooltipPrimitive} from '@base-ui/react/tooltip'
import {clsx} from 'clsx'
import {
  Activity,
  type CSSProperties,
  type HTMLProps,
  type ReactElement,
  type ReactNode,
  use,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {KitTooltipDelayGroupContext} from 'sanity/_singletons'

import {useBoundaryElement} from '../../layer/BoundaryElementProvider'
import {LAYER_Z_OFFSET} from '../../layer/constants'
import {type LayerProps} from '../../layer/Layer'
import {LayerProvider} from '../../layer/LayerProvider'
import {usePopupContainer} from '../../layer/Portal'
import {useLayer} from '../../layer/useLayer'
import {paddingDefs, shapeDefs, resolveProps} from '../../props'
import {PortalThemeProvider, usePortalTheme} from '../../theme/portalTheme'
import {type KitScheme} from '../../theme/types'
import {useFallbackPlacementState} from '../fallbackPlacement'
import {
  CLIPPING_ANCESTORS,
  DEFAULT_TOOLTIP_FALLBACK_PLACEMENTS,
  getCollisionAvoidance,
  joinPlacement,
  type Placement,
  splitPlacement,
} from '../placement'
import {animated, arrow as arrowClass, surface} from '../popup.css'
import {arrowStyle, PopupArrowGraphic} from '../PopupArrow'
import {getReferenceSlot} from '../referenceRef'
import {useOverlayVisibility} from '../useOverlayVisibility'
import {useReferenceChild} from '../useReference'
import {useSuppressedFocus} from './focusSuppression'
import {positioner as positionerClass, popup as popupClass} from './Tooltip.css'

/**
 * The delay before a tooltip opens or closes, in milliseconds: one number for both, or one for
 * each.
 *
 * @public
 */
export type Delay = number | Partial<{open: number; close: number}>

/** @public */
export interface TooltipProps extends Omit<LayerProps, 'as'> {
  arrow?: boolean
  boundaryElement?: HTMLElement | null
  children?: ReactElement
  content?: ReactNode
  disabled?: boolean
  fallbackPlacements?: Placement[]
  padding?: number | number[]
  placement?: Placement
  /**
   * Where the tooltip renders: the default portal element, the portal element of that name, or,
   * for `false`, in place, next to the reference.
   */
  portal?: boolean | string
  radius?: number | number[]
  /** Defaults to the scheme of the `Card` or `KitProvider` the tooltip is declared in */
  scheme?: KitScheme
  shadow?: number | number[]
  /**
   * Adds a delay to open or close the tooltip.
   *
   * If only a `number` is passed, it will be used for both opening and closing.
   *
   * If an object `{open: number; close:number}` is passed, it can be used to set different delays for each action.
   *
   * @defaultValue 0
   */
  delay?: Delay
  /**
   * Whether the tooltip should animate in and out.
   *
   * @defaultValue false
   */
  animate?: boolean
}

function toArray<T>(value: T | T[] | undefined): T[] {
  if (value === undefined) return []
  return Array.isArray(value) ? value : [value]
}

/**
 * Opens on hover and keyboard focus of its child, closes on leave, blur, click and Escape. Its
 * content is rendered from the first render and stays mounted while the tooltip is closed, as in
 * `@sanity/ui`, under a hidden `Activity` and outside the layer stack. A `disabled` tooltip renders
 * its child and nothing else.
 */
export function Tooltip(
  props: TooltipProps & Omit<HTMLProps<HTMLDivElement>, 'as' | 'children' | 'content'>,
): React.JSX.Element {
  const {
    animate = false,
    arrow = false,
    boundaryElement: boundaryElementProp,
    children,
    className,
    content,
    delay,
    disabled,
    fallbackPlacements,
    onActivate: _onActivate,
    padding = 2,
    placement = 'bottom',
    portal,
    radius = 2,
    ref: refProp,
    scheme,
    shadow = 2,
    style,
    zOffset = LAYER_Z_OFFSET.tooltip,
    ...rest
  } = props

  // A popover whose child is this tooltip hands it a `ref` that wants the element of the child, not
  // the tooltip popup (see `referenceRef.ts`)
  const referenceSlot = getReferenceSlot(props)
  const ref = referenceSlot ? referenceSlot.own : refProp
  const inGroup = use(KitTooltipDelayGroupContext)
  const boundaryElementFromContext = useBoundaryElement().element
  const boundaryElement = boundaryElementProp ?? boundaryElementFromContext
  const {container, inline} = usePopupContainer(portal)
  const {child, element: referenceElement} = useReferenceChild(children)
  const portalTheme = usePortalTheme('inherit', scheme)
  const [open, setOpen] = useState(false)
  const visibility = useOverlayVisibility(open)
  const handleFocus = useSuppressedFocus()

  useLayoutEffect(() => {
    if (!referenceSlot) return undefined
    referenceSlot.set(referenceElement)
    return () => referenceSlot.set(null)
  }, [referenceElement, referenceSlot])

  // A tooltip that is disabled while open closes: Base UI sees no pointer events from a disabled
  // trigger, so the open state would otherwise outlive the pointer and show the tooltip again when
  // it is enabled. `@sanity/ui` closes on the leave it gets while disabled.
  if (open && (disabled || !content)) {
    setOpen(false)
    // The popup is gone (a disabled tooltip renders no portal), so nothing reports its exit
    visibility.onOpenChangeComplete(false)
  }

  // A tooltip that is not in a delay group closes as soon as the pointer moves over anything but
  // its reference, whatever opened it. Base UI keeps a tooltip that focus opened until the blur, so
  // a script's focus on a button (a drawer's first one) would leave it open under a pointer that
  // is elsewhere.
  useEffect(() => {
    if (!open || inGroup || !referenceElement) return undefined
    const handleMouseMove = (event: MouseEvent) => {
      const target = event.target
      if (target instanceof Node && referenceElement.contains(target)) return
      setOpen(false)
    }
    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [inGroup, open, referenceElement])

  if (!child) return <></>

  const openDelay = typeof delay === 'number' ? delay : (delay?.open ?? 0)
  const closeDelay = typeof delay === 'number' ? delay : (delay?.close ?? 0)

  const shape = resolveProps({radius: toArray(radius), shadow: toArray(shadow)}, shapeDefs)
  const paddingProps = resolveProps({padding: toArray(padding)}, paddingDefs)

  const tooltip = (
    <TooltipPrimitive.Root
      disableHoverablePopup
      disabled={disabled || !content}
      onOpenChange={(nextOpen, details) => {
        // Escape closes a tooltip without keeping the key press from the listeners of the window
        if (details.reason === 'escape-key') details.allowPropagation()
        setOpen(nextOpen)
      }}
      onOpenChangeComplete={visibility.onOpenChangeComplete}
      open={open}
    >
      <TooltipPrimitive.Trigger
        closeDelay={inGroup ? undefined : closeDelay}
        delay={inGroup ? undefined : openDelay}
        onFocus={handleFocus}
        render={child}
      />
      {disabled || (portal === false && !container) ? null : (
        <TooltipPrimitive.Portal container={container ?? undefined} keepMounted>
          <PortalThemeProvider theme={portalTheme.theme}>
            <LayerProvider active={open} zOffset={zOffset}>
              <Activity mode={visibility.mode}>
                <TooltipLayer
                  boundaryElement={boundaryElement}
                  fallbackPlacements={fallbackPlacements}
                  placement={placement}
                  reference={referenceElement}
                >
                  <TooltipPrimitive.Popup
                    data-ui="Tooltip__card"
                    render={(popupProps, state) => (
                      <div
                        {...popupProps}
                        data-placement={joinPlacement(state.side, state.align)}
                      />
                    )}
                    {...portalTheme.attributes}
                    {...rest}
                    className={clsx(
                      surface,
                      popupClass,
                      animate ? animated : undefined,
                      portalTheme.className,
                      shape.className,
                      paddingProps.className,
                      className,
                    )}
                    ref={ref}
                    style={{...paddingProps.style, ...style}}
                  >
                    {content}
                    {arrow ? (
                      <TooltipPrimitive.Arrow
                        className={arrowClass}
                        style={arrowStyle(15, 6) as CSSProperties}
                      >
                        <PopupArrowGraphic width={15} height={6} />
                      </TooltipPrimitive.Arrow>
                    ) : null}
                  </TooltipPrimitive.Popup>
                </TooltipLayer>
              </Activity>
            </LayerProvider>
          </PortalThemeProvider>
        </TooltipPrimitive.Portal>
      )}
    </TooltipPrimitive.Root>
  )

  return (
    <>
      {tooltip}
      {inline}
    </>
  )
}

function TooltipLayer(props: {
  boundaryElement: HTMLElement | null
  children: ReactElement
  fallbackPlacements: Placement[] | undefined
  placement: Placement
  reference: HTMLElement | null
}) {
  const {zIndex} = useLayer()
  const positionerRef = useRef<HTMLDivElement | null>(null)
  const {boundaryElement, children, fallbackPlacements, placement, reference} = props
  // Base UI can only flip a tooltip to the opposite side: the list of fallback placements (the
  // tooltip's own, or the one `@sanity/ui` falls back to) is resolved here, and Base UI is given the
  // placement that fits
  const {placement: resolvedPlacement, settled} = useFallbackPlacementState({
    boundary: boundaryElement,
    fallbackPlacements: fallbackPlacements ?? DEFAULT_TOOLTIP_FALLBACK_PLACEMENTS[placement],
    placement,
    popupSelector: '[data-ui="Tooltip__card"]',
    positioner: positionerRef,
    reference,
  })
  const {side, align} = splitPlacement(resolvedPlacement)

  return (
    <TooltipPrimitive.Positioner
      align={align}
      className={positionerClass}
      collisionAvoidance={getCollisionAvoidance({avoidCollisions: true, placement, resolved: true})}
      collisionBoundary={boundaryElement ?? CLIPPING_ANCESTORS}
      collisionPadding={4}
      data-ui="Tooltip"
      ref={positionerRef}
      // Until the placement is measured, and Base UI has put the tooltip on it, the tooltip would show
      // on the side that was asked for, squeezed into whatever room that has
      render={(positionerProps, state) => (
        <div
          {...positionerProps}
          style={{
            ...positionerProps.style,
            visibility: settled && state.side === side ? undefined : 'hidden',
          }}
        />
      )}
      side={side}
      sideOffset={4}
      style={{zIndex}}
    >
      {children}
    </TooltipPrimitive.Positioner>
  )
}
