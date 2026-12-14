import {clsx} from 'clsx'
import {type ComponentProps} from 'react'

import {Box, type BoxProps} from '../../../../ui-kit'
import {
  menuItemIndicator,
  menuItemIndicatorDefaultPerspective,
  menuItemIndicatorFirst,
  menuItemIndicatorInRange,
  menuItemIndicatorJoinsNext,
  menuItemIndicatorLast,
  menuLabelIndicator,
  menuLabelIndicatorWithinRange,
} from './ReleasesLayerIndicator.css'

export function ReleasesMenuItemIndicator(
  props: ComponentProps<'div'> & {
    $inRange: boolean
    $last: boolean
    $first: boolean
    $isDefaultPerspective: boolean
  },
) {
  const {$inRange, $last, $first, $isDefaultPerspective, className, ...rest} = props

  return (
    <div
      {...rest}
      className={clsx(
        menuItemIndicator,
        $inRange && !$last && menuItemIndicatorJoinsNext,
        $inRange && !$last && $isDefaultPerspective && menuItemIndicatorDefaultPerspective,
        $inRange && menuItemIndicatorInRange,
        $first && menuItemIndicatorFirst,
        $last && menuItemIndicatorLast,
        className,
      )}
    />
  )
}

export function ReleasesMenuLabelIndicator(props: BoxProps & {$withinRange: boolean}) {
  const {$withinRange, className, ...rest} = props

  return (
    <Box
      {...rest}
      className={clsx(menuLabelIndicator, $withinRange && menuLabelIndicatorWithinRange, className)}
    />
  )
}
