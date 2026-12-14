import * as stylex from '@stylexjs/stylex'
import {type ComponentProps} from 'react'

import {mergeStyleXProps} from '../../../components/mergeStyleXProps'

const DEFAULT_RATIO = 3 / 2

const styles = stylex.create({
  root: {
    paddingBottom: 'calc(var(--ratio-box-height) * 100%)',
    position: 'relative',
  },
  // The content fills the space the box reserves: a grid area stretches its only child
  content: {
    bottom: 0,
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr)',
    gridTemplateRows: 'minmax(0, 1fr)',
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
})

/**
 * Reserves the space of an aspect ratio, and stretches its content over it.
 *
 * @internal
 */
export function RatioBox(
  props: ComponentProps<'div'> & {
    /** Width divided by height. */
    ratio?: number
  },
) {
  const {children, className, ratio = DEFAULT_RATIO, style, ...rest} = props
  const height = 1 / ratio
  const merged = mergeStyleXProps(stylex.props(styles.root), {
    className,
    style: {'--ratio-box-height': height, ...style} as ComponentProps<'div'>['style'],
  })

  return (
    <div {...rest} {...merged}>
      <div {...stylex.props(styles.content)}>{children}</div>
    </div>
  )
}
