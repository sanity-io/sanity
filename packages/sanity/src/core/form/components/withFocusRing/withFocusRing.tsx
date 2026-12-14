import {primitives, semantic} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type ComponentType, type CSSProperties} from 'react'

import {sx} from '../../../../kit/sx'

const RADII = [
  primitives['--sanity-radius-0'],
  primitives['--sanity-radius-1'],
  primitives['--sanity-radius-2'],
  primitives['--sanity-radius-3'],
  primitives['--sanity-radius-4'],
  primitives['--sanity-radius-5'],
  primitives['--sanity-radius-6'],
] as const

const styles = stylex.create({
  root: {
    outline: 'none',
    boxShadow: 'var(--card-focus-box-shadow)',
  },
  // An offset of 0 is needed to avoid the focus ring overlap the border of the inner items.
  // Detected in empty array items.
  withBorder: {
    '--card-focus-box-shadow': {
      'default': 'inset 0 0 0 1px var(--card-border-color)',
      ':focus': `inset 0 0 0 1px var(--card-border-color), 0 0 0 ${semantic['--sanity-focus-ring-width']} var(--card-focus-ring-color)`,
    },
  },
  withoutBorder: {
    '--card-focus-box-shadow': {
      'default': 'inset 0 0 0 0px var(--card-border-color)',
      ':focus': `inset 0 0 0 0px var(--card-border-color), 0 0 0 ${semantic['--sanity-focus-ring-width']} var(--card-focus-ring-color)`,
    },
  },
  radius: (borderRadius: string) => ({borderRadius}),
})

export interface FocusRingProps {
  $border?: boolean
  $radius?: number
  className?: string
  style?: CSSProperties
}

export function withFocusRing<Props>(component: ComponentType<Props>) {
  const Component = component as ComponentType<{className?: string; style?: CSSProperties}>

  return function WithFocusRing(props: Props & FocusRingProps) {
    const {$border, $radius, className, style, ...rest} = props

    return (
      <Component
        {...rest}
        {...sx(
          [
            styles.root,
            $border ? styles.withBorder : styles.withoutBorder,
            styles.radius(RADII[$radius ?? 1] ?? RADII[1]),
          ],
          className,
          style,
        )}
      />
    )
  }
}
