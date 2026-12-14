import {clsx} from 'clsx'
import {type ComponentProps} from 'react'

import {variantSetEntry} from './VariantSetEntry.css'

/**
 * A row of a set (and, through `VariantSetHeader`, its header). Selection follows the UI 5 blue
 * ladder (see `selectionTokens`): pale blue for a checked row, strong blue with inverted text for
 * the row of the version open in the form.
 */
export function VariantSetEntry({className, ...props}: ComponentProps<'div'>) {
  return <div {...props} className={clsx(variantSetEntry, className)} />
}
