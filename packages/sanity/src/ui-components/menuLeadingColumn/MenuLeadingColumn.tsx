import * as stylex from '@stylexjs/stylex'
import {type HTMLAttributes, type RefAttributes} from 'react'

import {sx} from '../../kit/sx'

const styles = stylex.create({
  // The leading column of a menu row: a 21px box, the width of the glyph box a `MenuItem`'s `icon`
  // slot draws, so a row that lays out its own leading glyph lines up with the rows that use the
  // slot. The glyph is centred in the box across and along it.
  //
  // Glyphs trim their own box (ui5 `Icon` with a `-0.375rem` margin), so they overflow the box
  // evenly on every side rather than leaving it off-centre.
  menuLeadingColumn: {
    display: 'flex',
    flex: 'none',
    alignItems: 'center',
    justifyContent: 'center',
    width: 21,
    // The glyph's box height, so a column in a row of its own text lines sits on the first line
    height: 21,
  },
})

/** @internal */
export type MenuLeadingColumnProps = HTMLAttributes<HTMLSpanElement> &
  RefAttributes<HTMLSpanElement>

/**
 * The 21px column that leads a row in the navbar's menus. Every row's glyph (a release dot, a
 * variant diamond, a calendar) is centred in it, so the glyphs of different menus share one
 * vertical line. Put it first in a row of your own layout; rows built with `MenuItem`'s `icon`
 * slot already have the same column.
 *
 * @internal
 */
export function MenuLeadingColumn(props: MenuLeadingColumnProps) {
  const {className, ref, style, ...rest} = props

  return <span {...rest} {...sx(styles.menuLeadingColumn, className, style)} ref={ref} />
}
