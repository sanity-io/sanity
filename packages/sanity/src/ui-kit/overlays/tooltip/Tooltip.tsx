import {Tooltip as TooltipPrimitive} from '@base-ui/react/tooltip'
import {clsx} from 'clsx'
import {type CSSProperties, type HTMLProps, type ReactElement, type ReactNode, use} from 'react'
import {KitTooltipDelayGroupContext} from 'sanity/_singletons'

import {useBoundaryElement} from '../../layer/BoundaryElementProvider'
import {LAYER_Z_OFFSET} from '../../layer/constants'
import {type LayerProps} from '../../layer/Layer'
import {LayerProvider} from '../../layer/LayerProvider'
import {usePortalContainer} from '../../layer/Portal'
import {useLayer} from '../../layer/useLayer'
import {paddingDefs, shapeDefs} from '../../props'
import {
  CLIPPING_ANCESTORS,
  getCollisionAvoidance,
  type Placement,
  splitPlacement,
} from '../placement'
import {animated, arrow as arrowClass, surface} from '../popup.css'
import {arrowStyle, PopupArrowGraphic} from '../PopupArrow'
import {resolvePropClasses} from '../resolvePropClasses'
import {usePopupToneClass} from '../usePopupTone'
import {useReferenceChild} from '../useReference'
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
   * The name of the portal element to render in. A tooltip is always rendered in a portal, in the
   * default portal element unless a name is given.
   */
  portal?: boolean | string
  radius?: number | number[]
  scheme?: 'light' | 'dark'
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

/** Opens on hover and keyboard focus of its child, closes on leave, blur, click and Escape. */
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
    ref,
    scheme,
    shadow = 2,
    style,
    zOffset = LAYER_Z_OFFSET.tooltip,
    ...rest
  } = props

  const inGroup = use(KitTooltipDelayGroupContext)
  const boundaryElementFromContext = useBoundaryElement().element
  const boundaryElement = boundaryElementProp ?? boundaryElementFromContext
  const container = usePortalContainer(portal)
  const {element: reference, child} = useReferenceChild(children)
  const toneClass = usePopupToneClass('inherit', reference)

  if (!child) return <></>

  const openDelay = typeof delay === 'number' ? delay : (delay?.open ?? 0)
  const closeDelay = typeof delay === 'number' ? delay : (delay?.close ?? 0)
  const {side, align} = splitPlacement(placement)

  const shape = resolvePropClasses({radius: toArray(radius), shadow: toArray(shadow)}, shapeDefs)
  const paddingProps = resolvePropClasses({padding: toArray(padding)}, paddingDefs)

  return (
    <TooltipPrimitive.Root
      disableHoverablePopup
      disabled={disabled || !content}
      onOpenChange={(_open, details) => {
        // Escape closes a tooltip without keeping the key press from the listeners of the window
        if (details.reason === 'escape-key') details.allowPropagation()
      }}
    >
      <TooltipPrimitive.Trigger
        closeDelay={inGroup ? undefined : closeDelay}
        delay={inGroup ? undefined : openDelay}
        render={child}
      />
      <TooltipPrimitive.Portal container={container ?? undefined}>
        <LayerProvider zOffset={zOffset}>
          <TooltipLayer
            align={align}
            boundaryElement={boundaryElement}
            collisionAvoidance={getCollisionAvoidance({
              avoidCollisions: true,
              fallbackPlacements,
              placement,
            })}
            side={side}
          >
            <TooltipPrimitive.Popup
              data-ui="Tooltip__card"
              data-placement={placement}
              data-scheme={scheme}
              {...rest}
              className={clsx(
                surface,
                popupClass,
                animate ? animated : undefined,
                toneClass,
                shape.className,
                paddingProps.className,
                className,
              )}
              ref={ref}
              style={style}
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
        </LayerProvider>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  )
}

function TooltipLayer(props: {
  align: 'start' | 'center' | 'end'
  boundaryElement: HTMLElement | null
  children: ReactElement
  collisionAvoidance: ReturnType<typeof getCollisionAvoidance>
  side: 'top' | 'right' | 'bottom' | 'left'
}) {
  const {zIndex} = useLayer()
  const {align, boundaryElement, children, collisionAvoidance, side} = props

  return (
    <TooltipPrimitive.Positioner
      align={align}
      className={positionerClass}
      collisionAvoidance={collisionAvoidance}
      collisionBoundary={boundaryElement ?? CLIPPING_ANCESTORS}
      collisionPadding={4}
      data-ui="Tooltip"
      side={side}
      sideOffset={4}
      style={{zIndex}}
    >
      {children}
    </TooltipPrimitive.Positioner>
  )
}
