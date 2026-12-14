import {type ComponentProps} from 'react'

import {type StyleXArg} from '../../../../kit'
import {VariantSetEntry} from './VariantSetEntry'
import {headerStyles} from './VariantSetEntry.styles'

/**
 * A set's header row. Its checkbox sits in the same column as the rows' checkboxes, and its icon in
 * the trailing column with the rows' marks. The header is also the group's collapse toggle.
 */
export function VariantSetHeader({
  openInside,
  pending,
  xstyle,
  ...props
}: Omit<ComponentProps<typeof VariantSetEntry>, 'as' | 'current'> & {
  /** Whether the set is collapsed and holds the version open in the form. */
  openInside?: boolean
  xstyle?: StyleXArg
}) {
  return (
    <VariantSetEntry
      {...props}
      as="header"
      data-open-inside={openInside ? '' : undefined}
      pending={pending}
      xstyle={[
        headerStyles.root,
        openInside && headerStyles.openInside,
        pending && headerStyles.pending,
        xstyle,
      ]}
    />
  )
}
