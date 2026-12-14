import {primitives} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type ComponentProps} from 'react'

import {sx} from '../../../kit'

const styles = stylex.create({
  header: {
    flex: 'none',
    minWidth: 0,
    paddingInline: primitives['--sanity-space-4'],
    paddingBlockStart: primitives['--sanity-space-4'],
    paddingBlockEnd: `calc(${primitives['--sanity-space-5']} * 0.5)`,
  },
  // The header's row, and each action group in it
  atom: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: primitives['--sanity-space-2'],
  },
  // Both toolbar modes (create version / selection) are the same height, so the list below does
  // not shift when selection mode toggles. The end of the row stacks its actions on a hidden
  // sizer that holds one of each kind of button the modes use, so the row is as tall as the
  // taller of them in either mode.
  toolbarEnd: {
    display: 'grid',
    justifyItems: 'end',
    alignItems: 'center',
  },
  stacked: {gridArea: '1 / 1'},
  toolbarSizer: {
    display: 'flex',
    width: 0,
    overflow: 'hidden',
    visibility: 'hidden',
  },
})

export const headerStyles = styles

/** The inventory's header row. */
export function Header({className, style, ...props}: ComponentProps<'div'>) {
  return <div {...props} {...sx([styles.header, styles.atom], className, style)} />
}
