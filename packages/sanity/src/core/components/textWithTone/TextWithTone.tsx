import * as stylex from '@stylexjs/stylex'
import {type ComponentPropsWithRef, type RefAttributes} from 'react'

import {type ButtonTone, Text, type TextProps} from '../../../kit'

/** @internal */
export type TextWithToneProps = Omit<TextProps, 'tone' | 'as'> & {
  tone: ButtonTone
  dimmed?: boolean
} & Omit<ComponentPropsWithRef<'div'>, keyof TextProps | 'tone' | 'as'>

const styles = stylex.create({
  default: {color: 'var(--card-badge-default-fg-color)'},
  primary: {color: 'var(--card-badge-primary-fg-color)'},
  positive: {color: 'var(--card-badge-positive-fg-color)'},
  caution: {color: 'var(--card-badge-caution-fg-color)'},
  critical: {color: 'var(--card-badge-critical-fg-color)'},
  dimmed: {opacity: 0.3},
})

const TONE_STYLES = {
  default: styles.default,
  primary: styles.primary,
  positive: styles.positive,
  caution: styles.caution,
  critical: styles.critical,
}

function getToneStyle(tone: ButtonTone) {
  switch (tone) {
    case 'default':
    case 'primary':
    case 'positive':
    case 'caution':
    case 'critical':
      return TONE_STYLES[tone]
    default:
      return undefined
  }
}

/** @internal */
export function TextWithTone(props: TextWithToneProps & RefAttributes<HTMLDivElement>) {
  const {ref, tone, dimmed, muted, xstyle, ...rest} = props

  return (
    <Text
      data-ui="TextWithTone"
      data-dimmed={dimmed ? '' : undefined}
      data-muted={muted ? '' : undefined}
      data-tone={tone}
      muted={muted}
      ref={ref}
      xstyle={[!muted && getToneStyle(tone), dimmed && styles.dimmed, xstyle]}
      {...rest}
      as="div"
      trim={true}
    />
  )
}
