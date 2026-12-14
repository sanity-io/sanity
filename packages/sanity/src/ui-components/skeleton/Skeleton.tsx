import {Box} from '@sanity/ui'
import {clsx} from 'clsx'
import {type ComponentProps, useEffect, useState} from 'react'

import {skeleton, skeletonAnimated, skeletonHidden} from './Skeleton.css'

/** @internal */
export type SkeletonProps = Omit<ComponentProps<typeof Box>, 'as' | 'children' | 'tone'> & {
  /** Sweeps a highlight across the skeleton, unless the user prefers reduced motion. */
  animated?: boolean
  /** Milliseconds to wait before the skeleton shows, so that a quick load never flashes it. */
  delay?: number
}

/**
 * A placeholder for content that is loading. Its colors come from the `--card-skeleton-color-*`
 * custom properties of the surface it sits on.
 *
 * @internal
 */
export function Skeleton({animated = false, className, delay, ...rest}: SkeletonProps) {
  const [visible, setVisible] = useState(!delay)

  useEffect(() => {
    if (!delay) return undefined
    const timeout = setTimeout(() => setVisible(true), delay)
    return () => clearTimeout(timeout)
  }, [delay])

  return (
    <Box
      data-ui="Skeleton"
      {...rest}
      className={clsx(
        skeleton,
        !(!delay || visible) && skeletonHidden,
        animated && skeletonAnimated,
        className,
      )}
    />
  )
}
