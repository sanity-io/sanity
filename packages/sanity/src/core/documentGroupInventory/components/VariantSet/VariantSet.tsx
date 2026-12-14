import {clsx} from 'clsx'
import {type ComponentProps} from 'react'

import {Card} from '../../../../ui-kit'
import {MARK_COLUMN_WIDTH, PRESENCE_COLUMN_WIDTH} from './columns'
import {variantSet, variantSetRows} from './VariantSet.css'

export {MARK_COLUMN_WIDTH, PRESENCE_COLUMN_WIDTH}

/**
 * One grid for a set's header and its rows, which are subgrids of it (see `VariantSet.css.ts`).
 */
export function VariantSet(props: ComponentProps<typeof Card>) {
  const {className, ...rest} = props
  return <Card {...rest} className={clsx(variantSet, className)} />
}

/**
 * A group's rows, as one element so the header's toggle can point at them (aria-controls)
 * and hide them. It takes no box of its own, so the rows stay subgrids of the set.
 *
 * @internal
 */
export function VariantSetRows(props: ComponentProps<'div'>) {
  const {className, ...rest} = props
  return <div {...rest} className={clsx(variantSetRows, className)} />
}
