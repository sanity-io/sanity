import {usePopover} from '@astryxdesign/core/Popover'
import * as stylex from '@stylexjs/stylex'
import {
  type CSSProperties,
  type HTMLProps,
  type ReactNode,
  type RefAttributes,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {createPortal} from 'react-dom'

import {type Placement, toAstryxPlacement} from '../_shared/placement'
import {spacePx} from '../_shared/space'
import {type StateTone, themeTone} from '../_shared/tones'
import {withElementRef} from '../_shared/withElementRef'

const styles = stylex.create({
  content: {
    boxSizing: 'border-box',
    minWidth: 0,
    maxWidth: '100%',
  },
})

/** Not an element, though typed as one: a text cursor, for instance, only has a rectangle. */
function isVirtual(reference: unknown): boolean {
  return reference !== null && reference !== undefined && !(reference instanceof Element)
}

/** @internal */
export type PopoverProps = {
  /** The element the popover is anchored to. Use `referenceElement` for one you do not render. */
  children?: React.JSX.Element
  content?: ReactNode
  disabled?: boolean
  /** Astryx flips a popover that does not fit by itself, so the list is not needed. */
  fallbackPlacements?: Placement[]
  /** Astryx keeps a popover inside the viewport, so a boundary has no effect. */
  floatingBoundary?: HTMLElement | null
  referenceBoundary?: HTMLElement | null
  /** The popover grows no wider than its reference element. */
  matchReferenceWidth?: boolean
  /** Astryx constrains the size of a popover to the viewport by itself. */
  constrainSize?: boolean
  preventOverflow?: boolean
  modal?: boolean
  open?: boolean
  overflow?: CSSProperties['overflow']
  /** A `@sanity/ui` 4 spacing index. */
  padding?: number
  placement?: Placement
  /** Popovers render in the top layer, so there is no portal to pick. */
  portal?: boolean | string
  /**
   * An element, or a virtual one that only has a `getBoundingClientRect()` (a text cursor): the
   * popover anchors to a hidden box placed at that rectangle.
   */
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
    fallbackPlacements: _fallbackPlacements,
    floatingBoundary: _floatingBoundary,
    referenceBoundary: _referenceBoundary,
    constrainSize: _constrainSize,
    preventOverflow: _preventOverflow,
    modal: _modal,
    portal: _portal,
    animate: _animate,
    arrow: _arrow,
    zOffset: _zOffset,
    scheme: _scheme,
    radius: _radius,
    shadow: _shadow,
    __unstable_margins,
    ...rest
  } = props
  const anchorRef = useRef<Element | null>(null)
  const [childElement, setChildElement] = useState<HTMLElement | null>(null)
  const virtualAnchorRef = useRef<HTMLDivElement | null>(null)
  const isVirtualReference = isVirtual(referenceElement)
  const {placement, alignment} = toAstryxPlacement(placementProp)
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

  useLayoutEffect(() => {
    const virtualAnchor = virtualAnchorRef.current
    if (isVirtualReference && referenceElement && virtualAnchor) {
      const rect = referenceElement.getBoundingClientRect()
      virtualAnchor.style.left = `${rect.left}px`
      virtualAnchor.style.top = `${rect.top}px`
      virtualAnchor.style.width = `${rect.width}px`
      virtualAnchor.style.height = `${rect.height}px`
      anchorRef.current = virtualAnchor
    } else {
      anchorRef.current = referenceElement instanceof Element ? referenceElement : childElement
    }
    if (open && !disabled) show()
    else hide()
  }, [childElement, disabled, isVirtualReference, open, referenceElement])

  const surfaceTone = tone && tone !== 'default' ? themeTone(tone as StateTone) : undefined
  const surface: CSSProperties | undefined =
    tone && tone !== 'default'
      ? {
          backgroundColor: `var(--sanity-color-surface-${tone === 'neutral' ? 'default' : surfaceTone}-bg)`,
          color: `var(--sanity-color-surface-${tone === 'neutral' ? 'default' : surfaceTone}-fg)`,
        }
      : undefined

  const {className: styleClassName, style: styleProps} = stylex.props(styles.content)

  const body = (
    <div
      {...rest}
      className={[styleClassName, className].filter(Boolean).join(' ')}
      data-ui="Popover"
      ref={ref}
      style={{
        ...styleProps,
        ...surface,
        padding: padding ? spacePx(padding) : undefined,
        overflow,
        width: width === 'auto' ? undefined : `var(--sanity-container-${width})`,
        maxWidth: matchReferenceWidth ? 'anchor-size(width)' : undefined,
        ...style,
      }}
    >
      {content}
    </div>
  )

  return (
    <>
      {children ? withElementRef(children, {}, setChildElement) : null}
      {isVirtualReference
        ? createPortal(
            // Transparent, not `visibility: hidden`: a popover is hidden while its anchor is
            <div
              aria-hidden="true"
              ref={virtualAnchorRef}
              style={{opacity: 0, pointerEvents: 'none', position: 'fixed'}}
            />,
            document.body,
          )
        : null}
      {renderPopover(body, {placement, alignment})}
    </>
  )
}
