import * as stylex from '@stylexjs/stylex'
import {type ComponentProps} from 'react'

import {mergeStyleXProps} from '../../form/components/mergeStyleXProps'

const styles = stylex.create({
  root: {
    // The name the set's container query reads, see `VariantSet`
    containerName: 'sanity-document-group-inventory',
    containerType: 'inline-size',
    display: 'flex',
    flex: '1 1 auto',
    flexDirection: 'column',
    minBlockSize: 0,
  },
})

/**
 * A flex column that fills its host and lets `Body` scroll. The host must be a flex column with
 * a bounded block size (a height, or a max-height).
 */
export function Container({className, style, ...rest}: ComponentProps<'div'>) {
  return <div {...rest} {...mergeStyleXProps(stylex.props(styles.root), {className, style})} />
}
