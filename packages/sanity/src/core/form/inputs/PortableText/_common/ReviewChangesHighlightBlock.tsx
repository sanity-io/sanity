import {primitives} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type ComponentProps} from 'react'

import {sx} from '../../../../../kit/sx'

const styles = stylex.create({
  root: {
    position: 'absolute',
    borderRadius: primitives['--sanity-radius-3'],
    top: `calc(${primitives['--sanity-space-2']} * -1)`,
    bottom: `calc(${primitives['--sanity-space-1']} * -2)`,
    right: primitives['--sanity-space-1'],
    backgroundColor: `color-mix(in srgb, ${primitives['--sanity-palette-yellow-500']} 20%, transparent)`,
    pointerEvents: 'none',
  },
  inset: {
    left: primitives['--sanity-space-1'],
  },
  fullScreenInset: {
    left: `calc(${primitives['--sanity-space-4']} + ${primitives['--sanity-space-1']})`,
  },
})

export function ReviewChangesHighlightBlock(
  props: Omit<ComponentProps<'div'>, 'children'> & {fullScreen: boolean},
) {
  const {fullScreen, className, style, ...rest} = props
  return (
    <div
      {...rest}
      {...sx([styles.root, fullScreen ? styles.fullScreenInset : styles.inset], className, style)}
    />
  )
}
