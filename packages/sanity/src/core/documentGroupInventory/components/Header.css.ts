import {css} from '#styled-system/css'

export const header = css({
  'flex': 'none',
  'minInlineSize': 0,
  'paddingInline': 'var(--sui-space-4)',
  'paddingBlockStart': 'var(--sui-space-4)',
  'paddingBlockEnd': 'calc(var(--sui-space-5) * 0.5)',

  '&, & .atom': {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 'var(--sui-space-2)',
  },

  /*
   * Both toolbar modes (create version / selection) are the same height, so the list below does
   * not shift when selection mode toggles. The end of the row stacks its actions on a hidden
   * sizer that holds one of each kind of button the modes use, so the row is as tall as the
   * taller of them in either mode.
   */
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
