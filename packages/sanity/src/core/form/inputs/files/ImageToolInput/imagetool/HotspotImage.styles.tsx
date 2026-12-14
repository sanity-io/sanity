import * as stylex from '@stylexjs/stylex'
import {type ComponentProps} from 'react'

import {mergeStyleXProps} from '../../../../components/mergeStyleXProps'

const styles = stylex.create({
  container: {
    position: 'relative',
    width: '100%',
  },
})

export function HotspotImageContainer(props: ComponentProps<'div'>) {
  const {className, style, ...rest} = props

  return <div {...rest} {...mergeStyleXProps(stylex.props(styles.container), {className, style})} />
}
