import {Popover as PopoverPrimitive} from '@base-ui/react/popover'
import {clsx} from 'clsx'
import {
  Activity,
  type CSSProperties,
  type HTMLProps,
  type ReactElement,
  type ReactNode,
  type Ref,
  useImperativeHandle,
  useRef,
} from 'react'

import {useBoundaryElement} from '../../layer/BoundaryElementProvider'
import {LAYER_Z_OFFSET} from '../../layer/constants'
import {type LayerProps} from '../../layer/Layer'
import {LayerProvider} from '../../layer/LayerProvider'
import {usePopupContainer} from '../../layer/Portal'
import {popupPortal} from '../../layer/Portal.css'
import {useLayer} from '../../layer/useLayer'
import {overflowDefs, paddingDefs, shapeDefs, sizeDefs, resolveProps} from '../../props'
import {type PopupTone, PortalThemeProvider, usePortalTheme} from '../../theme/portalTheme'
import {type KitScheme} from '../../theme/types'
import {containerWidthToPx} from '../containerSizes'
import {useFallbackPlacement} from '../fallbackPlacement'
import {
  CLIPPING_ANCESTORS,
  DEFAULT_FALLBACK_PLACEMENTS,
  getCollisionAvoidance,
  type Placement,
  joinPlacement,
  splitPlacement,
} from '../placement'
import {arrow as arrowClass, animated, column, surface} from '../popup.css'
import {arrowStyle, PopupArrowGraphic} from '../PopupArrow'
import {useOverlayVisibility} from '../useOverlayVisibility'
import {useReferenceChild} from '../useReference'
import {useReferenceHidden} from '../useReferenceHidden'
import {
  modalOverlay,
  popup as popupClass,
  popupConstrained,
  popupFitContent,
  popupMatchWidth,
  popupMinContent,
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
  /**
   * The placements to try, in order, when `placement` does not fit: the first one that does is
   * taken. Defaults to the opposite side, then the sides at the ends of the axis, as in `@sanity/ui`.
   */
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
   * Where the popover renders: in place, next to the reference, unless `portal` is set, as in
   * `@sanity/ui`. `true` renders it into the default portal element, a string into the portal
   * element of that name.
   *
   * @defaultValue false
   */
  portal?: boolean | string
  preventOverflow?: boolean
  radius?: Radius | Radius[]
  /**
   * The element the reference has to stay visible in: the popover hides while the reference is
   * scrolled out of it. Defaults to the element of the closest `BoundaryElementProvider`.
   */
  referenceBoundary?: HTMLElement | null
  /**
   * When defined, the popover will be positioned relative to this element.
   * The children of the popover won't be rendered.
   */
  referenceElement?: HTMLElement | null
  /** Defaults to the scheme of the `Card` or `KitProvider` the popover is declared in */
  scheme?: KitScheme
  shadow?: number | number[]
  /** Defaults to the tone of the `Card` or `KitProvider` the popover is declared in */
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
 * Escape and outside presses reach the caller's own handlers untouched. Its content is rendered
 * from the first time it opens, or its reference gets focus or the pointer (as in `@sanity/ui`), and
 * stays mounted while the popover is closed, under a hidden `Activity` and outside the layer stack,
 * so a closed popover has no effects running.
 *
 * Without a reference, the popover is not positioned: it renders at the place its own `style`
 * gives it (`position: absolute`, so `bottom`, `left`, … apply), for a floating card.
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
    referenceBoundary: referenceBoundaryProp,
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
  const {container, inline} = usePopupContainer(portal || false)
  const {element: childElement, child} = useReferenceChild(referenceElement ? undefined : children)
  const anchor = referenceElement ?? childElement
  const isOpen = !!open && !disabled
  const portalTheme = usePortalTheme(tone, scheme)
  const visibility = useOverlayVisibility(isOpen, {intent: anchor, lazy: true})
  const isUnanchored = referenceElement === undefined && !children
  const referenceHidden = useReferenceHidden(
    anchor,
    referenceBoundaryProp ?? boundaryElement,
    isOpen,
  )

  useImperativeHandle(
    updateRef,
    () => () => {
      // Floating UI's `autoUpdate` listens for window resizes
      window.dispatchEvent(new Event('resize'))
    },
    [],
  )

  const avoidCollisions = constrainSize || preventOverflow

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

  const popupClassName = clsx(
    surface,
    popupClass,
    avoidCollisions ? popupConstrained : popupUnconstrained,
    matchReferenceWidth ? popupMatchWidth : [popupMinContent, !popupSizeClass && popupFitContent],
    animate ? animated : undefined,
    portalTheme.className,
    shape.className,
    popupSizeClass,
    className,
  )

  const popupContent = (
    <>
      <div className={clsx(column, overflowProps.className)} data-ui="Popover__wrapper">
        <div className={clsx(column, paddingProps.className)} style={paddingProps.style}>
          {content}
        </div>
      </div>
      {arrow && !isUnanchored ? (
        <PopoverPrimitive.Arrow
          className={arrowClass}
          style={arrowStyle(ARROW_WIDTH, ARROW_HEIGHT)}
        >
          <PopupArrowGraphic width={ARROW_WIDTH} height={ARROW_HEIGHT} />
        </PopoverPrimitive.Arrow>
      ) : null}
    </>
  )

  const popover = (
    <PopoverPrimitive.Root
      open={isOpen}
      modal={false}
      onOpenChangeComplete={visibility.onOpenChangeComplete}
      onOpenChange={(_nextOpen, details) => {
        // The caller owns when a popover closes. Base UI would also stop an Escape key press from
        // reaching the listeners of the window, which the caller's handlers may use.
        details.cancel()
        details.allowPropagation()
      }}
    >
      {visibility.rendered ? (
        <PopoverPrimitive.Portal
          className={popupPortal}
          container={container ?? undefined}
          keepMounted
        >
          <PortalThemeProvider theme={portalTheme.theme}>
            <LayerProvider active={isOpen} zOffset={zOffset}>
              {modal && isOpen ? <ModalOverlay /> : null}
              {/* There is no Base UI popup to play an exit transition, so nothing reports it finished */}
              <Activity mode={isUnanchored ? (isOpen ? 'visible' : 'hidden') : visibility.mode}>
                {isUnanchored ? (
                  <UnanchoredPopup
                    {...portalTheme.attributes}
                    {...rest}
                    className={popupClassName}
                    ref={ref}
                    style={popupStyle}
                  >
                    {popupContent}
                  </UnanchoredPopup>
                ) : (
                  <PopoverLayer
                    anchor={anchor}
                    avoidCollisions={avoidCollisions}
                    fallbackPlacements={fallbackPlacements}
                    floatingBoundary={floatingBoundary}
                    positionerStyle={positionerStyle}
                    referenceHidden={referenceHidden}
                    placement={placement}
                  >
                    <PopoverPrimitive.Popup
                      data-ui="Popover"
                      render={(popupProps, state) => (
                        <div
                          {...popupProps}
                          data-placement={joinPlacement(state.side, state.align)}
                        />
                      )}
                      {...portalTheme.attributes}
                      {...rest}
                      className={popupClassName}
                      finalFocus={false}
                      initialFocus={false}
                      ref={ref}
                      style={popupStyle}
                    >
                      {popupContent}
                    </PopoverPrimitive.Popup>
                  </PopoverLayer>
                )}
              </Activity>
            </LayerProvider>
          </PortalThemeProvider>
        </PopoverPrimitive.Portal>
      ) : null}
    </PopoverPrimitive.Root>
  )

  return (
    <>
      {referenceElement ? children : child}
      {inline}
      {disabled || (!portal && !container) ? null : popover}
    </>
  )
}

/**
 * The popup of a popover that has no reference, so Base UI has nothing to position it against. It
 * is the floating element itself: the caller's `style` places it, as in `@sanity/ui`.
 */
function UnanchoredPopup(props: HTMLProps<HTMLDivElement>) {
  const {style, ...rest} = props
  const {zIndex} = useLayer()
  return <div data-ui="Popover" {...rest} style={{position: 'absolute', zIndex, ...style}} />
}

function ModalOverlay() {
  const {zIndex} = useLayer()
  return <div className={modalOverlay} data-ui="PopoverOverlay" style={{zIndex}} />
}

function PopoverLayer(props: {
  anchor: HTMLElement | null
  avoidCollisions: boolean
  children: ReactElement
  fallbackPlacements: Placement[] | undefined
  floatingBoundary: HTMLElement | null
  placement: Placement
  positionerStyle: CSSProperties
  referenceHidden: boolean
}) {
  const {zIndex} = useLayer()
  const positionerRef = useRef<HTMLDivElement | null>(null)
  const {
    anchor,
    avoidCollisions,
    children,
    fallbackPlacements,
    floatingBoundary,
    placement,
    positionerStyle,
    referenceHidden,
  } = props
  // Base UI can only flip a popup to the opposite side: the list of fallback placements (the
  // popover's own, or the one `@sanity/ui` falls back to) is resolved here, and Base UI is given
  // the placement that fits
  const fallbacks = fallbackPlacements ?? DEFAULT_FALLBACK_PLACEMENTS[placement]
  const resolvedPlacement = useFallbackPlacement({
    boundary: floatingBoundary,
    fallbackPlacements: avoidCollisions ? fallbacks : undefined,
    placement,
    positioner: positionerRef,
    reference: anchor,
  })
  const {side, align} = splitPlacement(resolvedPlacement)

  return (
    <PopoverPrimitive.Positioner
      align={align}
      anchor={anchor}
      className={positionerClass}
      collisionAvoidance={getCollisionAvoidance({
        avoidCollisions,
        placement,
        resolved: true,
      })}
      collisionBoundary={floatingBoundary ?? CLIPPING_ANCESTORS}
      collisionPadding={4}
      data-reference-hidden={referenceHidden ? '' : undefined}
      data-ui="PopoverPositioner"
      ref={positionerRef}
      // `Activity` hides the closed popover. Base UI also sets `hidden` until its own open state has
      // propagated, one commit after `open`, so an effect of the caller that focuses the content
      // when it opens would find it hidden
      hidden={false}
      side={side}
      sideOffset={4}
      style={{...positionerStyle, pointerEvents: 'auto', zIndex}}
    >
      {children}
    </PopoverPrimitive.Positioner>
  )
}
