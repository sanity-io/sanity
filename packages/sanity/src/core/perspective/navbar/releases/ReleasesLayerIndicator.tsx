import {Box, type BoxProps} from '@sanity/ui'
import {clsx} from 'clsx'
import {type ComponentProps} from 'react'

import {releasesMenuItemIndicator, releasesMenuLabelIndicator} from './ReleasesLayerIndicator.css'

export function ReleasesMenuItemIndicator({
  $inRange,
  $last,
  $first,
  $isDefaultPerspective,
  className,
  ...rest
}: {
  $inRange: boolean
  $last: boolean
  $first: boolean
  $isDefaultPerspective: boolean
} & ComponentProps<'div'>) {
  return (
    <div
      {...rest}
      className={clsx(releasesMenuItemIndicator, className)}
      data-default-perspective={$isDefaultPerspective ? '' : undefined}
      data-first={$first ? '' : undefined}
      data-in-range={$inRange ? '' : undefined}
      data-last={$last ? '' : undefined}
    />
  )
}

export function ReleasesMenuLabelIndicator({
  $withinRange,
  className,
  ...rest
}: {$withinRange: boolean} & BoxProps) {
  return (
    <Box
      {...rest}
      className={clsx(releasesMenuLabelIndicator, className)}
      data-within-range={$withinRange ? '' : undefined}
    />
  )
}
