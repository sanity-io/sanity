import * as stylex from '@stylexjs/stylex'
import {type ComponentProps} from 'react'

import {mergeStyleXProps} from '../../../form/components/mergeStyleXProps'
import {rowMarker} from './markers.stylex'
import {rowStyles} from './rowStyles'

/**
 * A row of a set. Selection follows a blue ladder (see `selectionTokens.stylex`): pale blue for a
 * checked row, strong blue with inverted text for the row of the version open in the form.
 *
 * @internal
 */
export function VariantSetEntry(
  props: {
    /** Whether this is the version open in the form. */
    current?: boolean
    /** Whether this is the ghost row of a draft not created yet. */
    pending?: boolean
  } & ComponentProps<'div'>,
) {
  const {current, pending, className, style, children, ...rest} = props

  return (
    <div
      {...rest}
      {...mergeStyleXProps(
        stylex.props(
          rowMarker,
          rowStyles.row,
          current && !pending && rowStyles.current,
          pending && rowStyles.pending,
        ),
        {className, style},
      )}
      data-current={current ? 'true' : undefined}
      data-pending={pending ? 'true' : undefined}
    >
      {children}
    </div>
  )
}
