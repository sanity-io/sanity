import {Text} from '@astryxdesign/core/Text'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type CSSProperties, type ReactNode} from 'react'

import {spacePx} from '../_shared/space'
import {type StateTone, themeTone} from '../_shared/tones'

const styles = stylex.create({
  surface: {
    boxSizing: 'border-box',
    borderRadius: primitives['--sanity-radius-2'],
  },
  bordered: {
    borderStyle: 'solid',
    borderWidth: '1px',
  },
})

/**
 * A tinted surface for stories: the background, text colour and border of one of the theme's
 * surface tones, which nested text inherits.
 */
export function Surface(props: {
  border?: boolean
  children?: ReactNode
  padding?: number
  shadow?: boolean
  style?: CSSProperties
  tone?: StateTone | 'transparent'
}) {
  const {border, children, padding = 0, shadow, style, tone = 'default'} = props
  const name = tone === 'transparent' ? 'transparent' : themeTone(tone)
  const {className, style: styleProps} = stylex.props(
    styles.surface,
    border ? styles.bordered : null,
  )

  return (
    <div
      className={className}
      style={{
        ...styleProps,
        backgroundColor: `var(--sanity-color-surface-${name}-bg)`,
        borderColor: `var(--sanity-color-surface-${name}-border)`,
        boxShadow: shadow ? 'var(--sanity-elevation-3)' : undefined,
        color: `var(--sanity-color-surface-${name}-fg)`,
        padding: spacePx(padding),
        ...style,
      }}
    >
      {children}
    </div>
  )
}

/** A small muted caption, as the stories label their sections. */
export function Caption(props: {children: ReactNode; weight?: 'normal' | 'medium'}) {
  return (
    <Text color="secondary" display="block" type="supporting" weight={props.weight}>
      {props.children}
    </Text>
  )
}
