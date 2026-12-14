import * as stylex from '@stylexjs/stylex'
import {type ComponentProps} from 'react'

import {sx} from '../../../../../../kit/sx'

const styles = stylex.create({
  container: {
    position: 'relative',
    width: '100%',
  },
})

export function HotspotImageContainer(props: ComponentProps<'div'>) {
  const {className, style, ...rest} = props
  return <div {...rest} {...sx(styles.container, className, style)} />
}
