import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type ComponentPropsWithRef, type ElementType} from 'react'

const styles = stylex.create({
  base: {
    // Cards set the colors of their text, so it follows them unless it says otherwise
    color: 'inherit',
    margin: 0,
  },
  // Trims the leading above the cap height and below the baseline, so a line of text lines up
  // with the icon beside it
  trimmed: {
    textBoxEdge: 'cap alphabetic',
    textBoxTrim: 'trim-both',
  },
  size0: {
    fontSize: primitives['--sanity-font-text-0-font-size'],
    lineHeight: primitives['--sanity-font-text-0-line-height'],
  },
  size1: {
    fontSize: primitives['--sanity-font-text-1-font-size'],
    lineHeight: primitives['--sanity-font-text-1-line-height'],
  },
  size2: {
    fontSize: primitives['--sanity-font-text-2-font-size'],
    lineHeight: primitives['--sanity-font-text-2-line-height'],
  },
  size3: {
    fontSize: primitives['--sanity-font-text-3-font-size'],
    lineHeight: primitives['--sanity-font-text-3-line-height'],
  },
  size4: {
    fontSize: primitives['--sanity-font-text-4-font-size'],
    lineHeight: primitives['--sanity-font-text-4-line-height'],
  },
  sans: {fontFamily: primitives['--sanity-font-family-sans']},
  mono: {fontFamily: primitives['--sanity-font-family-mono']},
  regular: {fontWeight: primitives['--sanity-font-text-weight-regular']},
  medium: {fontWeight: primitives['--sanity-font-text-weight-medium']},
  semibold: {fontWeight: primitives['--sanity-font-text-weight-semibold']},
  bold: {fontWeight: primitives['--sanity-font-text-weight-bold']},
  muted: {color: 'var(--card-muted-fg-color)'},
  primary: {color: semantic['--sanity-color-badge-primary-fg']},
  positive: {color: semantic['--sanity-color-badge-positive-fg']},
  caution: {color: semantic['--sanity-color-badge-caution-fg']},
  critical: {color: semantic['--sanity-color-badge-critical-fg']},
  alignLeft: {textAlign: 'left'},
  alignCenter: {textAlign: 'center'},
  alignRight: {textAlign: 'right'},
  preWrap: {whiteSpace: 'pre-wrap'},
  truncate: {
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

const SIZES = [styles.size0, styles.size1, styles.size2, styles.size3, styles.size4]
const WEIGHTS = {
  regular: styles.regular,
  medium: styles.medium,
  semibold: styles.semibold,
  bold: styles.bold,
}
const TONES = {
  primary: styles.primary,
  positive: styles.positive,
  caution: styles.caution,
  critical: styles.critical,
}
const ALIGNMENTS = {left: styles.alignLeft, center: styles.alignCenter, right: styles.alignRight}

interface VisionTextOwnProps {
  /** A theme text size index, 0 to 4 */
  size?: 0 | 1 | 2 | 3 | 4
  weight?: keyof typeof WEIGHTS
  /** Uses the muted text color of the surrounding card */
  muted?: boolean
  /** Tints the text. The other tones keep the color of the surrounding card. */
  tone?: 'default' | 'neutral' | 'primary' | 'positive' | 'caution' | 'critical'
  /** Truncates the text to this many lines, `true` for one */
  truncate?: boolean | number
  align?: keyof typeof ALIGNMENTS
  /** Sets the text in the code font */
  code?: boolean
  /** Keeps the line breaks and spaces of the text, and wraps long lines */
  preserveWhitespace?: boolean
  /** Keeps the leading above and below the line, which is trimmed by default */
  untrimmed?: boolean
  as?: ElementType
  xstyle?: stylex.StyleXStyles
}

export type VisionTextProps = VisionTextOwnProps &
  Omit<ComponentPropsWithRef<'div'>, keyof VisionTextOwnProps | 'color'> & {
    htmlFor?: string
  }

/**
 * Text in the theme's type scale that follows the colors of the card it sits in: a muted one
 * takes the card's muted color, and the others the card's text color unless tinted by a `tone`.
 * Trimmed to the cap height and baseline by default.
 */
export function VisionText(props: VisionTextProps) {
  const {
    as: Component = 'div',
    size = 2,
    weight,
    muted,
    tone,
    truncate,
    align,
    code,
    untrimmed,
    preserveWhitespace,
    xstyle,
    className,
    style,
    ...rest
  } = props
  const toneStyle = !muted && tone && tone in TONES ? Reflect.get(TONES, tone) : null
  const sx = stylex.props(
    styles.base,
    !untrimmed && styles.trimmed,
    code ? styles.mono : styles.sans,
    SIZES[size],
    weight && WEIGHTS[weight],
    muted ? styles.muted : toneStyle,
    align && ALIGNMENTS[align],
    preserveWhitespace && styles.preWrap,
    truncate === true || truncate === 1
      ? styles.truncate
      : typeof truncate === 'number'
        ? styles.clamp(truncate)
        : null,
    xstyle,
  )

  return (
    <Component
      data-ui="Text"
      {...rest}
      className={[sx.className, className].filter(Boolean).join(' ') || undefined}
      style={{...sx.style, ...style}}
    />
  )
}
