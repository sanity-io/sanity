import {Popover as BasePopover} from '@base-ui/react/popover'
import {clsx} from 'clsx'
import {type CSSProperties, type ReactNode} from 'react'

import {useBoundaryElement, useLayer, usePortal} from './layerContract'
import {menuPopup, menuPositioner} from './MenuPopover.css'
import {surfaceTone} from './surfaceTone.css'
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
 * working. `animate`, `arrow`, `modal`, `scheme`'s inheritance and `zOffset` have no effect here:
 * the layer decides the stacking, and a menu popup has no arrow.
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
  /** The popup is always rendered into the portal element (`document.body` without one) */
  'portal'?: boolean
  'preventOverflow'?: boolean
  'radius'?: number | 'full' | (number | 'full')[]
  'referenceBoundary'?: HTMLElement | null
  'referenceElement'?: HTMLElement | null
  'scheme'?: 'light' | 'dark'
  'shadow'?: number | number[]
  'tone'?: 'default' | 'transparent' | 'primary' | 'positive' | 'caution' | 'critical' | 'suggest'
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
  const {
    className,
    constrainSize,
    disabled,
    floatingBoundary,
    matchReferenceWidth,
    overflow = 'auto',
    placement = defaultPlacement,
    preventOverflow,
    radius,
    referenceBoundary,
    referenceElement,
    scheme,
    shadow,
    style,
    tone = 'default',
    width,
    ...rest
  } = popover
  const layer = useLayer()
  const portal = usePortal()
  const boundary = useBoundaryElement()
  const {side, align} = parsePlacement(placement)
  const collisionBoundary = floatingBoundary ?? boundary.element ?? undefined
  const anchor = referenceElement ?? anchorElement
  const dataTestId = rest['data-testid']
  const dataUi = rest['data-ui']

  if (disabled) return null

  return (
    <BasePopover.Root open={open} modal={false} onOpenChange={keepOpenState}>
      <BasePopover.Portal container={portal.element ?? undefined}>
        <BasePopover.Positioner
          anchor={anchor}
          side={side}
          align={align}
          sideOffset={4}
          collisionPadding={4}
          collisionAvoidance={{
            side: 'flip',
            align: preventOverflow || constrainSize || matchReferenceWidth ? 'shift' : 'flip',
          }}
          collisionBoundary={collisionBoundary}
          className={menuPositioner}
          style={{zIndex: layer.zIndex}}
        >
          <BasePopover.Popup
            initialFocus={false}
            finalFocus={false}
            role="presentation"
            data-ui={dataUi}
            data-testid={dataTestId}
            data-tone={tone}
            data-scheme={scheme}
            data-overflow={overflow}
            data-constrain-size={constrainSize || matchReferenceWidth ? '' : undefined}
            data-match-width={matchReferenceWidth ? '' : undefined}
            data-radius={baseValue(radius)}
            data-shadow={baseValue(shadow)}
            className={clsx(surfaceTone[tone], menuPopup, className)}
            style={typeof width === 'number' ? {...style, width} : style}
          >
            {children}
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  )
}
