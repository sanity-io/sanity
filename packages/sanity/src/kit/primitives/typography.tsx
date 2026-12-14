import {primitives} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type CSSProperties, type ElementType, type ReactElement, type ReactNode} from 'react'

import {sx} from '../sx'
import {layoutStyles, splitLayoutProps, type LayoutProps} from './layout'
import {channels} from './layout.styles'
import {
  addChannel,
  isResponsiveArray,
  type Channel,
  type Responsive,
  type StyleXArg,
} from './responsive'
import {primitiveTokens} from './tokens'
import {
  codeSize,
  codeTrim,
  codeWeight,
  headingSize,
  headingTrim,
  headingWeight,
  labelSize,
  labelTrim,
  labelWeight,
  textSize,
  textTone,
  textToneMuted,
  textTrim,
  textWeight,
} from './tones.styles'
import {type KitOwnProps} from './types'

export type FontFamily = 'text' | 'heading' | 'label' | 'code'
export type FontWeight = 'regular' | 'medium' | 'semibold' | 'bold'
export type TextAlign = 'left' | 'right' | 'center' | 'justify' | 'initial'
export type TextTone =
  | 'default'
  | 'neutral'
  | 'primary'
  | 'positive'
  | 'suggest'
  | 'caution'
  | 'critical'

type MarginProps = Pick<
  LayoutProps,
  'margin' | 'marginX' | 'marginY' | 'marginTop' | 'marginRight' | 'marginBottom' | 'marginLeft'
>

/** The props of `Text`, `Heading`, `Label`, `Code` and `Eyebrow`. */
export interface TypographyOwnProps extends KitOwnProps, MarginProps {
  /** Uses the accent colour of the card, as v4 does */
  accent?: boolean
  align?: Responsive<TextAlign>
  /** Uses the muted text colour of the card */
  muted?: boolean
  /** An index into the font sizes of the component, or one per breakpoint */
  size?: Responsive<number>
  /** One line, cut with an ellipsis (v4). `truncate={1}` is the `ui5` name for it */
  textOverflow?: 'ellipsis'
  weight?: FontWeight
  /** A text colour from the card's tone colours (`ui5`) */
  tone?: TextTone
  /** `false` keeps the space the font leaves above and below the text, which is trimmed by default */
  trim?: boolean
  /** Cuts the text at this many lines. `1` is `textOverflow="ellipsis"` (`ui5`) */
  truncate?: number
}

const MAX_SIZE: Record<FontFamily, number> = {text: 4, heading: 5, label: 5, code: 4}

const SIZE_STYLES = {text: textSize, heading: headingSize, label: labelSize, code: codeSize}
const TRIM_STYLES = {text: textTrim, heading: headingTrim, label: labelTrim, code: codeTrim}
const WEIGHT_STYLES = {
  text: textWeight,
  heading: headingWeight,
  label: labelWeight,
  code: codeWeight,
}

const styles = stylex.create({
  base: {
    margin: 0,
    color: 'var(--card-fg-color)',
    fontFamily: primitives['--sanity-font-family-sans'],
  },
  label: {
    textTransform: 'uppercase',
    letterSpacing: primitives['--sanity-font-label-0-letter-spacing'],
  },
  code: {
    fontFamily: primitives['--sanity-font-family-mono'],
  },
  muted: {color: 'var(--card-muted-fg-color)'},
  accent: {color: 'var(--card-accent-fg-color)'},
  trimmed: {
    '::before': {content: '""', display: 'block', height: 0},
    '::after': {content: '""', display: 'block', height: 0},
  },
  ellipsis: {
    display: 'block',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  clamp: (lines: number) => ({
    display: '-webkit-box',
    overflow: 'hidden',
    WebkitBoxOrient: 'vertical',
    WebkitLineClamp: lines,
  }),
})

const INLINE_TAGS: ReadonlySet<string> = new Set([
  'a',
  'abbr',
  'b',
  'bdi',
  'bdo',
  'cite',
  'code',
  'data',
  'dfn',
  'em',
  'i',
  'kbd',
  'label',
  'mark',
  'q',
  's',
  'samp',
  'small',
  'span',
  'strong',
  'sub',
  'sup',
  'time',
  'u',
  'var',
])

const FALLBACK_WEIGHT: FontWeight = 'regular'

function fontToken(family: FontFamily, size: number, part: string): string {
  return primitiveTokens[`--sanity-font-${family}-${size}-${part}`] ?? '0px'
}

const clampSize = (family: FontFamily, size: number): number =>
  Math.min(MAX_SIZE[family], Math.max(0, Math.round(size)))

const asTextAlign = (value: string | number | boolean): string => String(value)

function staticChannel(family: FontFamily): Channel {
  const table = SIZE_STYLES[family] as Record<string, StyleXArg>
  const entries: Record<string, StyleXArg> = {}
  for (let size = 0; size <= MAX_SIZE[family]; size++) entries[String(size)] = table[`s${size}`]
  return {styles: entries, dyn: channels.fontSize.dyn}
}

const SIZE_CHANNELS = {
  text: staticChannel('text'),
  heading: staticChannel('heading'),
  label: staticChannel('label'),
  code: staticChannel('code'),
}

/** Adds the font size, line height and, when `trimmed`, the trimmed leading of `size`. */
export function sizeStyles(
  into: StyleXArg[],
  family: FontFamily,
  size: Responsive<number>,
  trimmed: boolean,
): void {
  if (trimmed) into.push(styles.trimmed)
  if (!isResponsiveArray(size)) {
    const index = clampSize(family, size)
    into.push((SIZE_STYLES[family] as Record<string, StyleXArg>)[`s${index}`])
    if (trimmed) into.push((TRIM_STYLES[family] as Record<string, StyleXArg>)[`s${index}`])
    return
  }
  addChannel(into, SIZE_CHANNELS[family], size, (v: number) =>
    fontToken(family, clampSize(family, v), 'font-size'),
  )
  addChannel(into, channels.lineHeight, size, (v: number) =>
    fontToken(family, clampSize(family, v), 'line-height'),
  )
  if (trimmed) {
    addChannel(
      into,
      channels.ascender,
      size,
      (v: number) => `calc(${fontToken(family, clampSize(family, v), 'ascender')} * -1)`,
    )
    addChannel(
      into,
      channels.descender,
      size,
      (v: number) => `calc(${fontToken(family, clampSize(family, v), 'descender')} * -1)`,
    )
  }
}

export interface TypographyRender {
  ui: string
  family: FontFamily
  tag: ElementType
  props: object
  extra?: readonly StyleXArg[]
  defaultSize?: number
  defaultWeight?: FontWeight
  /** Wraps the children, for `Code`, whose text goes in a `<code>` */
  wrap?: (children: ReactNode) => ReactNode
}

/** Renders a text component: the element with the font, colour, trimming and truncation of its props. */
export function typographyElement({
  ui,
  family,
  tag,
  props,
  extra = [],
  defaultSize = 2,
  defaultWeight = FALLBACK_WEIGHT,
  wrap,
}: TypographyRender): ReactElement {
  const {
    as,
    xstyle,
    className,
    style,
    children,
    size = defaultSize,
    weight = defaultWeight,
    muted,
    accent,
    align,
    textOverflow,
    truncate,
    tone,
    trim,
    ...others
  } = props as TypographyOwnProps & {
    as?: ElementType
    className?: string
    style?: CSSProperties
    children?: ReactNode
  } & Record<string, unknown>
  const {layout, rest} = splitLayoutProps(others)
  const element = as ?? tag
  const inline = typeof element === 'string' && INLINE_TAGS.has(element)

  const all: StyleXArg[] = [styles.base]
  if (family === 'label') all.push(styles.label)
  if (family === 'code') all.push(styles.code)
  all.push(...extra)
  sizeStyles(all, family, size, trim !== false && !inline)
  all.push((WEIGHT_STYLES[family] as Record<string, StyleXArg>)[weight])
  if (muted) all.push(styles.muted)
  if (accent) all.push(styles.accent)
  if (tone && tone !== 'default') {
    all.push(textTone[tone])
    if (muted) all.push(textToneMuted[tone])
  }
  addChannel(all, channels.textAlign, align, asTextAlign)
  layoutStyles(layout, all)

  const lines = truncate ?? (textOverflow === 'ellipsis' ? 1 : 0)
  let content: ReactNode = wrap ? wrap(children) : children
  if (lines === 1) content = <span {...sx(styles.ellipsis)}>{content}</span>
  else if (lines > 1) content = <span {...sx(styles.clamp(lines))}>{content}</span>

  all.push(xstyle)
  const Component = element
  return (
    <Component data-ui={ui} {...rest} {...sx(all, className, style)}>
      {content}
    </Component>
  )
}
