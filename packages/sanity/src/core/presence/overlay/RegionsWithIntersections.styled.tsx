import {clsx} from 'clsx'
import {type ComponentProps} from 'react'

import {
  bottomRegionWrapper,
  contentWrapper,
  middleRegionWrapper,
  overlayWrapper,
  rootWrapper,
  topRegionWrapper,
} from './RegionsWithIntersections.css'
import {WithIntersection} from './WithIntersection'

interface StyleProps {
  $debug: boolean
}

type RegionProps = ComponentProps<typeof WithIntersection> & StyleProps

export function RootWrapper(props: ComponentProps<'div'>) {
  const {className, ...rest} = props
  return <div {...rest} className={clsx(rootWrapper, className)} />
}

export function ContentWrapper(props: ComponentProps<'div'>) {
  const {className, ...rest} = props
  return <div {...rest} className={clsx(contentWrapper, className)} />
}

export function OverlayWrapper(props: ComponentProps<'div'>) {
  const {className, ...rest} = props
  return <div {...rest} className={clsx(overlayWrapper, className)} />
}

export function TopRegionWrapper(
  props: RegionProps & {$margins?: [number, number, number, number]},
) {
  const {$debug, $margins, className, style, ...rest} = props
  return (
    <WithIntersection
      {...rest}
      className={clsx(topRegionWrapper, className)}
      data-debug={$debug ? '' : undefined}
      style={$margins ? {top: `${$margins[0] - 1}px`, ...style} : style}
    />
  )
}

export function MiddleRegionWrapper(props: RegionProps) {
  const {$debug, className, ...rest} = props
  return (
    <WithIntersection
      {...rest}
      className={clsx(middleRegionWrapper, className)}
      data-debug={$debug ? '' : undefined}
    />
  )
}

export function BottomRegionWrapper(props: RegionProps) {
  const {$debug, className, ...rest} = props
  return (
    <WithIntersection
      {...rest}
      className={clsx(bottomRegionWrapper, className)}
      data-debug={$debug ? '' : undefined}
    />
  )
}
