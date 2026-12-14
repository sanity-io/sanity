import {Popover as PopoverPrimitive} from '@base-ui/react/popover'
import {clsx} from 'clsx'
import {
  type CSSProperties,
  type HTMLProps,
  type ReactElement,
  type ReactNode,
  type Ref,
  useImperativeHandle,
} from 'react'

import {useBoundaryElement} from '../../layer/BoundaryElementProvider'
import {LAYER_Z_OFFSET} from '../../layer/constants'
import {type LayerProps} from '../../layer/Layer'
import {LayerProvider} from '../../layer/LayerProvider'
import {usePortalContainer} from '../../layer/Portal'
import {popupPortal} from '../../layer/Portal.css'
import {useLayer} from '../../layer/useLayer'
import {overflowDefs, paddingDefs, shapeDefs, sizeDefs, resolveProps} from '../../props'
import {containerWidthToPx} from '../containerSizes'
import {
  CLIPPING_ANCESTORS,
  getCollisionAvoidance,
  type Placement,
  splitPlacement,
} from '../placement'
import {arrow as arrowClass, animated, column, surface} from '../popup.css'
import {arrowStyle, PopupArrowGraphic} from '../PopupArrow'
import {type PopupTone, usePopupToneClass} from '../usePopupTone'
import {useReferenceChild} from '../useReference'
import {
  modalOverlay,
  popup as popupClass,
  popupConstrained,
  popupMatchWidth,
  popupUnconstrained,
  positioner as positionerClass,
} from './Popover.css'

/** @beta */
export type PopoverMargins = [number, number, number, number]

/** @beta */
export type PopoverUpdateCallback = () => void

/** @public */
export type PopoverWidth = number | 'auto'

const DEFAULT_MARGINS: PopoverMargins = [0, 0, 0, 0]

const ARROW_WIDTH = 19
const ARROW_HEIGHT = 8

type Radius = number | 'full'

/** @public */
export interface PopoverProps extends Omit<LayerProps, 'as'> {
  /** @beta */
  __unstable_margins?: PopoverMargins
  /**
   * Whether the popover should animate in and out.
   *
   * @beta
   * @defaultValue false
   */
  animate?: boolean
  arrow?: boolean
  children?: React.JSX.Element
  /**
   * When `true`, prevent overflow within the current boundary by flipping on its side axis and
   * by resizing.
   *
   * @defaultValue false
   */
  constrainSize?: boolean
  content?: ReactNode
  disabled?: boolean
  fallbackPlacements?: Placement[]
  floatingBoundary?: HTMLElement | null
  /**
   * When `true`, set the width to match the reference element, and also prevent overflow within
   * the current boundary by resizing.
   *
   * @defaultValue false
   */
  matchReferenceWidth?: boolean
  /**
   * When true, blocks all pointer interaction with elements beneath the popover until closed.
   *
   * @beta
   * @defaultValue false
   */
  modal?: boolean
  /** Whether the popover is open. Who closes it, and when, is up to the caller. */
  open?: boolean
  overflow?: 'visible' | 'hidden' | 'auto'
  padding?: number | number[]
  placement?: Placement
  /**
   * Accepted for `@sanity/ui` compatibility and ignored: Base UI always flips to the opposite side
   * and then shifts along the alignment axis.
   */
  placementStrategy?: 'flip' | 'autoPlacement'
  /**
   * The name of the portal element to render in. A popover is always rendered in a portal, in the
   * default portal element unless a name is given.
   */
  portal?: boolean | string
  preventOverflow?: boolean
  radius?: Radius | Radius[]
  /** Accepted for `@sanity/ui` compatibility and ignored: Base UI hides a popup whose reference is clipped by any of its clipping ancestors. */
  referenceBoundary?: HTMLElement | null
  /**
   * When defined, the popover will be positioned relative to this element.
   * The children of the popover won't be rendered.
   */
  referenceElement?: HTMLElement | null
  scheme?: 'light' | 'dark'
  shadow?: number | number[]
  tone?: PopupTone
  /** @beta */
  updateRef?: Ref<PopoverUpdateCallback | undefined>
  width?: PopoverWidth | PopoverWidth[]
}

function toArray<T>(value: T | T[] | undefined): T[] {
  if (value === undefined) return []
  return Array.isArray(value) ? value : [value]
}

/**
 * Displays content on top of, and positioned against, another element: the single `children`
 * element, or `referenceElement`. It is controlled through `open` only and never closes itself:
 * Escape and outside presses reach the caller's own handlers untouched.
 *
 * @public
 */
export function Popover(
  props: PopoverProps & Omit<HTMLProps<HTMLDivElement>, 'as' | 'children' | 'content' | 'width'>,
): React.JSX.Element {
  const {
    __unstable_margins: margins = DEFAULT_MARGINS,
    animate = false,
    arrow = false,
    children,
    className,
    constrainSize = false,
    content,
    disabled,
    fallbackPlacements,
    floatingBoundary: floatingBoundaryProp,
    matchReferenceWidth = false,
    modal = false,
    onActivate: _onActivate,
    open,
    overflow = 'hidden',
    padding,
    placement = 'bottom',
    placementStrategy: _placementStrategy,
    portal,
    preventOverflow = true,
    radius = 3,
    ref,
    referenceBoundary: _referenceBoundary,
    referenceElement,
    scheme,
    shadow = 3,
    style,
    tone,
    updateRef,
    width = 'auto',
    zOffset = LAYER_Z_OFFSET.popover,
    ...rest
  } = props

  const boundaryElement = useBoundaryElement().element
  const floatingBoundary = floatingBoundaryProp ?? boundaryElement
  const container = usePortalContainer(portal)
  const {element: childElement, child} = useReferenceChild(referenceElement ? undefined : children)
  const anchor = referenceElement ?? childElement
  const isOpen = !!open && !disabled

  useImperativeHandle(
    updateRef,
    () => () => {
      // Floating UI's `autoUpdate` listens for window resizes
      window.dispatchEvent(new Event('resize'))
    },
    [],
  )

  const {side, align} = splitPlacement(placement)
  const avoidCollisions = constrainSize || preventOverflow
  const toneClass = usePopupToneClass(tone, anchor)

  const {className: popupSizeClass, style: popupSizeStyle} = resolveProps(
    {width: matchReferenceWidth ? undefined : containerWidthToPx(toArray(width), null)},
    sizeDefs,
  )
  const shape = resolveProps({radius: toArray(radius), shadow: toArray(shadow)}, shapeDefs)
  const overflowProps = resolveProps({overflow}, overflowDefs)
  const paddingProps = resolveProps({padding: toArray(padding)}, paddingDefs)

  const positionerStyle = {
    marginTop: margins[0] || undefined,
    marginLeft: margins[3] || undefined,
  } satisfies CSSProperties

  const popupStyle = {
    ...popupSizeStyle,
    '--kit-popover-margin-x': `${margins[1] + margins[3]}px`,
    '--kit-popover-margin-y': `${margins[0] + margins[2]}px`,
    ...style,
  } as CSSProperties

  const popover = (
    <PopoverPrimitive.Root
      open={isOpen}
      modal={false}
      onOpenChange={(_nextOpen, details) => {
        // The caller owns when a popover closes. Base UI would also stop an Escape key press from
        // reaching the listeners of the window, which the caller's handlers may use.
        details.cancel()
        details.allowPropagation()
      }}
    >
      <PopoverPrimitive.Portal className={popupPortal} container={container ?? undefined}>
        <LayerProvider zOffset={zOffset}>
          {modal ? <ModalOverlay /> : null}
          <PopoverLayer
            align={align}
            anchor={anchor}
            avoidCollisions={avoidCollisions}
            fallbackPlacements={fallbackPlacements}
            floatingBoundary={floatingBoundary}
            positionerStyle={positionerStyle}
            side={side}
            placement={placement}
          >
            <PopoverPrimitive.Popup
              data-ui="Popover"
              data-placement={placement}
              data-scheme={scheme}
              {...rest}
              className={clsx(
                surface,
                popupClass,
                avoidCollisions ? popupConstrained : popupUnconstrained,
                matchReferenceWidth ? popupMatchWidth : undefined,
                animate ? animated : undefined,
                toneClass,
                shape.className,
                popupSizeClass,
                className,
              )}
              finalFocus={false}
              initialFocus={false}
              ref={ref}
              style={popupStyle}
            >
              <div className={clsx(column, overflowProps.className)} data-ui="Popover__wrapper">
                <div className={clsx(column, paddingProps.className)} style={paddingProps.style}>
                  {content}
                </div>
              </div>
              {arrow ? (
                <PopoverPrimitive.Arrow
                  className={arrowClass}
                  style={arrowStyle(ARROW_WIDTH, ARROW_HEIGHT)}
                >
                  <PopupArrowGraphic width={ARROW_WIDTH} height={ARROW_HEIGHT} />
                </PopoverPrimitive.Arrow>
              ) : null}
            </PopoverPrimitive.Popup>
          </PopoverLayer>
        </LayerProvider>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  )

  return (
    <>
      {referenceElement ? children : child}
      {popover}
    </>
  )
}

function ModalOverlay() {
  const {zIndex} = useLayer()
  return <div className={modalOverlay} data-ui="PopoverOverlay" style={{zIndex}} />
}

function PopoverLayer(props: {
  align: 'start' | 'center' | 'end'
  anchor: HTMLElement | null
  avoidCollisions: boolean
  children: ReactElement
  fallbackPlacements: Placement[] | undefined
  floatingBoundary: HTMLElement | null
  placement: Placement
  positionerStyle: CSSProperties
  side: 'top' | 'right' | 'bottom' | 'left'
}) {
  const {zIndex} = useLayer()
  const {
    align,
    anchor,
    avoidCollisions,
    children,
    fallbackPlacements,
    floatingBoundary,
    placement,
    positionerStyle,
    side,
  } = props

  return (
    <PopoverPrimitive.Positioner
      align={align}
      anchor={anchor}
      className={positionerClass}
      collisionAvoidance={getCollisionAvoidance({
        avoidCollisions,
        fallbackPlacements,
        placement,
      })}
      collisionBoundary={floatingBoundary ?? CLIPPING_ANCESTORS}
      collisionPadding={4}
      data-ui="PopoverPositioner"
      side={side}
      sideOffset={4}
      style={{...positionerStyle, zIndex}}
    >
      {children}
    </PopoverPrimitive.Positioner>
  )
}
