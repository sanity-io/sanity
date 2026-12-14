import * as stylex from '@stylexjs/stylex'
import {type ComponentProps, type CSSProperties} from 'react'

import {sx} from '../../../kit'
import {WithIntersection} from './WithIntersection'

const styles = stylex.create({
  root: {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
  },
  content: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 'auto',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    pointerEvents: 'none',
    zIndex: 13,
  },
  region: {
    overflow: 'clip',
    pointerEvents: 'none',
    position: 'absolute',
  },
  top: {
    zIndex: 100,
    position: 'sticky',
    flexGrow: 0,
    flexShrink: 0,
    flexBasis: 'auto',
    height: 1,
  },
  bottom: {
    position: 'sticky',
    flexGrow: 0,
    flexShrink: 0,
    flexBasis: 'auto',
    bottom: -1,
    height: 1,
  },
})

/**
 * The in-flow children are the top sentinel, the content wrapper and the bottom sentinel. Laying
 * them out as a flex column lets the content wrapper fill the root when the root is given a
 * definite height (e.g. inside the fullscreen Portable Text editor), so `height: 100%` chains
 * through it. With an auto height root this is equivalent to normal block flow. A flex column
 * rather than a grid: a grid item's containing block is its grid area, which would pin the sticky
 * sentinels to their own 1px rows, while a flex item's is the whole container.
 */
export function RootWrapper(props: ComponentProps<'div'>) {
  const {className, style, ...rest} = props
  return <div {...rest} {...sx(styles.root, className, style)} />
}

/** Wraps the overlay's children; grows to fill the root, never shrinks below its content */
export function ContentWrapper(props: ComponentProps<'div'>) {
  const {className, style, ...rest} = props
  return <div {...rest} {...sx(styles.content, className, style)} />
}

export function OverlayWrapper(props: ComponentProps<'div'>) {
  const {className, style, ...rest} = props
  return <div {...rest} {...sx(styles.overlay, className, style)} />
}

type RegionWrapperProps = ComponentProps<typeof WithIntersection> & {
  /** Paints the region, to see where the sentinels are. */
  debug: boolean
}

const DEBUG_TOP: CSSProperties = {backgroundColor: 'red'}
const DEBUG_MIDDLE: CSSProperties = {
  background: 'rgba(255, 0, 0, 0.25)',
  outline: '1px solid #00b',
}
const DEBUG_BOTTOM: CSSProperties = {backgroundColor: 'blue'}

export function TopRegionWrapper(
  props: RegionWrapperProps & {margins?: [number, number, number, number]},
) {
  const {className, style, debug, margins, ...rest} = props
  return (
    <WithIntersection
      {...rest}
      {...sx([styles.region, styles.top], className, {
        top: margins ? `${margins[0] - 1}px` : 'auto',
        ...(debug ? DEBUG_TOP : undefined),
        ...style,
      })}
    />
  )
}

export function MiddleRegionWrapper(props: RegionWrapperProps) {
  const {className, style, debug, ...rest} = props
  return (
    <WithIntersection
      {...rest}
      {...sx(styles.region, className, {...(debug ? DEBUG_MIDDLE : undefined), ...style})}
    />
  )
}

export function BottomRegionWrapper(props: RegionWrapperProps) {
  const {className, style, debug, ...rest} = props
  return (
    <WithIntersection
      {...rest}
      {...sx([styles.region, styles.bottom], className, {
        ...(debug ? DEBUG_BOTTOM : undefined),
        ...style,
      })}
    />
  )
}
