import {primitives, semantic} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {Popover as UiPopover, PopoverArrow, PopoverContent} from '@ui-sdk/react/popover'
import {
  cloneElement,
  type HTMLProps,
  type ReactNode,
  type Ref,
  useEffect,
  useMemo,
  useState,
} from 'react'

import {mergeRefs} from '../interactive/helpers'
import {parsePlacement, type Placement} from '../interactive/placement'
import {
  paddingStyles,
  popupWidthStyles,
  type Radius,
  radiusStyles,
  type Responsive,
} from '../interactive/responsive'
import {shared} from '../interactive/styles'
import {type CardTone, surfaceToneStyle} from '../interactive/tone'
import {type StyleXArg} from '../interactive/types'
import {layoutStyles} from '../primitives/layout'
import {sx} from '../sx'
import {Layer} from './Layer'
import {usePopupContainer} from './Portal'

const styles = stylex.create({
  content: {
    boxSizing: 'border-box',
  },
  contents: {
    display: 'contents',
  },
  // The popup is a flex column that clips, so the wrapper is the one element that scrolls, as in v4.
  frame: {
    display: 'flex',
    flexDirection: 'column',
    overflow: 'clip',
  },
  wrapper: {
    boxSizing: 'border-box',
    display: 'flex',
    flexBasis: 'auto',
    flexDirection: 'column',
    flexGrow: 1,
    flexShrink: 1,
    minHeight: 0,
  },
  matchWidth: {
    width: 'var(--anchor-width)',
  },
  overflowAuto: {overflow: 'auto'},
  overflowHidden: {overflow: 'hidden'},
  overflowVisible: {overflow: 'visible'},
  overflowClip: {overflow: 'clip'},
  overflowScroll: {overflow: 'scroll'},
  overflow: (overflow: string) => ({overflow}),
  dark: {colorScheme: 'dark'},
  light: {colorScheme: 'light'},
  arrow: {
    backgroundColor: semantic['--sanity-color-surface-default-bg'],
    height: primitives['--sanity-space-2'],
    transform: 'rotate(45deg)',
    width: primitives['--sanity-space-2'],
  },
})

const DEFAULT_COLLISION_PADDING = 8

/** The `overflow` of the wrapper: a static style for the usual values, so no inline variable. */
function overflowStyle(overflow: string = 'auto'): StyleXArg {
  switch (overflow) {
    case 'auto':
      return styles.overflowAuto
    case 'hidden':
      return styles.overflowHidden
    case 'visible':
      return styles.overflowVisible
    case 'clip':
      return styles.overflowClip
    case 'scroll':
      return styles.overflowScroll
    default:
      return styles.overflow(overflow)
  }
}

/**
 * The room to keep from the top and bottom of the window so the popup stays inside `boundary`
 * (the UI SDK only keeps a popup inside the window, with one padding for every edge). The padding
 * is the larger of the boundary's top and bottom insets, so the horizontal edges are kept at least
 * that far too, which is harmless for a pane-sized boundary.
 */
export function useBoundaryPadding(
  boundary: HTMLElement | null | undefined,
  open: boolean,
): number {
  const [measured, setMeasured] = useState(DEFAULT_COLLISION_PADDING)

  useEffect(() => {
    if (!boundary || !open) return undefined
    const measure = () => {
      const rect = boundary.getBoundingClientRect()
      if (rect.width === 0 && rect.height === 0) {
        setMeasured(DEFAULT_COLLISION_PADDING)
        return
      }
      const inset = Math.max(rect.top, window.innerHeight - rect.bottom)
      const capped = Math.min(Math.ceil(inset), Math.floor(window.innerHeight / 3))
      setMeasured(Math.max(DEFAULT_COLLISION_PADDING, capped))
    }
    // Observing reports the boundary's size once straight away, which is the first measurement
    const observer = new ResizeObserver(measure)
    observer.observe(boundary)
    window.addEventListener('resize', measure)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [boundary, open])

  return boundary && open ? measured : DEFAULT_COLLISION_PADDING
}

/** @public */
export type PopoverWidth = number | 'auto'

/** @internal */
export interface PopoverProps extends Omit<
  HTMLProps<HTMLDivElement>,
  'as' | 'children' | 'content' | 'width' | 'ref'
> {
  /** StyleX styles from the caller, applied last. */
  xstyle?: stylex.StyleXStyles
  /** @beta */
  __unstable_margins?: [number, number, number, number]
  animate?: boolean
  arrow?: boolean
  children?: React.JSX.Element
  /** Popups always stay inside the viewport: they flip and shift on their own. */
  constrainSize?: boolean
  content?: ReactNode
  disabled?: boolean
  /** The UI SDK only flips to the opposite side, so a list of fallbacks has no effect. */
  fallbackPlacements?: Placement[]
  /**
   * Keeps the popup clear of the window edges the boundary leaves out, above and below it (a pane's
   * sticky header and footer). The sides are not constrained.
   */
  floatingBoundary?: HTMLElement | null
  matchReferenceWidth?: boolean
  modal?: boolean
  onActivate?: (props: {activeElement: HTMLElement | null}) => void
  open?: boolean
  overflow?: string
  padding?: Responsive<number>
  placement?: Placement
  /** Where the popup's DOM node goes, as with v4. It shows in the top layer wherever it is. */
  portal?: boolean | string
  preventOverflow?: boolean
  radius?: Responsive<Radius>
  /** Has no effect: the popup is not hidden when its reference scrolls out of the boundary. */
  referenceBoundary?: HTMLElement | null
  /** When set, the popover is positioned against it, and `children` isn't rendered. */
  referenceElement?: HTMLElement | null
  ref?: Ref<HTMLDivElement>
  scheme?: 'light' | 'dark'
  shadow?: number
  tone?: CardTone
  width?: PopoverWidth | PopoverWidth[]
  /** StyleX styles for the element that holds `content` and scrolls (`data-ui="Popover__wrapper"`). */
  wrapperXstyle?: stylex.StyleXStyles
  zOffset?: number | number[]
}

/**
 * Same props as v4's `Popover`: `content` shows beside `children` (or `referenceElement`) while
 * `open` is true. `children` is only the anchor, so it keeps its own element, role and `id`: it is
 * not made a trigger. The caller owns `open`: the UI SDK popover is controlled and never closes itself,
 * so Escape and outside presses still need the call site's own handlers, as with v4.
 * @internal
 */
export function Popover(props: PopoverProps) {
  const {
    __unstable_margins: _margins,
    animate,
    arrow,
    children,
    className,
    constrainSize: _constrainSize,
    content,
    disabled,
    fallbackPlacements: _fallbackPlacements,
    floatingBoundary,
    matchReferenceWidth,
    modal = false,
    onActivate,
    open = false,
    overflow,
    padding = 0,
    placement = 'bottom',
    portal,
    preventOverflow: _preventOverflow,
    radius = 3,
    referenceBoundary: _referenceBoundary,
    referenceElement,
    ref,
    scheme,
    shadow = 3,
    style,
    tone = 'default',
    width,
    wrapperXstyle,
    xstyle,
    zOffset,
    ...rest
  } = props
  const {align, side} = parsePlacement(placement)
  const container = usePopupContainer(portal)
  const isOpen = open && !disabled
  const collisionPadding = useBoundaryPadding(floatingBoundary, isOpen)
  const surface: StyleXArg[] = [
    shared.popupSurface,
    shared.surfaceVars,
    surfaceToneStyle(tone),
    layoutStyles({shadow}),
    animate && shared.popupMotion,
    styles.content,
    styles.frame,
    scheme === 'dark' && styles.dark,
    scheme === 'light' && styles.light,
    matchReferenceWidth && styles.matchWidth,
    popupWidthStyles(width ?? 'auto'),
    radiusStyles(radius),
    xstyle,
  ]
  const wrapper: StyleXArg[] = [
    styles.wrapper,
    overflowStyle(overflow),
    paddingStyles(padding),
    wrapperXstyle,
  ]

  const childRef = children ? (children.props as {ref?: Ref<HTMLElement>}).ref : undefined
  const [childElement, setChildElement] = useState<HTMLElement | null>(null)
  const anchoredChildRef = useMemo(
    () => mergeRefs<HTMLElement>(childRef, setChildElement),
    [childRef],
  )
  const anchoredChild =
    children && !referenceElement ? cloneElement(children, {ref: anchoredChildRef}) : null

  return (
    <>
      {anchoredChild}
      <UiPopover dismissible={false} modal={modal} open={isOpen}>
        <PopoverContent
          data-ui="Popover"
          {...rest}
          {...sx(surface, className, style)}
          align={align}
          anchor={referenceElement ?? childElement}
          collisionPadding={collisionPadding}
          container={container}
          initialFocus="none"
          ref={ref}
          side={side}
          sideOffset={4}
        >
          <Layer xstyle={styles.contents} onActivate={onActivate} zOffset={zOffset}>
            <div {...sx(wrapper)} data-ui="Popover__wrapper">
              {content}
            </div>
          </Layer>
          {arrow ? <PopoverArrow {...sx(styles.arrow)} /> : null}
        </PopoverContent>
      </UiPopover>
    </>
  )
}
