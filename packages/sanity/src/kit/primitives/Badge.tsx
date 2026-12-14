import {primitives} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type ElementType} from 'react'

import {layoutStyles, splitLayoutProps, type LayoutProps, type Radius} from './layout'
import {layoutElement} from './layoutElement'
import {type Responsive, type StyleXArg} from './responsive'
import {badgeTone, labelSize, labelTrim, labelWeight} from './tones.styles'
import {type KitOwnProps, type KitProps, type StateTone} from './types'
import {sizeStyles} from './typography'

const styles = stylex.create({
  badge: {
    'display': 'inline-block',
    'fontFamily': primitives['--sanity-font-family-sans'],
    'textTransform': 'uppercase',
    'letterSpacing': primitives['--sanity-font-label-0-letter-spacing'],
    'verticalAlign': 'top',
    'whiteSpace': 'nowrap',
    '::before': {content: '""', display: 'block', height: 0},
    '::after': {content: '""', display: 'block', height: 0},
  },
})

/** @internal */
export type BadgeTone = StateTone

export interface BadgeOwnProps extends KitOwnProps, Omit<LayoutProps, 'radius'> {
  /** An index into the label font sizes: 0 to 5 */
  fontSize?: Responsive<number>
  radius?: Responsive<Radius>
  tone?: BadgeTone
}

export type BadgeProps<E extends ElementType = 'div'> = KitProps<BadgeOwnProps, E>

const TONES = new Set(['default', 'primary', 'suggest', 'positive', 'caution', 'critical'])

/**
 * A short label that tags a resource, such as "Published", in the colours of a tone.
 * @internal
 */
export function Badge<E extends ElementType = 'div'>(props: BadgeProps<E>) {
  const {
    tone = 'default',
    fontSize = 1,
    radius = 2,
    padding = 1,
    ...rest
  } = props as BadgeOwnProps & Record<string, unknown>
  const base: StyleXArg[] = [
    styles.badge,
    badgeTone[TONES.has(tone) ? (tone as 'default') : 'default'],
  ]
  sizeStyles(base, 'label', fontSize, true)
  base.push(labelWeight.regular)
  return layoutElement('Badge', 'div', base, {
    'data-tone': tone === 'default' ? undefined : tone,
    padding,
    radius,
    ...rest,
  })
}
