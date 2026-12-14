import {primitives, semantic} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {Popover as UiPopover, PopoverArrow, PopoverContent} from '@ui-sdk/react/popover'
import {cloneElement, type HTMLProps, type ReactNode, type Ref, useMemo, useState} from 'react'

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
  matchWidth: {
    width: 'var(--anchor-width)',
  },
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

/** @public */
export type PopoverWidth = number | 'auto'

/** @public */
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
  fallbackPlacements?: Placement[]
  /** Popups stay inside the viewport on their own, so a boundary has no effect. */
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
  /** When set, the popover is positioned against it, and `children` isn't rendered. */
  referenceBoundary?: HTMLElement | null
  referenceElement?: HTMLElement | null
  ref?: Ref<HTMLDivElement>
  scheme?: 'light' | 'dark'
  shadow?: number
  tone?: CardTone
  width?: PopoverWidth | PopoverWidth[]
  zOffset?: number | number[]
}

/**
 * Same props as v4's `Popover`: `content` shows beside `children` (or `referenceElement`) while
 * `open` is true. `children` is only the anchor, so it keeps its own element, role and `id`: it is
 * not made a trigger. The caller owns `open`: the UI SDK popover is controlled and never closes itself,
 * so Escape and outside presses still need the call site's own handlers, as with v4.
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
    floatingBoundary: _floatingBoundary,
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
    xstyle,
    zOffset,
    ...rest
  } = props
  const {align, side} = parsePlacement(placement)
  const container = usePopupContainer(portal)
  const surface: StyleXArg[] = [
    shared.popupSurface,
    shared.surfaceVars,
    surfaceToneStyle(tone),
    layoutStyles({shadow}),
    animate && shared.popupMotion,
    styles.content,
    scheme === 'dark' && styles.dark,
    scheme === 'light' && styles.light,
    matchReferenceWidth && styles.matchWidth,
    popupWidthStyles(width ?? 'auto'),
    overflow !== undefined && styles.overflow(overflow),
    radiusStyles(radius),
    paddingStyles(padding),
    xstyle,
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
      <UiPopover dismissible={false} modal={modal} open={disabled ? false : open}>
        <PopoverContent
          {...rest}
          {...sx(surface, className, style)}
          align={align}
          anchor={referenceElement ?? childElement}
          container={container}
          data-ui="Popover"
          initialFocus="none"
          ref={ref}
          side={side}
          sideOffset={4}
        >
          <Layer xstyle={styles.contents} onActivate={onActivate} zOffset={zOffset}>
            {content}
          </Layer>
          {arrow ? <PopoverArrow {...sx(styles.arrow)} /> : null}
        </PopoverContent>
      </UiPopover>
    </>
  )
}
