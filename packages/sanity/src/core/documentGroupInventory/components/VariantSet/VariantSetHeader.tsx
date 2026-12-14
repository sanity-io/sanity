import {clsx} from 'clsx'
import {type ComponentProps} from 'react'

import {variantSetEntry} from './VariantSetEntry.css'
import {variantSetHeader} from './VariantSetHeader.css'

/**
 * A set's header row. Its checkbox sits in the same column as the rows' checkboxes, and its icon in
 * the trailing column with the rows' marks. The header is also the group's collapse toggle.
 */
export function VariantSetHeader({className, ...props}: ComponentProps<'header'>) {
  return <header {...props} className={clsx(variantSetEntry, variantSetHeader, className)} />
}
