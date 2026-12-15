import {Card, useTheme_v2 as useThemeV2} from '@sanity/ui'
import {clsx} from 'clsx'
import {type ComponentProps, type CSSProperties} from 'react'

import {
  borderColorVar,
  MARK_COLUMN_WIDTH,
  PRESENCE_COLUMN_WIDTH,
  space2Var,
  space3Var,
  variantSet,
  variantSetRows,
} from './VariantSet.css'

export {MARK_COLUMN_WIDTH, PRESENCE_COLUMN_WIDTH}

/**
 * One grid for a set's header and its rows, which are subgrids of it: the row padding, the
 * checkbox gutter, a gap, the text, a gap, the presence column, the mark column, then the row
 * padding. The header's text also takes the presence column, since a header has no avatars. Every header and
 * row text starts right after the checkbox gutter, at the same x, and every mark sits in the same
 * trailing column. The checkbox gutter is always there, so rows never move when the checkboxes
 * show. A set whose versions can never be selected, as in the picker, has no gutter.
 *
 * The padding and the gaps are tracks rather than the rows' own padding and a column gap: a subgrid's
 * padding would eat into its edge tracks, and a column gap would also open between the padding and
 * the checkbox.
 */
export function VariantSet(props: ComponentProps<typeof Card>) {
  const {className, style, ...rest} = props
  const {color, space} = useThemeV2()

  return (
    <Card
      {...rest}
      className={clsx(variantSet, className)}
      style={
        {
          [space2Var]: `${space[2]}px`,
          [space3Var]: `${space[3]}px`,
          [borderColorVar]: color.border,
          ...style,
        } as CSSProperties
      }
    />
  )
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
