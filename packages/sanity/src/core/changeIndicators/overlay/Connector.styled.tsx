import * as stylex from '@stylexjs/stylex'
import {type ComponentProps} from 'react'

import {sx} from '../../../kit/sx'
import {ClampedRect} from './ClampedRect'

const styles = stylex.create({
  debugRect: {
    stroke: '#ccc',
    fill: 'none',
    pointerEvents: 'none',
    strokeLinecap: 'round',
  },

  connectorPath: {
    fill: 'none',
    pointerEvents: 'none',
    strokeLinejoin: 'round',
    stroke: 'var(--card-badge-caution-dot-color)',
  },

  interactivePath: {
    fill: 'none',
    pointerEvents: 'stroke',
    stroke: 'transparent',
    cursor: 'pointer',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    opacity: {
      'default': 0,
      ':hover': 0.2,
    },
  },

  rightBarWrapper: {
    stroke: 'none',
    pointerEvents: 'none',
    fill: 'var(--card-badge-caution-dot-color)',
  },
})

export function DebugRect(props: ComponentProps<'rect'>) {
  const {className, style, ...restProps} = props

  return <rect {...restProps} {...sx(styles.debugRect, className, style)} />
}

export function ConnectorPath(props: ComponentProps<'path'>) {
  const {className, style, ...restProps} = props

  return <path {...restProps} {...sx(styles.connectorPath, className, style)} />
}

export function InteractivePath(props: ComponentProps<'path'>) {
  const {className, style, ...restProps} = props

  return <path {...restProps} {...sx(styles.interactivePath, className, style)} />
}

export function RightBarWrapper(props: ComponentProps<typeof ClampedRect>) {
  const {className, style, ...restProps} = props

  return <ClampedRect {...restProps} {...sx(styles.rightBarWrapper, className, style)} />
}
