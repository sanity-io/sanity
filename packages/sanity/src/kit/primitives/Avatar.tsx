import {primitives} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {Avatar as UiSdkAvatar, AvatarFallback, AvatarImage} from '@ui-sdk/react/avatar'
import {
  Children,
  cloneElement,
  isValidElement,
  type CSSProperties,
  type ElementType,
  type ReactElement,
  type ReactNode,
} from 'react'

import {sx} from '../sx'
import {channels} from './layout.styles'
import {addChannel, type Responsive, type StyleXArg} from './responsive'
import {Label} from './Text'
import {primitiveTokens} from './tokens'
import {avatarHue} from './tones.styles'
import {type KitOwnProps, type KitProps} from './types'

export type AvatarSize = 0 | 1 | 2 | 3
export type AvatarPosition = 'top' | 'bottom' | 'inside'
export type AvatarStatus = 'online' | 'editing' | 'inactive'
export type AvatarColor = keyof typeof avatarHue

const sizes = stylex.create({
  s0: {width: primitives['--sanity-size-avatar-0'], height: primitives['--sanity-size-avatar-0']},
  s1: {width: primitives['--sanity-size-avatar-1'], height: primitives['--sanity-size-avatar-1']},
  s2: {width: primitives['--sanity-size-avatar-2'], height: primitives['--sanity-size-avatar-2']},
  s3: {width: primitives['--sanity-size-avatar-3'], height: primitives['--sanity-size-avatar-3']},
})

const initialsSize = stylex.create({
  s0: {fontSize: `calc(${primitives['--sanity-size-avatar-0']} * 0.4)`},
  s1: {fontSize: `calc(${primitives['--sanity-size-avatar-1']} * 0.4)`},
  s2: {fontSize: `calc(${primitives['--sanity-size-avatar-2']} * 0.4)`},
  s3: {fontSize: `calc(${primitives['--sanity-size-avatar-3']} * 0.4)`},
})

// v4's counter is as high as an avatar and at least as wide, and grows with its number
const counterSizes = stylex.create({
  s0: {
    minWidth: primitives['--sanity-size-avatar-0'],
    height: primitives['--sanity-size-avatar-0'],
  },
  s1: {
    minWidth: primitives['--sanity-size-avatar-1'],
    height: primitives['--sanity-size-avatar-1'],
  },
  s2: {
    minWidth: primitives['--sanity-size-avatar-2'],
    height: primitives['--sanity-size-avatar-2'],
  },
  s3: {
    minWidth: primitives['--sanity-size-avatar-3'],
    height: primitives['--sanity-size-avatar-3'],
  },
})

const overlap = stylex.create({
  s0: {gridAutoColumns: `calc(${primitives['--sanity-size-avatar-0']} * 0.75)`},
  s1: {gridAutoColumns: `calc(${primitives['--sanity-size-avatar-1']} * 0.75)`},
  s2: {gridAutoColumns: `calc(${primitives['--sanity-size-avatar-2']} * 0.75)`},
  s3: {gridAutoColumns: `calc(${primitives['--sanity-size-avatar-3']} * 0.75)`},
})

const stackPadding = stylex.create({
  s0: {paddingRight: `calc(${primitives['--sanity-size-avatar-0']} * 0.25)`},
  s1: {paddingRight: `calc(${primitives['--sanity-size-avatar-1']} * 0.25)`},
  s2: {paddingRight: `calc(${primitives['--sanity-size-avatar-2']} * 0.25)`},
  s3: {paddingRight: `calc(${primitives['--sanity-size-avatar-3']} * 0.25)`},
})

const styles = stylex.create({
  root: {
    position: 'relative',
    display: 'inline-block',
    flexShrink: 0,
    boxSizing: 'border-box',
    borderRadius: '50%',
    verticalAlign: 'top',
    fontFamily: primitives['--sanity-font-family-sans'],
    fontWeight: primitives['--sanity-font-label-weight-medium'],
    userSelect: 'none',
  },
  disc: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderRadius: '50%',
    boxShadow: 'inset 0 0 0 1px color-mix(in srgb, currentColor 12%, transparent)',
  },
  noStroke: {boxShadow: 'none'},
  image: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  arrow: {
    position: 'absolute',
    left: '50%',
    width: 0,
    height: 0,
    marginLeft: -4,
    borderStyle: 'solid',
    borderColor: 'transparent',
    borderLeftWidth: 4,
    borderRightWidth: 4,
  },
  arrowBottom: {
    bottom: -4,
    borderTopWidth: 5,
    borderTopColor: 'currentColor',
    borderBottomWidth: 0,
  },
  arrowTop: {top: -4, borderBottomWidth: 5, borderBottomColor: 'currentColor', borderTopWidth: 0},
  status: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: '25%',
    height: '25%',
    borderRadius: '50%',
    backgroundColor: 'var(--card-icon-color)',
    boxShadow: '0 0 0 1px var(--card-bg-color)',
  },
  counter: {
    display: 'inline-flex',
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
    boxSizing: 'border-box',
    borderRadius: '9999px',
    paddingInline: primitives['--sanity-space-2'],
    fontFamily: primitives['--sanity-font-family-sans'],
    color: 'var(--card-muted-fg-color)',
    backgroundColor: 'var(--card-muted-bg-color)',
    boxShadow: 'inset 0 0 0 1px var(--card-border-color)',
  },
  stack: {display: 'grid', gridAutoFlow: 'column', width: 'max-content'},
})

const asAvatarSize = (value: string | number | boolean): string =>
  primitiveTokens[`--sanity-size-avatar-${Math.min(3, Math.max(0, Number(value)))}`] ?? '0px'

const SIZE_CHANNELS = {
  width: {
    styles: Object.fromEntries(
      [0, 1, 2, 3].map((n) => [String(n), sizes[`s${n}` as keyof typeof sizes]]),
    ),
    dyn: channels.width.dyn,
  },
  height: {styles: {}, dyn: channels.height.dyn},
}

function sizeStyles(size: Responsive<number>, into: StyleXArg[]): void {
  if (Array.isArray(size)) {
    addChannel(into, SIZE_CHANNELS.width, size, asAvatarSize)
    addChannel(into, SIZE_CHANNELS.height, size, asAvatarSize)
    return
  }
  const index = Math.min(3, Math.max(0, Math.round(size as number)))
  into.push(
    sizes[`s${index}` as keyof typeof sizes],
    initialsSize[`s${index}` as keyof typeof initialsSize],
  )
}

const COUNTER_CHANNELS = {
  minWidth: {
    styles: Object.fromEntries(
      [0, 1, 2, 3].map((n) => [String(n), counterSizes[`s${n}` as keyof typeof counterSizes]]),
    ),
    dyn: channels.minWidth.dyn,
  },
  height: {styles: {}, dyn: channels.height.dyn},
}

function counterSizeStyles(size: Responsive<number>, into: StyleXArg[]): void {
  if (Array.isArray(size)) {
    addChannel(into, COUNTER_CHANNELS.minWidth, size, asAvatarSize)
    addChannel(into, COUNTER_CHANNELS.height, size, asAvatarSize)
    return
  }
  const index = Math.min(3, Math.max(0, Math.round(size as number)))
  into.push(counterSizes[`s${index}` as keyof typeof counterSizes])
}

/** The label size v4 sets the number of a counter in for an avatar size. */
const COUNTER_LABEL_SIZES = [0, 1, 3, 5]
const counterLabelSize = (size: Responsive<number>): Responsive<number> =>
  Array.isArray(size)
    ? size.map((step) =>
        step === null || step === undefined
          ? step
          : (COUNTER_LABEL_SIZES[Math.min(3, Math.max(0, Math.round(step)))] ?? 0),
      )
    : (COUNTER_LABEL_SIZES[Math.min(3, Math.max(0, Math.round(size as number)))] ?? 0)

const firstSize = (size: Responsive<number>): number =>
  Math.min(3, Math.max(0, Math.round(Array.isArray(size) ? (size[0] ?? 1) : (size as number))))

export interface AvatarOwnProps extends KitOwnProps {
  __unstable_hideInnerStroke?: boolean
  animateArrowFrom?: AvatarPosition
  /** Adds an arrow pointing out of the avatar at the top or bottom */
  arrowPosition?: AvatarPosition
  color?: AvatarColor
  initials?: string
  onImageLoadError?: (event: Error) => void
  size?: Responsive<AvatarSize>
  src?: string
  status?: AvatarStatus
  title?: string
}

export type AvatarProps<E extends ElementType = 'div'> = KitProps<AvatarOwnProps, E>

/** A person or bot: their picture, or their initials on the colour of `color`. */
export function Avatar<E extends ElementType = 'div'>(props: AvatarProps<E>) {
  const {
    as,
    src,
    initials,
    color = 'gray',
    size = 1,
    title,
    status,
    arrowPosition,
    animateArrowFrom: _animateArrowFrom,
    __unstable_hideInnerStroke: hideStroke,
    onImageLoadError,
    xstyle,
    className,
    style,
    ...rest
  } = props as AvatarOwnProps & {
    as?: ElementType
    className?: string
    style?: CSSProperties
  } & Record<string, unknown>
  const root: StyleXArg[] = [styles.root, avatarHue[color] ?? avatarHue.gray]
  sizeStyles(size, root)
  root.push(xstyle)
  const disc: StyleXArg[] = [styles.disc]
  if (hideStroke) disc.push(styles.noStroke)

  const Component = as ?? 'div'

  return (
    <UiSdkAvatar
      data-ui="Avatar"
      data-status={status}
      role={title ? 'img' : undefined}
      aria-label={title}
      title={title}
      {...rest}
      render={(elementProps: Record<string, unknown>) => <Component {...elementProps} />}
      onLoadingStatusChange={
        onImageLoadError
          ? (loading: string) => {
              if (loading === 'error') {
                onImageLoadError(new Error(`Could not load the avatar image ${src ?? ''}`))
              }
            }
          : undefined
      }
      {...sx(root, className, style)}
    >
      <span {...sx(disc)}>
        {src ? <AvatarImage src={src} alt="" {...sx(styles.image)} /> : null}
        <AvatarFallback aria-hidden={title ? true : undefined}>{initials}</AvatarFallback>
      </span>
      {arrowPosition === 'top' || arrowPosition === 'bottom' ? (
        <span
          {...sx([styles.arrow, arrowPosition === 'top' ? styles.arrowTop : styles.arrowBottom])}
        />
      ) : null}
      {status === 'online' || status === 'editing' ? <span {...sx(styles.status)} /> : null}
    </UiSdkAvatar>
  )
}

export interface AvatarCounterProps extends KitOwnProps {
  count: number
  size?: Responsive<AvatarSize>
  tone?: never
  ref?: React.Ref<HTMLDivElement>
}

/** The number of people an `AvatarStack` leaves out. */
export function AvatarCounter(
  props: AvatarCounterProps & Omit<React.HTMLProps<HTMLDivElement>, 'ref' | 'size'>,
) {
  const {count, size = 1, xstyle, className, style, ...rest} = props
  const all: StyleXArg[] = [styles.counter]
  counterSizeStyles(size, all)
  all.push(xstyle)
  return (
    <div data-ui="AvatarCounter" {...rest} {...sx(all, className, style)}>
      <Label size={counterLabelSize(size)} weight="medium">
        {count}
      </Label>
    </div>
  )
}

export interface AvatarStackProps extends KitOwnProps {
  children: ReactNode
  /** The most avatars in the stack, the counter included. Further children become a counter */
  maxLength?: number
  size?: Responsive<AvatarSize>
  tone?: never
}

/** Avatars that overlap in a row. */
export function AvatarStack(
  props: AvatarStackProps &
    Omit<React.HTMLProps<HTMLDivElement>, 'as' | 'ref' | 'size' | 'children'>,
) {
  const {children, maxLength = 4, size = 1, xstyle, className, style, ...rest} = props
  const items = Children.toArray(children).filter(isValidElement)
  const index = firstSize(size)
  const visible = items.length > maxLength ? items.slice(0, Math.max(0, maxLength - 1)) : items
  const hidden = items.length - visible.length
  const all: StyleXArg[] = [
    styles.stack,
    overlap[`s${index}` as keyof typeof overlap],
    stackPadding[`s${index}` as keyof typeof stackPadding],
    xstyle,
  ]
  return (
    <div data-ui="AvatarStack" {...rest} {...sx(all, className, style)}>
      {visible.map((item) => cloneElement(item as ReactElement<{size?: unknown}>, {size}))}
      {hidden > 0 ? <AvatarCounter key="counter" count={hidden} size={size} /> : null}
    </div>
  )
}
