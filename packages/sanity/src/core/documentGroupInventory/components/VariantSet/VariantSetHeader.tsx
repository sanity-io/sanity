import * as stylex from '@stylexjs/stylex'
import {type ComponentProps} from 'react'

import {mergeStyleXProps} from '../../../form/components/mergeStyleXProps'
import {rowMarker} from './markers.stylex'
import {rowStyles} from './rowStyles'

/**
 * A set's header row. Its checkbox sits in the same column as the rows' checkboxes, and its icon in
 * the trailing column with the rows' marks. The header is also the group's collapse toggle.
 */
export function VariantSetHeader(
  props: {
    /** Whether the group's rows are hidden. */
    collapsed?: boolean
    /** Whether the group is collapsed and holds the version open in the form. */
    openInside?: boolean
    /** Whether the set exists only for the ghost row of a draft not created yet. */
    pending?: boolean
  } & ComponentProps<'header'>,
) {
  const {collapsed, openInside, pending, className, style, children, ...rest} = props

  return (
    <header
      {...rest}
      {...mergeStyleXProps(
        stylex.props(
          rowMarker,
          rowStyles.row,
          rowStyles.header,
          openInside && rowStyles.headerOpenInside,
          pending && rowStyles.headerPending,
        ),
        {className, style},
      )}
      data-collapsed={collapsed ? '' : undefined}
      data-open-inside={openInside ? '' : undefined}
      data-pending={pending ? '' : undefined}
    >
      {children}
    </header>
  )
}
