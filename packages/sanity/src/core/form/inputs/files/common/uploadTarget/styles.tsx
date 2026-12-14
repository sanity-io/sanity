import * as stylex from '@stylexjs/stylex'
import {type ComponentProps} from 'react'

import {Layer} from '../../../../../astryx'
import {mergeStyleXProps} from '../../../../components/mergeStyleXProps'

const styles = stylex.create({
  overlay: {
    alignItems: 'center',
    backgroundColor: 'var(--card-bg-color)',
    bottom: -2,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    left: -2,
    opacity: 0.8,
    position: 'absolute',
    right: -2,
    top: -2,
  },
})

export function Overlay(props: ComponentProps<typeof Layer>) {
  const {className, style, ...rest} = props
  return <Layer {...rest} {...mergeStyleXProps(stylex.props(styles.overlay), {className, style})} />
}
