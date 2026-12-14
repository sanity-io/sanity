import {usePopover} from '@astryxdesign/core/Popover'
import {usePortal} from '@sanity/ui'
import * as stylex from '@stylexjs/stylex'
import {
  Activity,
  type CSSProperties,
  type HTMLProps,
  type ReactNode,
  type RefAttributes,
  useCallback,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {createPortal} from 'react-dom'

import {type Placement} from '../_shared/placement'
import {spacePx} from '../_shared/space'
import {type StateTone, themeTone} from '../_shared/tones'
import {withElementRef} from '../_shared/withElementRef'
import {useAnchoredLayout} from './useAnchoredLayout'

const styles = stylex.create({
  content: {
    boxSizing: 'border-box',
    minWidth: 0,
    maxWidth: '100%',
    // The layer's own max height holds back the layer, not this box, which the content would
    // overflow instead of scrolling inside (v4's `constrainSize`)
    maxHeight: 'calc(100dvb - var(--spacing-4) - var(--spacing-4))',
  },
})

/**
 * Astryx wants an element to anchor a popover to, so a `referenceElement` that is only an object
 * with a `getBoundingClientRect` (the `@sanity/ui` 4 "virtual element": a text selection, a range)
 * gets a stand-in element placed at its rectangle. The popover itself is placed against the
 * rectangle.
 */
function isVirtualElement(reference: HTMLElement): boolean {
  return !('nodeType' in reference)
}

function placeStandIn(element: HTMLElement, reference: HTMLElement): void {
  const rect = reference.getBoundingClientRect()
  Object.assign(element.style, {
    height: `${rect.height}px`,
    left: `${rect.left}px`,
    top: `${rect.top}px`,
    width: `${rect.width}px`,
  })
}

function createStandIn(reference: HTMLElement): HTMLElement {
  const element = document.createElement('div')
  element.setAttribute('aria-hidden', 'true')
  // Not `visibility: hidden`: the popover is hidden along with an anchor that is
  Object.assign(element.style, {opacity: '0', pointerEvents: 'none', position: 'fixed'})
  placeStandIn(element, reference)
  document.body.append(element)
  return element
}

const CUSTOM_POSITIONING = {positioning: 'custom'} as const

/** @internal */
export type PopoverProps = {
  /** The element the popover is anchored to. Use `referenceElement` for one you do not render. */
  children?: React.JSX.Element
  content?: ReactNode
  disabled?: boolean
  /**
   * Placements to try, in order, when the content does not fit beside the anchor inside
   * `floatingBoundary` (the viewport without one). Defaults to the opposite side.
   */
  fallbackPlacements?: Placement[]
  /**
   * The popover stays inside this element instead of the viewport: it takes the first placement
   * with room for its content and its height is capped to that room.
   */
  floatingBoundary?: HTMLElement | null
  /** The popover hides while its anchor is scrolled out of this element. */
  referenceBoundary?: HTMLElement | null
  /** The popover grows no wider than its reference element. */
  matchReferenceWidth?: boolean
  /** A popover is always constrained to the room beside its anchor. */
  constrainSize?: boolean
  preventOverflow?: boolean
  modal?: boolean
  open?: boolean
  overflow?: CSSProperties['overflow']
  /** A `@sanity/ui` 4 spacing index. */
  padding?: number
  placement?: Placement
  /**
   * Renders the popover into the element of the nearest `PortalProvider` (the one named by a string,
   * when given one) instead of next to its anchor. Native events of a portalled popover then do
   * not bubble to the DOM ancestors of its anchor, as with the `@sanity/ui` 4 popover.
   */
  portal?: boolean | string
  referenceElement?: HTMLElement | null
  tone?: StateTone | 'transparent'
  /**
   * A container width index (`0` to `5`), or `auto`. A list of them, one for each breakpoint, takes
   * the last one.
   */
  width?: 'auto' | number | ('auto' | number)[]
  /** Not used: the popover leaves the focus where it is, as the caller moves it. */
  autoFocus?: boolean
  animate?: boolean
  arrow?: boolean
  zOffset?: number | number[]
  /** Not used: a popover follows the colour scheme of the page. */
  scheme?: 'light' | 'dark'
  /** Not used: Astryx paints the popover's own radius and shadow. */
  radius?: number | number[]
  shadow?: number | number[]
  __unstable_margins?: unknown
}

/**
 * Customized Astryx popover that keeps the contract of the `@sanity/ui` 4 `Popover` the studio
 * used: it is open when `open` says so, anchored to its child or to `referenceElement`, and the
 * caller closes it. It never dismisses itself on an outside click or Escape.
 *
 * @internal
 */
export function Popover(
  props: PopoverProps &
    Omit<HTMLProps<HTMLDivElement>, 'as' | 'children' | 'content' | 'width' | 'ref'> &
    RefAttributes<HTMLDivElement>,
) {
  const {
    ref,
    children,
    content,
    disabled,
    open,
    overflow,
    padding = 0,
    placement: placementProp = 'bottom',
    referenceElement,
    tone,
    width: widthProp = 'auto',
    matchReferenceWidth,
    className,
    style,
    // Props with no Astryx counterpart, taken out so they do not reach the DOM
    autoFocus: _autoFocus,
    fallbackPlacements,
    floatingBoundary,
    referenceBoundary,
    constrainSize: _constrainSize,
    preventOverflow: _preventOverflow,
    modal: _modal,
    portal,
    animate: _animate,
    arrow: _arrow,
    zOffset: _zOffset,
    scheme: _scheme,
    radius: _radius,
    shadow: _shadow,
    __unstable_margins,
    ...rest
  } = props
  // The v4 portal context also carries what the gap kit's `PortalProvider` sets, so it sees the
  // innermost portal of either stack while ported and unported surfaces mix (leaves in phase D)
  const portalContext = usePortal()
  // As v4's `Portal` does: a named portal nobody provides (and no `default` one) renders nothing
  const portalElement = portal
    ? (typeof portal === 'string' ? portalContext.elements?.[portal] : portalContext.element) ||
      portalContext.elements?.default ||
      null
    : null
  const anchorRef = useRef<Element | null>(null)
  const [childElement, setChildElement] = useState<HTMLElement | null>(null)
  const [bodyElement, setBodyElement] = useState<HTMLDivElement | null>(null)
  const isShown = Boolean(open) && !disabled
  const width = Array.isArray(widthProp) ? (widthProp.at(-1) ?? 'auto') : widthProp

  const {
    render: renderPopover,
    show: showPopover,
    hide: hidePopover,
  } = usePopover({
    anchorRef,
    hasAutoFocus: false,
    hasCloseButton: false,
    hasEscapeDismiss: false,
    hasLightDismiss: false,
    isModal: false,
    padding: 0,
    role: 'none',
    // The `@sanity/ui` popover never held the focus: Tab moves on through the page, and the caller
    // decides where the focus goes
    tabBehavior: 'pageOrder',
  })

  const show = useEffectEvent(() => showPopover({skipAutoFocus: true}))
  const hide = useEffectEvent(() => hidePopover())

  // Astryx places a layer with CSS anchor positioning, which older engines lack and Firefox gets
  // wrong for an anchor in a scrolled container: the popover is placed with measured coordinates
  const layout = useAnchoredLayout({
    anchor: referenceElement ?? childElement,
    body: bodyElement,
    fallbackPlacements,
    floatingBoundary,
    isShown,
    placement: placementProp,
    referenceBoundary,
  })
  const isVisible = isShown && !layout.hidden
  // Closed content goes hidden only after `hidePopover()` ran: hiding it first would move the focus
  // out of the popover before the popover could hand it back to the element it came from
  const [isContentActive, setIsContentActive] = useState(isVisible)

  useLayoutEffect(() => {
    const standIn =
      referenceElement && isVirtualElement(referenceElement)
        ? createStandIn(referenceElement)
        : null
    anchorRef.current = standIn ?? referenceElement ?? childElement
    if (isVisible) show()
    else hide()
    // oxlint-disable-next-line react/set-state-in-effect -- follows the native popover, which must hide before its content does
    setIsContentActive(isVisible)

    // A virtual element's rectangle moves with scrolling and editing, and nothing tells the
    // stand-in: it follows the rectangle every frame while the popover is open
    let frame = 0
    if (standIn && referenceElement && isVisible) {
      const follow = () => {
        placeStandIn(standIn, referenceElement)
        frame = requestAnimationFrame(follow)
      }
      frame = requestAnimationFrame(follow)
    }
    return () => {
      cancelAnimationFrame(frame)
      standIn?.remove()
    }
  }, [childElement, isVisible, referenceElement])

  const surfaceTone = tone && tone !== 'default' ? themeTone(tone as StateTone) : undefined
  const surface: CSSProperties | undefined =
    tone && tone !== 'default'
      ? {
          backgroundColor: `var(--sanity-color-surface-${tone === 'neutral' ? 'default' : surfaceTone}-bg)`,
          color: `var(--sanity-color-surface-${tone === 'neutral' ? 'default' : surfaceTone}-fg)`,
        }
      : undefined

  const {className: styleClassName, style: styleProps} = stylex.props(styles.content)

  // Keeps its identity while `ref` does, so a ref callback of the caller (a motion component's)
  // is not detached and attached again on every render
  const handleBodyRef = useCallback(
    (element: HTMLDivElement | null) => {
      setBodyElement(element)
      if (typeof ref === 'function') return ref(element)
      if (ref) ref.current = element
      return undefined
    },
    [ref],
  )

  const body = (
    <div
      {...rest}
      className={[styleClassName, className].filter(Boolean).join(' ')}
      data-ui="Popover"
      ref={handleBodyRef}
      style={{
        ...styleProps,
        ...surface,
        padding: padding ? spacePx(padding) : undefined,
        maxHeight: layout.maxHeight,
        overflow: overflow ?? (layout.maxHeight === undefined ? undefined : 'auto'),
        width: width === 'auto' ? undefined : `var(--sanity-container-${width})`,
        maxWidth: matchReferenceWidth ? layout.anchorWidth : undefined,
        ...style,
      }}
    >
      {/* Closed content stays mounted with its state but runs no effects, as v4's popovers did:
          effects inside a closed menu (permission checks, subscriptions) wait until it opens */}
      <Activity mode={isVisible || isContentActive ? 'visible' : 'hidden'}>{content}</Activity>
    </div>
  )

  return (
    <>
      {children ? withElementRef(children, {}, setChildElement) : null}
      {portal
        ? portalElement && createPortal(renderPopover(body, CUSTOM_POSITIONING), portalElement)
        : renderPopover(body, CUSTOM_POSITIONING)}
    </>
  )
}
