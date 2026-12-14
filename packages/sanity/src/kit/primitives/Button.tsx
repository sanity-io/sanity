import {components, primitives} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {Button as UiSdkButton} from '@ui-sdk/react/button'
import {
  isValidElement,
  type ComponentType,
  type CSSProperties,
  type ElementType,
  type MouseEvent,
  type MouseEventHandler,
  type ReactElement,
  type ReactNode,
  type SVGProps,
  use,
} from 'react'
import {KitCardToneContext} from 'sanity/_singletons'

import {sx} from '../sx'
import {Icon} from './Icon'
import {
  flexParentStyles,
  layoutStyles,
  type FlexJustify,
  type LayoutProps,
  type Radius,
} from './layout'
import {type Responsive, type StyleXArg} from './responsive'
import {Spinner} from './Spinner'
import {
  buttonDisabled,
  buttonRest,
  buttonSelected,
  textIcon,
  textSize,
  textTrim,
  textWeight,
} from './tones.styles'
import {type KitOwnProps, type KitProps, type StateTone} from './types'
import {sizeStyles, type FontWeight} from './typography'

const styles = stylex.create({
  button: {
    position: 'relative',
    // v4's button is an inline flex box aligned to the top of its line. As an inline block it sat on
    // the baseline, and an icon-only button, which has no text to take a baseline from, dropped
    // about 14px below the line it was on.
    display: 'inline-flex',
    alignItems: 'center',
    verticalAlign: 'top',
    boxSizing: 'border-box',
    margin: 0,
    padding: 0,
    appearance: 'none',
    borderStyle: 'none',
    fontFamily: primitives['--sanity-font-family-sans'],
    color: 'var(--card-fg-color)',
    backgroundColor: 'var(--card-bg-color)',
    boxShadow: {
      'default': 'inset 0 0 0 1px var(--card-border-color)',
      ':focus-visible':
        'inset 0 0 0 1px var(--card-border-color), 0 0 0 1px var(--card-bg-color), 0 0 0 3px var(--card-focus-ring-color)',
    },
    outline: 'none',
    cursor: 'pointer',
    textAlign: 'left',
    textDecoration: 'none',
    whiteSpace: 'nowrap',
    userSelect: 'none',
    WebkitTapHighlightColor: 'transparent',
    fontWeight: components['--sanity-button-font-weight'],
  },
  fill: {display: 'block', width: '100%'},
  disabled: {cursor: 'default'},
  muted: {color: 'var(--card-muted-fg-color)'},
  content: {
    display: 'flex',
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: '0%',
    minWidth: 0,
    alignItems: 'center',
    justifyContent: 'center',
    boxSizing: 'border-box',
    borderRadius: 'inherit',
    pointerEvents: 'none',
  },
  textBox: {
    'display': 'block',
    'minWidth': 0,
    'flexShrink': 0,
    'fontFamily': primitives['--sanity-font-family-sans'],
    '::before': {content: '""', display: 'block', height: 0},
    '::after': {content: '""', display: 'block', height: 0},
  },
  grow: {flexGrow: 1, flexShrink: 1},
  ellipsis: {
    display: 'block',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  alignLeft: {textAlign: 'left'},
  alignCenter: {textAlign: 'center'},
  alignRight: {textAlign: 'right'},
  // A flex column keeps the icon's own margin from collapsing into the trim of `::before` and
  // `::after`, so the icon box is as high as the trimmed text beside it
  iconBox: {
    display: 'flex',
    flexDirection: 'column',
    flexShrink: 0,
    color: 'var(--card-icon-color)',
  },
})

export type ButtonMode = 'default' | 'ghost' | 'bleed'
/** @internal */
export type ButtonTone = StateTone
/** `ui5`'s name for a button's emphasis: `primary` is v4's `default`, `secondary` is `ghost` and `tertiary` is `bleed`. */
export type ButtonLevel = 'primary' | 'secondary' | 'tertiary'
type IconComponent = ComponentType<Omit<SVGProps<SVGSVGElement>, 'ref'>>
type IconLike = IconComponent | ReactNode

export interface ButtonOwnProps
  extends
    KitOwnProps,
    Pick<
      LayoutProps,
      | 'padding'
      | 'paddingX'
      | 'paddingY'
      | 'paddingTop'
      | 'paddingRight'
      | 'paddingBottom'
      | 'paddingLeft'
    > {
  fontSize?: Responsive<number>
  mode?: ButtonMode
  /** `ui5`'s `mode`. `mode` wins when both are set */
  level?: ButtonLevel
  /** An icon component or element in front of the text. `iconStart` is `ui5`'s name for it */
  icon?: IconLike
  iconStart?: IconLike
  /** An icon after the text. `iconEnd` is `ui5`'s name for it */
  iconRight?: IconLike
  iconEnd?: IconLike
  justify?: Responsive<FlexJustify>
  /** Shows a spinner in place of the icon and stops presses */
  loading?: boolean
  muted?: boolean
  radius?: Responsive<Radius>
  selected?: boolean
  /** The gap between the icon and the text. v4 called it `space` */
  gap?: Responsive<number>
  space?: Responsive<number>
  text?: ReactNode
  textAlign?: 'left' | 'right' | 'center'
  /**
   * `ellipsis` keeps the text on one line and cuts what doesn't fit, so the icons stay at the
   * button's edges. The text takes the width the icons leave.
   */
  textOverflow?: 'ellipsis'
  textWeight?: FontWeight
  tone?: ButtonTone
  type?: 'button' | 'reset' | 'submit'
  /** `fill` makes the button as wide as the space it has */
  width?: 'fill'
  /** `ui5`'s density has no effect: padding sets the size of a button */
  density?: 'regular' | 'loose'
  onClick?: MouseEventHandler<HTMLElement>
}

/** @internal */
export type ButtonProps<E extends ElementType = 'button'> = KitProps<ButtonOwnProps, E>

const LEVELS: Record<ButtonLevel, ButtonMode> = {
  primary: 'default',
  secondary: 'ghost',
  tertiary: 'bleed',
}

const MODE_KEYS: Record<ButtonMode, 'solid' | 'ghost' | 'bleed'> = {
  default: 'solid',
  ghost: 'ghost',
  bleed: 'bleed',
}

/** The key into the generated button styles for a mode and tone. */
export function buttonStyleKey(mode: ButtonMode, tone: ButtonTone): string {
  return `${MODE_KEYS[mode]}_${tone === 'neutral' ? 'default' : tone}`
}

function renderIcon(icon: IconLike, size: number): ReactNode {
  if (icon === null || icon === undefined || icon === false) return null
  const sized = clampIconSize(size)
  const xstyle = textIcon[`s${sized}` as keyof typeof textIcon]
  if (isValidElement(icon)) {
    return (
      <Icon icon={icon as ReactElement<SVGProps<SVGSVGElement>>} size={sized} xstyle={xstyle} />
    )
  }
  if (
    typeof icon === 'function' ||
    (typeof icon === 'object' && icon !== null && '$$typeof' in icon)
  ) {
    return <Icon icon={icon as IconComponent} size={sized} xstyle={xstyle} />
  }
  return icon
}

function clampIconSize(size: number): number {
  return Math.min(4, Math.max(0, Math.round(size)))
}

/** The first font size of `fontSize`, for the parts that need one, such as the icon. */
function firstSize(fontSize: Responsive<number>): number {
  return Array.isArray(fontSize) ? (fontSize[0] ?? 2) : (fontSize as number)
}

/**
 * A button. `mode` (or `level`) sets how loud it is, and `tone` its colours, from the tone's
 * button colours in each state. Its behaviour (pressing, keyboard, disabled, links) comes from the
 * UI SDK button; `as` renders it as another element, such as a link.
 * @internal
 */
export function Button<E extends ElementType = 'button'>(props: ButtonProps<E>) {
  const {
    as,
    mode: modeProp,
    level,
    tone = 'default',
    icon,
    iconStart,
    iconRight,
    iconEnd,
    text,
    children,
    fontSize = 1,
    justify = 'center',
    gap,
    space,
    loading,
    selected,
    muted,
    radius = 2,
    textAlign,
    textOverflow,
    textWeight: weight,
    width,
    padding = 3,
    paddingX,
    paddingY,
    paddingTop,
    paddingRight,
    paddingBottom,
    paddingLeft,
    disabled,
    onClick,
    type = 'button',
    density: _density,
    xstyle,
    className,
    style,
    ...rest
  } = props as ButtonOwnProps & {
    as?: ElementType
    disabled?: boolean
    className?: string
    style?: CSSProperties
    children?: ReactNode
  } & Record<string, unknown>

  const mode = modeProp ?? (level ? LEVELS[level] : 'default')
  // As in v4, a bleed or ghost button of the default tone takes the tone of the card it sits on: the
  // text of a caution banner's buttons is the banner's, not the default surface's. A solid button
  // keeps the colours of its tone.
  const cardTone = use(KitCardToneContext)
  const effectiveTone = tone === 'default' && mode !== 'default' ? cardTone : tone
  const key = buttonStyleKey(mode, effectiveTone) as keyof typeof buttonRest
  const isDisabled = Boolean(disabled || loading)
  const size = clampIconSize(firstSize(fontSize))

  const root: StyleXArg[] = [styles.button]
  if (width === 'fill') root.push(styles.fill)
  root.push(buttonRest[key])
  if (selected) root.push(buttonSelected[key])
  if (isDisabled) root.push(styles.disabled, buttonDisabled[key])
  if (muted) root.push(styles.muted)
  layoutStyles({radius}, root)
  root.push(xstyle)

  const content: StyleXArg[] = [styles.content]
  flexParentStyles({justifyContent: justify}, content)
  layoutStyles(
    {
      padding,
      paddingX,
      paddingY,
      paddingTop,
      paddingRight,
      paddingBottom,
      paddingLeft,
      gap: gap ?? space ?? 3,
    },
    content,
  )

  const textBox: StyleXArg[] = [styles.textBox]
  sizeStyles(textBox, 'text', fontSize, false)
  textBox.push(textTrim[`s${size}` as keyof typeof textTrim])
  if (weight) textBox.push(textWeight[weight])
  if (textOverflow === 'ellipsis') textBox.push(styles.grow)
  if (textAlign) {
    textBox.push(
      styles.grow,
      textAlign === 'left'
        ? styles.alignLeft
        : textAlign === 'right'
          ? styles.alignRight
          : styles.alignCenter,
    )
  }

  const sizedBox = [
    styles.textBox,
    textSize[`s${size}` as keyof typeof textSize],
    textTrim[`s${size}` as keyof typeof textTrim],
    styles.iconBox,
  ]
  const iconBox = (node: ReactNode, name: string): ReactNode =>
    node === null || node === undefined || node === false ? null : (
      <span key={name} {...sx(sizedBox)}>
        {node}
      </span>
    )

  const leading = loading ? <Spinner size={size} muted /> : renderIcon(icon ?? iconStart, size)
  const trailing = renderIcon(iconRight ?? iconEnd, size)

  const label =
    text === null || text === undefined || text === false ? null : (
      <span key="text" {...sx(textBox)}>
        {textOverflow === 'ellipsis' ? <span {...sx(styles.ellipsis)}>{text}</span> : text}
      </span>
    )

  const custom = as && as !== 'button' ? as : undefined
  const Custom = custom

  return (
    <UiSdkButton
      data-ui="Button"
      data-selected={selected ? '' : undefined}
      data-loading={loading ? '' : undefined}
      data-tone={tone === 'default' ? undefined : tone}
      {...(rest as Record<string, unknown>)}
      type={custom ? undefined : type}
      disabled={isDisabled || undefined}
      onClick={
        onClick
          ? (event: MouseEvent<HTMLElement>) => {
              onClick(event)
            }
          : undefined
      }
      render={
        Custom ? (elementProps: Record<string, unknown>) => <Custom {...elementProps} /> : undefined
      }
      {...sx(root, className, style)}
    >
      <span {...sx(content)}>
        {iconBox(leading, 'icon')}
        {label}
        {children}
        {iconBox(trailing, 'iconRight')}
      </span>
    </UiSdkButton>
  )
}

export type IconButtonProps<E extends ElementType = 'button'> = Omit<
  ButtonProps<E>,
  'text' | 'icon' | 'iconStart' | 'iconRight' | 'iconEnd' | 'children'
> & {
  'aria-label': string
  'icon': IconLike
}

/**
 * `ui5`'s `IconButton`: a button with only an icon, named by `aria-label`.
 * @internal
 */
export function IconButton<E extends ElementType = 'button'>(props: IconButtonProps<E>) {
  const {
    icon,
    padding = 2,
    level = 'primary',
    ...rest
  } = props as IconButtonProps & {
    padding?: Responsive<number>
  }
  return (
    <Button
      data-ui="IconButton"
      level={level}
      padding={padding}
      icon={icon}
      {...(rest as object)}
    />
  )
}

export type PressAreaProps<E extends ElementType = 'button'> = KitProps<
  KitOwnProps & {onClick?: MouseEventHandler<HTMLElement>; disabled?: boolean},
  E
>

const pressArea = stylex.create({
  area: {
    display: 'block',
    boxSizing: 'border-box',
    width: '100%',
    margin: 0,
    padding: 0,
    appearance: 'none',
    borderStyle: 'none',
    backgroundColor: 'transparent',
    color: 'inherit',
    font: 'inherit',
    textAlign: 'inherit',
    textDecoration: 'inherit',
    cursor: 'pointer',
    outline: {'default': 'none', ':focus-visible': '2px solid var(--card-focus-ring-color)'},
    outlineOffset: -2,
  },
  disabled: {pointerEvents: 'none'},
})

/**
 * `ui5`'s `PressArea`: a pressable region with no look of its own, which takes its text and colours from its content.
 * @internal
 */
export function PressArea<E extends ElementType = 'button'>(props: PressAreaProps<E>) {
  const {
    as,
    xstyle,
    className,
    style,
    disabled,
    onClick,
    type = 'button',
    ...rest
  } = props as KitOwnProps & {
    as?: ElementType
    disabled?: boolean
    className?: string
    style?: CSSProperties
    type?: string
    onClick?: (event: MouseEvent<HTMLElement>) => void
  } & Record<string, unknown>
  const Custom = as && as !== 'button' ? as : undefined
  return (
    <UiSdkButton
      data-ui="PressArea"
      {...(rest as Record<string, unknown>)}
      type={Custom ? undefined : (type as 'button')}
      disabled={disabled || undefined}
      onClick={
        onClick
          ? (event: MouseEvent<HTMLElement>) => {
              onClick(event)
            }
          : undefined
      }
      render={
        Custom ? (elementProps: Record<string, unknown>) => <Custom {...elementProps} /> : undefined
      }
      {...sx([pressArea.area, disabled && pressArea.disabled, xstyle], className, style)}
    />
  )
}
