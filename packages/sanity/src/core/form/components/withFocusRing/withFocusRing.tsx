import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type ComponentType, type CSSProperties} from 'react'

import {RADIUS_VARS} from '../../../astryx/card/responsive'
import {mergeStyleXProps} from '../mergeStyleXProps'

const FOCUS_RING = `0 0 0 ${semantic['--sanity-focus-ring-width']} var(--card-focus-ring-color)`
const BORDER = 'inset 0 0 0 1px var(--card-border-color)'
const NO_BORDER = 'inset 0 0 0 0px var(--card-border-color)'

const styles = stylex.create({
  root: {
    boxShadow: 'var(--card-focus-box-shadow)',
    outline: 'none',
  },
  noBorder: {
    '--card-focus-box-shadow': {
      'default': NO_BORDER,
      // An offset of 0 is needed to avoid the focus ring overlap the border of the inner items, the
      // theme has an offset of -1. Detected in empty array items.
      ':focus': `${NO_BORDER}, ${FOCUS_RING}`,
    },
  },
  border: {
    '--card-focus-box-shadow': {
      'default': BORDER,
      ':focus': `${BORDER}, ${FOCUS_RING}`,
    },
  },
  radius: (borderRadius: string) => ({borderRadius}),
})

interface Styleable {
  className?: string
  style?: CSSProperties
}

/** @internal */
export interface FocusRingProps {
  $border?: boolean
  $radius?: number
}

export function withFocusRing<Props extends object>(
  Component: ComponentType<Props>,
): ComponentType<Props & FocusRingProps> {
  function WithFocusRing(props: Props & FocusRingProps) {
    const {$border, $radius, ...rest} = props as Props & FocusRingProps & Styleable
    const sx = stylex.props(
      styles.root,
      $border ? styles.border : styles.noBorder,
      styles.radius(RADIUS_VARS[$radius ?? 1] ?? primitives['--sanity-radius-1']),
    )

    return <Component {...({...rest, ...mergeStyleXProps(sx, rest)} as unknown as Props)} />
  }

  return WithFocusRing
}
