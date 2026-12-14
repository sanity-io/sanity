import {Popover as BasePopover} from '@base-ui/react/popover'
import {clsx} from 'clsx'
import {Activity, type CSSProperties, type ReactNode} from 'react'

import {useBoundaryElement} from '../layer/BoundaryElementProvider'
import {LAYER_Z_OFFSET} from '../layer/constants'
import {LayerProvider} from '../layer/LayerProvider'
import {usePopupContainer} from '../layer/Portal'
import {popupPortal} from '../layer/Portal.css'
import {useLayer} from '../layer/useLayer'
import {containerWidthToPx} from '../overlays/containerSizes'
import {getCollisionAvoidance} from '../overlays/placement'
import {type PopoverMargins, type PopoverWidth} from '../overlays/popover/Popover'
import {useOverlayVisibility} from '../overlays/useOverlayVisibility'
import {useReferenceHidden} from '../overlays/useReferenceHidden'
import {resolveProps, sizeDefs} from '../props'
import {type PopupTone, PortalThemeProvider, usePortalTheme} from '../theme/portalTheme'
import {type KitScheme, type KitTheme} from '../theme/types'
import {menuPopup, menuPositioner} from './MenuPopover.css'
import {baseValue} from './utils'

/** @public */
export type MenuPopoverPlacement =
  | 'top'
  | 'top-start'
  | 'top-end'
  | 'bottom'
  | 'bottom-start'
  | 'bottom-end'
  | 'left'
  | 'left-start'
  | 'left-end'
  | 'right'
  | 'right-start'
  | 'right-end'

/**
 * The popover props a `MenuButton` and a `MenuGroup` take, the ones the studio passes. They are
 * the `Popover` props of `@sanity/ui` v4 that matter to a menu, so a popover options object keeps
 * working. `animate`, `arrow`, `modal` and `scheme`'s inheritance have no effect here: a menu popup
 * has no arrow and stacks by `zOffset` alone.
 *
 * @public
 */
export interface MenuPopoverProps {
  /**
   * Space kept free around the popup: top, right, bottom, left. The top and left margins move it
   * away from the reference, the sum of each axis is taken off the room `constrainSize` leaves.
   *
   * @beta
   */
  '__unstable_margins'?: PopoverMargins
  'animate'?: boolean
  'arrow'?: boolean
  /** Keep the popup within the space left in the viewport, scrolling it when it does not fit */
  'constrainSize'?: boolean
  'disabled'?: boolean
  /** Placements to try, in order, when the preferred one does not fit */
  'fallbackPlacements'?: MenuPopoverPlacement[]
  'floatingBoundary'?: HTMLElement | null
  /** Make the popup as wide as the element it is attached to */
  'matchReferenceWidth'?: boolean
  'modal'?: boolean
  'overflow'?: 'auto' | 'hidden' | 'scroll' | 'visible'
  'padding'?: number | number[]
  'placement'?: MenuPopoverPlacement
  /**
   * Where the popup renders: the default portal element (`document.body` without one), the portal
   * element of that name from `PortalProvider`'s `__unstable_elements`, or, for `false`, in place
   */
  'portal'?: boolean | string
  'preventOverflow'?: boolean
  'radius'?: number | 'full' | (number | 'full')[]
  /**
   * The element the reference has to stay visible in: the popup hides while the reference is
   * scrolled out of it. Defaults to the element of the closest `BoundaryElementProvider`.
   */
  'referenceBoundary'?: HTMLElement | null
  'referenceElement'?: HTMLElement | null
  /** Defaults to the scheme of the `Card` or `KitProvider` the popup is declared in */
  'scheme'?: KitScheme
  'shadow'?: number | number[]
  /** Defaults to the tone of the `Card` or `KitProvider` the popup is declared in */
  'tone'?: PopupTone
  /** An index of the theme's container widths, or one for each media breakpoint */
  'width'?: PopoverWidth | PopoverWidth[]
  'zOffset'?: number | number[]
  'className'?: string
  'style'?: CSSProperties
  'data-testid'?: string
  'data-ui'?: string
}

const NO_MARGINS: PopoverMargins = [0, 0, 0, 0]

/**
 * Base UI sets `pointer-events: none` on the positioner of a closed popup. The closed content is
 * hidden (`display: none`) and takes no pointer in a browser, as `@sanity/ui`'s does not, but a
 * test of a studio that goes for the items of a menu that has just closed would be refused.
 */
const CLOSED_POINTER_EVENTS = {pointerEvents: 'auto'} as const

/** The menu decides when it closes, so Base UI's dismissal does nothing but let the event through */
function keepOpenState(
  _open: boolean,
  details: {cancel: () => void; allowPropagation: () => void},
) {
  details.cancel()
  details.allowPropagation()
}

function parsePlacement(placement: MenuPopoverPlacement) {
  const [side, align = 'center'] = placement.split('-') as [
    'top' | 'bottom' | 'left' | 'right',
    ('start' | 'end')?,
  ]
  return {side, align: align as 'start' | 'center' | 'end'}
}

/**
 * The props of a Base UI positioner and popup for a popover of `MenuPopoverProps`: the same
 * surface for the popup of a menu and the popup of an autocomplete.
 *
 * @internal
 */
export function usePopoverParts(
  popover: MenuPopoverProps,
  defaultPlacement: MenuPopoverPlacement,
  /** What the popup is attached to, and whether it is shown: it hides while the anchor is out of `referenceBoundary` */
  state: {anchor: HTMLElement | null | undefined; open: boolean},
) {
  const {
    '__unstable_margins': margins = NO_MARGINS,
    className,
    constrainSize,
    disabled,
    fallbackPlacements,
    floatingBoundary,
    matchReferenceWidth,
    overflow = 'auto',
    placement = defaultPlacement,
    'portal': portalProp,
    preventOverflow,
    radius,
    referenceBoundary,
    referenceElement,
    scheme,
    shadow,
    style,
    tone,
    width,
    zOffset = LAYER_Z_OFFSET.popover,
    'data-testid': dataTestId,
    'data-ui': dataUi,
  } = popover
  const {container, inline} = usePopupContainer(portalProp)
  const portalTheme = usePortalTheme(tone, scheme)
  const boundary = useBoundaryElement()
  const {side, align} = parsePlacement(placement)
  const referenceHidden = useReferenceHidden(
    referenceElement ?? state.anchor ?? null,
    referenceBoundary ?? boundary.element,
    state.open && !disabled,
  )
  const shiftAlign = preventOverflow || constrainSize || matchReferenceWidth
  const size = resolveProps(
    {
      width: matchReferenceWidth
        ? undefined
        : containerWidthToPx(width === undefined ? [] : [width].flat(), null),
    },
    sizeDefs,
  )

  return {
    disabled,
    anchorElement: referenceElement,
    portalContainer: container ?? undefined,
    /** Render it next to the component's own element: where a popup with `portal={false}` renders */
    inline,
    /** A popup in place has nowhere to render until its element has mounted */
    isWaitingForContainer: portalProp === false && !container,
    theme: portalTheme.theme,
    zOffset,
    positioner: {
      side,
      align,
      'sideOffset': 4,
      'collisionPadding': 4,
      'collisionAvoidance': {
        ...getCollisionAvoidance({avoidCollisions: true, fallbackPlacements, placement}),
        align: shiftAlign ? ('shift' as const) : ('flip' as const),
      },
      'collisionBoundary': floatingBoundary ?? boundary.element ?? undefined,
      'className': menuPositioner,
      'style': {
        marginTop: margins[0] || undefined,
        marginLeft: margins[3] || undefined,
      },
      'data-reference-hidden': referenceHidden ? '' : undefined,
    },
    popup: {
      'data-ui': dataUi,
      'data-testid': dataTestId,
      ...portalTheme.attributes,
      'data-overflow': overflow,
      'data-constrain-size': constrainSize || matchReferenceWidth ? '' : undefined,
      'data-match-width': matchReferenceWidth ? '' : undefined,
      'data-radius': baseValue(radius),
      'data-shadow': baseValue(shadow),
      'className': clsx(portalTheme.className, menuPopup, size.className, className),
      'style': {
        ...size.style,
        '--kit-popover-margin-x': `${margins[1] + margins[3]}px`,
        '--kit-popover-margin-y': `${margins[0] + margins[2]}px`,
        ...style,
      } as CSSProperties,
    },
  }
}

/**
 * A layer of its own, above the layer the popup renders in, so that a popup stacks above its
 * parent (a dialog, a menu) and only the topmost one answers Escape. Render it inside the Base UI
 * portal: `children` receives the z-index for the positioner.
 *
 * @internal
 */
export function PopupLayer(props: {
  /** Whether the layer takes part in the layer stack: `false` for the popup of a closed menu */
  active?: boolean
  children: (zIndex: number) => ReactNode
  theme: KitTheme
  zOffset: number | number[]
}) {
  return (
    <PortalThemeProvider theme={props.theme}>
      <LayerProvider active={props.active} zOffset={props.zOffset}>
        <PopupLayerChildren>{props.children}</PopupLayerChildren>
      </LayerProvider>
    </PortalThemeProvider>
  )
}

function PopupLayerChildren(props: {children: (zIndex: number) => ReactNode}) {
  return props.children(useLayer().zIndex)
}

/**
 * The surface a menu opens in: a Base UI popover (portal, positioner and popup) anchored to
 * `anchorElement`. Dismissal is not Base UI's: the `Menu` inside owns Escape, clicks outside and
 * focus leaving, because its callbacks are part of the `Menu` API. The menu is rendered from the
 * first time it opens, or the button gets focus or the pointer (as in `@sanity/ui`), and stays
 * mounted while closed, under a hidden `Activity`: its Escape and outside press handling is
 * switched off and its layer is inactive.
 *
 * @internal
 */
export function MenuPopover(props: {
  anchorElement: HTMLElement | null
  children: ReactNode
  defaultPlacement?: MenuPopoverPlacement
  open: boolean
  popover?: MenuPopoverProps
}) {
  const {anchorElement, children, defaultPlacement = 'bottom', open, popover = {}} = props
  const parts = usePopoverParts(popover, defaultPlacement, {anchor: anchorElement, open})
  const visibility = useOverlayVisibility(open, {intent: anchorElement, lazy: true})

  if (parts.disabled) return null

  return (
    <>
      {parts.inline}
      {parts.isWaitingForContainer ? null : (
        <BasePopover.Root
          open={open}
          modal={false}
          onOpenChange={keepOpenState}
          onOpenChangeComplete={visibility.onOpenChangeComplete}
        >
          {visibility.rendered ? (
            <BasePopover.Portal
              className={popupPortal}
              container={parts.portalContainer}
              keepMounted
            >
              <PopupLayer active={open} theme={parts.theme} zOffset={parts.zOffset}>
                {(zIndex) => (
                  <Activity mode={visibility.mode}>
                    <BasePopover.Positioner
                      anchor={parts.anchorElement ?? anchorElement}
                      {...parts.positioner}
                      // See the positioner of `Popover`: the content has to be there to focus as
                      // soon as `open` is
                      hidden={false}
                      style={{...parts.positioner.style, ...CLOSED_POINTER_EVENTS, zIndex}}
                    >
                      <BasePopover.Popup
                        initialFocus={false}
                        finalFocus={false}
                        role="presentation"
                        {...parts.popup}
                      >
                        {children}
                      </BasePopover.Popup>
                    </BasePopover.Positioner>
                  </Activity>
                )}
              </PopupLayer>
            </BasePopover.Portal>
          ) : null}
        </BasePopover.Root>
      )}
    </>
  )
}
