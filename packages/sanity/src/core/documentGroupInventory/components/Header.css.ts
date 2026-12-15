import {css} from '#styled-system/css'

/** `${space[2]}px` */
export const space2Var = '--header-space-2'
/** `${space[4]}px` */
export const space4Var = '--header-space-4'
/** `${space[5]}px` */
export const space5Var = '--header-space-5'

export const header = css({
  'flex': 'none',
  'minInlineSize': 0,
  'paddingInline': `var(${space4Var})`,
  'paddingBlockStart': `var(${space4Var})`,
  'paddingBlockEnd': `calc(var(${space5Var}) * 0.5)`,
  'display': 'flex',
  'justifyContent': 'space-between',
  'alignItems': 'center',
  'gap': `var(${space2Var})`,
  '& .atom': {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: `var(${space2Var})`,
  },
  // Both toolbar modes (create version / selection) are the same height, so the list below does
  // not shift when selection mode toggles. The end of the row stacks its actions on a hidden
  // sizer that holds one of each kind of button the modes use, so the row is as tall as the
  // taller of them in either mode.
  '& .toolbar-end': {
    display: 'grid',
    justifyItems: 'end',
    alignItems: 'center',
  },
  '& .toolbar-end > *': {
    gridArea: '1 / 1',
  },
  '& .toolbar-sizer': {
    display: 'flex',
    inlineSize: 0,
    overflow: 'hidden',
    visibility: 'hidden',
  },
})
