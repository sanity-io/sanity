import {clsx} from 'clsx'
import {type ComponentProps} from 'react'

import {variantSetEntry} from './VariantSetEntry.css'
import {variantSetHeader} from './VariantSetHeader.css'

/**
 * A set's header row. Its checkbox sits in the same column as the rows' checkboxes, and its icon in
 * the trailing column with the rows' marks. The header is also the group's collapse toggle.
 */
export function VariantSetHeader(props: ComponentProps<'header'>) {
  const {className, ...rest} = props
  return <header {...rest} className={clsx(variantSetEntry, variantSetHeader, className)} />
}
