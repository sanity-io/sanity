import * as stylex from '@stylexjs/stylex'

import {VisionText, type VisionTextProps} from './VisionText'

const styles = stylex.create({
  label: {textTransform: 'uppercase'},
  size0: {
    fontSize: 'var(--sanity-font-label-0-font-size)',
    letterSpacing: 'var(--sanity-font-label-0-letter-spacing)',
    lineHeight: 'var(--sanity-font-label-0-line-height)',
  },
  size1: {
    fontSize: 'var(--sanity-font-label-1-font-size)',
    letterSpacing: 'var(--sanity-font-label-1-letter-spacing)',
    lineHeight: 'var(--sanity-font-label-1-line-height)',
  },
})

/** A small uppercase caption, in the theme's label type, for the heading of a pane or a group */
export function VisionLabel(props: Omit<VisionTextProps, 'size'> & {size?: 0 | 1}) {
  const {size = 1, xstyle, ...rest} = props
  return (
    <VisionText
      as="div"
      data-ui="Label"
      weight="semibold"
      {...rest}
      xstyle={[styles.label, size === 0 ? styles.size0 : styles.size1, xstyle]}
    />
  )
}
