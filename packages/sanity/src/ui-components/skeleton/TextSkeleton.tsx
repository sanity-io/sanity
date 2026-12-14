import {clsx} from 'clsx'

import {Skeleton, type SkeletonProps} from './Skeleton'
import {textSkeletonSize} from './Skeleton.css'

/** @internal */
export interface TextSkeletonProps extends SkeletonProps {
  /** The size of the text the skeleton stands in for. Defaults to `2`. */
  size?: 0 | 1 | 2 | 3 | 4
}

/**
 * A `Skeleton` as tall as a line of text of the given size.
 *
 * @internal
 */
export function TextSkeleton({className, size = 2, ...rest}: TextSkeletonProps) {
  return (
    <Skeleton
      data-ui="TextSkeleton"
      {...rest}
      className={clsx(textSkeletonSize[size], className)}
    />
  )
}
