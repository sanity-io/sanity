import * as stylex from '@stylexjs/stylex'
import {type ComponentProps} from 'react'

import {WithIntersection} from './WithIntersection'

const styles = stylex.create({
  // The in-flow children are the top sentinel, the content wrapper and the bottom sentinel.
  // Laying them out as a flex column lets the content wrapper fill the root when the root is given
  // a definite height (e.g. inside the fullscreen Portable Text editor), so `height: 100%` chains
  // through it. With an auto height root this is equivalent to normal block flow. A flex column
  // rather than a grid: a grid item's containing block is its grid area, which would pin the
  // sticky sentinels to their own 1px rows, while a flex item's is the whole container.
  root: {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
  },
  // Wraps the overlay's children; grows to fill the root, never shrinks below its content
  content: {
    flex: '1 1 auto',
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
    flex: 'none',
    height: 1,
    top: 'auto',
    backgroundColor: 'transparent',
  },
  topOffset: (top: number) => ({
    top,
  }),
  topDebug: {
    backgroundColor: 'red',
  },
  middleDebug: {
    backgroundColor: 'rgba(255, 0, 0, 0.25)',
    outline: '1px solid #00b',
    visibility: 'visible',
  },
  bottom: {
    position: 'sticky',
    flex: 'none',
    bottom: -1,
    height: 1,
    backgroundColor: 'transparent',
  },
  bottomDebug: {
    backgroundColor: 'blue',
  },
})

type RegionProps = ComponentProps<typeof WithIntersection> & {$debug: boolean}

type DivProps = ComponentProps<'div'>

export function RootWrapper(props: DivProps) {
  return <div {...props} {...stylex.props(styles.root)} />
}

export function ContentWrapper(props: DivProps) {
  return <div {...props} {...stylex.props(styles.content)} />
}

export function OverlayWrapper(props: DivProps) {
  return <div {...props} {...stylex.props(styles.overlay)} />
}

export function TopRegionWrapper({
  $debug,
  $margins,
  ...props
}: RegionProps & {$margins?: [number, number, number, number]}) {
  return (
    <WithIntersection
      {...props}
      {...stylex.props(
        styles.region,
        styles.top,
        $margins && styles.topOffset($margins[0] - 1),
        $debug && styles.topDebug,
      )}
    />
  )
}

export function MiddleRegionWrapper({$debug, style, ...props}: RegionProps) {
  const {className, style: stylexStyle} = stylex.props(styles.region, $debug && styles.middleDebug)

  return <WithIntersection {...props} className={className} style={{...stylexStyle, ...style}} />
}

export function BottomRegionWrapper({$debug, ...props}: RegionProps) {
  return (
    <WithIntersection
      {...props}
      {...stylex.props(styles.region, styles.bottom, $debug && styles.bottomDebug)}
    />
  )
}
