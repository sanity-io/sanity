import * as stylex from '@stylexjs/stylex'
import {type HTMLProps, type SVGProps} from 'react'

import {sx} from '../sx'
import {Icon} from './Icon'
import {type Responsive} from './responsive'
import {type KitOwnProps} from './types'

const spin = stylex.keyframes({
  from: {transform: 'rotate(0deg)'},
  to: {transform: 'rotate(360deg)'},
})

const styles = stylex.create({
  spinner: {
    display: 'inline-block',
    flexShrink: 0,
    color: 'var(--card-fg-color)',
  },
  muted: {color: 'var(--card-muted-fg-color)'},
  rotate: {
    animationName: spin,
    animationDuration: '500ms',
    animationTimingFunction: 'linear',
    animationIterationCount: 'infinite',
  },
})

export interface SpinnerProps
  extends KitOwnProps, Omit<HTMLProps<HTMLDivElement>, 'as' | 'size' | 'ref'> {
  muted?: boolean
  /** An index into the icon sizes of the text sizes: 0 to 4 */
  size?: Responsive<number>
}

function SpinnerIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 25 25" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <path d="M12.5 3a9.5 9.5 0 1 1-9.5 9.5" strokeLinecap="round" />
    </svg>
  )
}

/**
 * An indeterminate loading indicator, as large as the icon of a text size.
 * @internal
 */
export function Spinner(props: SpinnerProps) {
  const {muted, size = 1, xstyle, className, style, ...rest} = props
  return (
    <div
      data-ui="Spinner"
      role="progressbar"
      {...rest}
      {...sx([styles.spinner, muted && styles.muted, xstyle], className, style)}
    >
      <Icon icon={SpinnerIcon} size={size} xstyle={styles.rotate} />
    </div>
  )
}
