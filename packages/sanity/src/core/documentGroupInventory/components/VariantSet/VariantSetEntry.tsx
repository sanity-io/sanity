import {clsx} from 'clsx'
import {type ComponentProps} from 'react'

import {variantSetEntry} from './VariantSetEntry.css'

/**
 * A row of a set (and, through `VariantSetHeader`, its header). Selection follows the blue ladder
 * of `selectionTokens`: pale blue for a checked row, strong blue with inverted text for the row of
 * the version open in the form.
 */
export function VariantSetEntry(props: ComponentProps<'div'>) {
  const {className, ...rest} = props
  return <div {...rest} className={clsx(variantSetEntry, className)} />
}
