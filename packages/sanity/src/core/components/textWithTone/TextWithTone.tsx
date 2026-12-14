import {Text} from '@astryxdesign/core/Text'
import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type ComponentPropsWithRef, type ReactNode, type RefAttributes} from 'react'

/**
 * The tones a `TextWithTone` takes. Only `default`, `primary`, `positive`, `caution` and `critical`
 * tint the text. The other tones keep the colour of the surrounding card.
 *
 * @internal
 */
export type TextWithToneTone =
  | 'default'
  | 'primary'
  | 'positive'
  | 'caution'
  | 'critical'
  | 'suggest'
  | 'neutral'

/** @internal */
export type TextWithToneProps = {
  tone: TextWithToneTone
  dimmed?: boolean
  /** Uses the muted text colour of the surrounding card, and no tone. */
  muted?: boolean
  /**
   * The text size, as a theme text size index (0 to 4). A list of sizes, one for each breakpoint,
   * takes the last one.
   */
  size?: number | readonly (number | null | undefined)[]
  weight?: 'regular' | 'medium' | 'semibold' | 'bold'
  /** Truncates the text to this number of lines. */
  truncate?: boolean | number
  align?: 'left' | 'center' | 'right'
  children?: ReactNode
} & Omit<ComponentPropsWithRef<'div'>, 'children' | 'color' | 'tone' | 'size' | 'title'>

// `PreviewCard` sets `--text-with-tone-override` while it is selected, pressed or active: the tone
// colour has no contrast on those backgrounds, so the text takes the card's foreground instead.
const toneColor = (color: string) => `var(--text-with-tone-override, ${color})`

const styles = stylex.create({
  default: {color: toneColor(semantic['--sanity-color-badge-default-fg'])},
  primary: {color: toneColor(semantic['--sanity-color-badge-primary-fg'])},
  positive: {color: toneColor(semantic['--sanity-color-badge-positive-fg'])},
  caution: {color: toneColor(semantic['--sanity-color-badge-caution-fg'])},
  critical: {color: toneColor(semantic['--sanity-color-badge-critical-fg'])},
  muted: {color: 'var(--card-muted-fg-color)'},
  dimmed: {opacity: 0.3},
  size4: {
    fontSize: primitives['--sanity-font-text-4-font-size'],
    lineHeight: primitives['--sanity-font-text-4-line-height'],
  },
})

const TONE_STYLES = {
  default: styles.default,
  primary: styles.primary,
  positive: styles.positive,
  caution: styles.caution,
  critical: styles.critical,
} as const

const WEIGHTS = {regular: 'normal', medium: 'medium', semibold: 'semibold', bold: 'bold'} as const
const ALIGNMENTS = {left: 'start', center: 'center', right: 'end'} as const

/** @internal */
export function TextWithTone(props: TextWithToneProps & RefAttributes<HTMLDivElement>) {
  const {
    ref,
    tone,
    dimmed,
    muted,
    size: sizeProp = 2,
    weight,
    truncate,
    align,
    children,
    ...rest
  } = props
  const size =
    typeof sizeProp === 'number' ? sizeProp : (sizeProp.findLast((entry) => entry != null) ?? 2)
  const maxLines = typeof truncate === 'number' ? truncate : truncate ? 1 : undefined
  const toneStyle =
    !muted && tone in TONE_STYLES ? TONE_STYLES[tone as keyof typeof TONE_STYLES] : undefined

  return (
    <Text
      {...rest}
      as="div"
      color="inherit"
      data-dimmed={dimmed ? '' : undefined}
      data-muted={muted ? '' : undefined}
      data-tone={tone}
      data-ui="TextWithTone"
      hasCapsize
      hasTruncateTooltip={false}
      justify={align ? ALIGNMENTS[align] : undefined}
      maxLines={maxLines}
      ref={ref}
      size={size === 0 ? 'xsm' : undefined}
      type={size === 1 ? 'supporting' : size === 3 ? 'large' : size === 0 ? 'supporting' : 'body'}
      weight={weight ? WEIGHTS[weight] : undefined}
      xstyle={[
        size === 4 && styles.size4,
        muted ? styles.muted : toneStyle,
        dimmed && styles.dimmed,
      ]}
    >
      {children}
    </Text>
  )
}
