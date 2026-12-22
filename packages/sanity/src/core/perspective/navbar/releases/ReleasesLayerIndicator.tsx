import {clsx} from 'clsx'
import {type ComponentPropsWithRef} from 'react'
import {Box, type BoxProps} from 'ui5'

import {
  menuItemIndicator,
  menuItemIndicatorFirst,
  menuItemIndicatorInRange,
  menuItemIndicatorInRangeTail,
  menuItemIndicatorLast,
  menuLabelIndicator,
  menuLabelIndicatorWithinRange,
} from './ReleasesLayerIndicator.css'

export function ReleasesMenuItemIndicator(
  props: ComponentPropsWithRef<'div'> & {
    $inRange: boolean
    $last: boolean
    $first: boolean
    $isDefaultPerspective: boolean
  },
): React.JSX.Element {
  const {$inRange, $last, $first, $isDefaultPerspective, className, ...rest} = props

  return (
    <div
      {...rest}
      className={clsx(
        menuItemIndicator,
        $inRange &&
          !$last &&
          ($isDefaultPerspective
            ? menuItemIndicatorInRangeTail.default
            : menuItemIndicatorInRangeTail.other),
        $inRange && menuItemIndicatorInRange,
        $first && menuItemIndicatorFirst,
        $last && menuItemIndicatorLast,
        className,
      )}
    />
  )
}

export function ReleasesMenuLabelIndicator(
  props: BoxProps & {$withinRange: boolean},
): React.JSX.Element {
  const {$withinRange, className, ...rest} = props

  return (
    <Box
      {...rest}
      className={clsx(menuLabelIndicator, $withinRange && menuLabelIndicatorWithinRange, className)}
    />
  )
}
