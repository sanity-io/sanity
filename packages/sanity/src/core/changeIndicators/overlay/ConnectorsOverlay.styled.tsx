import * as stylex from '@stylexjs/stylex'
import {type ComponentProps} from 'react'

import {sx} from '../../../kit/sx'

const styles = stylex.create({
  svgWrapper: {
    pointerEvents: 'none',
    position: 'absolute',
    left: 0,
    top: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
})

export function SvgWrapper(props: ComponentProps<'svg'>) {
  const {className, style, ...restProps} = props

  return <svg {...restProps} {...sx(styles.svgWrapper, className, style)} />
}
