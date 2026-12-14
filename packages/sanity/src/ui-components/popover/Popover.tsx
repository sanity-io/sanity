import {usePopover} from '@astryxdesign/core/Popover'
import * as stylex from '@stylexjs/stylex'
import {
  cloneElement,
  type CSSProperties,
  type HTMLProps,
  type ReactNode,
  type Ref,
  type RefAttributes,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'

import {type Placement, toAstryxPlacement} from '../_shared/placement'
import {spacePx} from '../_shared/space'
import {type StateTone, themeTone} from '../_shared/tones'

const styles = stylex.create({
  content: {
    boxSizing: 'border-box',
    minWidth: 0,
    maxWidth: '100%',
  },
})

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
  referenceElement?: HTMLElement | null
  tone?: StateTone | 'transparent'
  /** A container width index (`0` to `5`), or `auto`. */
  width?: 'auto' | 0 | 1 | 2 | 3 | 4 | 5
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

function setRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === 'function') ref(value)
  else if (ref) (ref as {current: T | null}).current = value
}

/** Clones `element` with a ref that reports to `onElement` and to the ref it already had. */
function withElementRef(
  element: React.JSX.Element,
  onElement: (element: HTMLElement | null) => void,
) {
  const ownRef = (element.props as {ref?: Ref<HTMLElement>}).ref
  return cloneElement(element as React.ReactElement<{ref?: Ref<HTMLElement>}>, {
    ref: (node: HTMLElement | null) => {
      onElement(node)
      setRef(ownRef, node)
    },
  })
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
    width = 'auto',
    matchReferenceWidth,
    className,
    style,
    // Props with no Astryx counterpart, taken out so they do not reach the DOM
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
  const {placement, alignment} = toAstryxPlacement(placementProp)

  const {render: renderPopover, show: showPopover, hide: hidePopover} = usePopover({
    anchorRef,
    hasAutoFocus: false,
    hasCloseButton: false,
    hasEscapeDismiss: false,
    hasLightDismiss: false,
    isModal: false,
    padding: 0,
    role: 'none',
  })

  const show = useEffectEvent(() => showPopover({skipAutoFocus: true}))
  const hide = useEffectEvent(() => hidePopover())

  useLayoutEffect(() => {
    anchorRef.current = referenceElement ?? childElement
    if (open && !disabled) show()
    else hide()
  }, [childElement, disabled, open, referenceElement])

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
      {children ? withElementRef(children, setChildElement) : null}
      {renderPopover(body, {placement, alignment})}
    </>
  )
}
