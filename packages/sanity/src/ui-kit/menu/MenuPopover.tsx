import {Popover as BasePopover} from '@base-ui/react/popover'
import {clsx} from 'clsx'
import {type CSSProperties, type ReactNode} from 'react'

import {useBoundaryElement} from '../layer/BoundaryElementProvider'
import {LAYER_Z_OFFSET} from '../layer/constants'
import {LayerProvider} from '../layer/LayerProvider'
import {usePopupContainer} from '../layer/Portal'
import {popupPortal} from '../layer/Portal.css'
import {useLayer} from '../layer/useLayer'
import {getCollisionAvoidance} from '../overlays/placement'
import {useReferenceHidden} from '../overlays/useReferenceHidden'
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
   * Where the popup renders: the portal element (`document.body` without one), or, for `false`,
   * in place
   */
  'portal'?: boolean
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
  'width'?: number | 'auto'
  'zOffset'?: number | number[]
  'className'?: string
  'style'?: CSSProperties
  'data-testid'?: string
  'data-ui'?: string
}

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
      'className': clsx(portalTheme.className, menuPopup, className),
      'style': typeof width === 'number' ? {...style, width} : style,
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
  children: (zIndex: number) => ReactNode
  theme: KitTheme
  zOffset: number | number[]
}) {
  return (
    <PortalThemeProvider theme={props.theme}>
      <LayerProvider zOffset={props.zOffset}>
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
 * focus leaving, because its callbacks are part of the `Menu` API.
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

  if (parts.disabled) return null

  return (
    <>
      {parts.inline}
      {parts.isWaitingForContainer ? null : (
        <BasePopover.Root open={open} modal={false} onOpenChange={keepOpenState}>
          <BasePopover.Portal className={popupPortal} container={parts.portalContainer}>
            <PopupLayer theme={parts.theme} zOffset={parts.zOffset}>
              {(zIndex) => (
                <BasePopover.Positioner
                  anchor={parts.anchorElement ?? anchorElement}
                  {...parts.positioner}
                  style={{zIndex}}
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
              )}
            </PopupLayer>
          </BasePopover.Portal>
        </BasePopover.Root>
      )}
    </>
  )
}
