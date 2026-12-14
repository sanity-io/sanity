import {Layer} from '@sanity/ui'
import * as stylex from '@stylexjs/stylex'
import {type ComponentProps} from 'react'

import {sx} from '../../../../../../kit/sx'

const styles = stylex.create({
  overlay: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
    top: -2,
    left: -2,
    right: -2,
    bottom: -2,
    backgroundColor: 'var(--card-bg-color)',
    opacity: 0.8,
  },
})

export function Overlay(props: ComponentProps<typeof Layer>) {
  const {className, style, ...rest} = props
  return <Layer {...rest} {...sx(styles.overlay, className, style)} />
}
