import * as stylex from '@stylexjs/stylex'
import {type ComponentProps} from 'react'

const styles = stylex.create({
  // The `container-name` that the inventory's `@container` queries (`VariantSet`) name
  container: {
    containerName: 'sanity-document-group-inventory',
    containerType: 'inline-size',
    display: 'flex',
    flex: '1 1 auto',
    flexDirection: 'column',
    minHeight: 0,
  },
})

/**
 * A flex column that fills its host and lets `Body` scroll. The host must be a flex column with
 * a bounded block size (a height, or a max-height).
 */
export function Container(props: ComponentProps<'div'>) {
  return <div {...props} {...stylex.props(styles.container)} />
}
