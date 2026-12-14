import * as stylex from '@stylexjs/stylex'
import {type ComponentProps, type CSSProperties} from 'react'

import {Box} from '../../../../../kit'

const INSET = 'var(--ratio-box-inset, 0px)'

const styles = stylex.create({
  root: {
    position: {'default': 'relative', ':is(*) > div': 'absolute'},
    top: {'default': null, ':is(*) > div': INSET},
    left: {'default': null, ':is(*) > div': INSET},
    right: {'default': null, ':is(*) > div': INSET},
    bottom: {'default': null, ':is(*) > div': INSET},
  },
  ratio: (paddingBottom: string) => ({paddingBottom}),
})

const DEFAULT_RATIO = 3 / 2

type RatioBoxProps = ComponentProps<typeof Box> & {$ratio?: number}

/**
 * A box that keeps an aspect ratio. Its `div` children are laid out over the whole box, inset by
 * `padding` pixels.
 */
export function RatioBox(props: RatioBoxProps) {
  const {$ratio = DEFAULT_RATIO, padding, style, xstyle, ...rest} = props
  const paddingBottom = `${(1 / $ratio) * 100}%`
  const inset = typeof padding === 'number' ? `${padding}px` : undefined
  return (
    <Box
      {...rest}
      padding={padding}
      style={inset ? ({'--ratio-box-inset': inset, ...style} as CSSProperties) : style}
      xstyle={[styles.root, styles.ratio(paddingBottom), xstyle]}
    />
  )
}
