import {primitives, semantic} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {
  Popover as UiPopover,
  PopoverArrow,
  PopoverContent,
  PopoverTrigger,
} from '@ui-sdk/react/popover'
import {type HTMLProps, type ReactNode, type Ref} from 'react'

import {parsePlacement, type Placement} from '../interactive/placement'
import {paddingStyles, type Radius, radiusStyles, type Responsive} from '../interactive/responsive'
import {shared} from '../interactive/styles'
import {type CardTone, surfaceToneStyle} from '../interactive/tone'
import {type StyleXArg} from '../interactive/types'
import {sx} from '../sx'
import {Layer} from './Layer'

const styles = stylex.create({
  content: {
    boxSizing: 'border-box',
    // The UI SDK positions the popup against its trigger and sizes it to the room it has left.
    maxWidth: 'calc(100vw - 16px)',
  },
  contents: {
    display: 'contents',
  },
  matchWidth: {
    width: 'var(--anchor-width)',
  },
  width: (width: string) => ({width}),
  overflow: (overflow: string) => ({overflow}),
  noShadow: {
    boxShadow: 'none',
  },
  dark: {colorScheme: 'dark'},
  light: {colorScheme: 'light'},
  arrow: {
    backgroundColor: semantic['--sanity-color-surface-default-bg'],
    height: primitives['--sanity-space-2'],
    transform: 'rotate(45deg)',
    width: primitives['--sanity-space-2'],
  },
})

const SHADOWS = [
  undefined,
  semantic['--sanity-elevation-1'],
  semantic['--sanity-elevation-2'],
  semantic['--sanity-elevation-3'],
  semantic['--sanity-elevation-4'],
  semantic['--sanity-elevation-5'],
] as const

const shadowStyles = stylex.create({
  elevation: (boxShadow: string) => ({boxShadow}),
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
  /** Popups render in place, in the top layer, so there is nothing to portal. */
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
 * `open` is true. The caller owns `open`: the UI SDK popover is controlled and never closes itself,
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
    portal: _portal,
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
  const widthValue = Array.isArray(width) ? width[0] : width
  const surface: StyleXArg[] = [
    shared.popupSurface,
    shared.surfaceVars,
    surfaceToneStyle(tone),
    SHADOWS[shadow] ? shadowStyles.elevation(SHADOWS[shadow]) : styles.noShadow,
    animate && shared.popupMotion,
    styles.content,
    scheme === 'dark' && styles.dark,
    scheme === 'light' && styles.light,
    matchReferenceWidth && styles.matchWidth,
    typeof widthValue === 'number' && styles.width(`${widthValue}px`),
    overflow !== undefined && styles.overflow(overflow),
    radiusStyles(radius),
    paddingStyles(padding),
    xstyle,
  ]

  const trigger = children && !referenceElement ? <PopoverTrigger render={children} /> : null

  return (
    <UiPopover dismissible={false} modal={modal} open={disabled ? false : open}>
      {trigger}
      <PopoverContent
        {...rest}
        {...sx(surface, className, style)}
        align={align}
        anchor={referenceElement}
        initialFocus="none"
        ref={ref}
        side={side}
        sideOffset={4}
      >
        <Layer {...sx(styles.contents)} onActivate={onActivate} zOffset={zOffset}>
          {content}
        </Layer>
        {arrow ? <PopoverArrow {...sx(styles.arrow)} /> : null}
      </PopoverContent>
    </UiPopover>
  )
}
