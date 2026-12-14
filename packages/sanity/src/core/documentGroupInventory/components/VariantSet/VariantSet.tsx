import {clsx} from 'clsx'
import {type ComponentProps} from 'react'

import {toneClassName} from '../../../../ui-components/tones/tones'
import {variantSet, variantSetRows} from './VariantSet.css'

export {MARK_COLUMN_WIDTH, PRESENCE_COLUMN_WIDTH} from './VariantSet.css'

/**
 * A set of versions: one grid for its header and its rows. See `variantSet` for the columns.
 */
export function VariantSet({className, ...props}: ComponentProps<'div'>) {
  return <div {...props} className={clsx(variantSet, toneClassName('default'), className)} />
}

/**
 * A group's rows, as one element so the header's toggle can point at them (aria-controls)
 * and hide them. It takes no box of its own, so the rows stay subgrids of the set.
 *
 * @internal
 */
export function VariantSetRows({className, ...props}: ComponentProps<'div'>) {
  return <div {...props} className={clsx(variantSetRows, className)} />
}
