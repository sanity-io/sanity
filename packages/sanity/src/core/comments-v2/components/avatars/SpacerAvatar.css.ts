import {css} from '#styled-system/css'

/** The widths of the four avatar sizes. */
export const spacerAvatar = css({
  'minWidth': '25px',
  '&[data-size="0"]': {minWidth: '19px'},
  '&[data-size="1"]': {minWidth: '25px'},
  '&[data-size="2"]': {minWidth: '33px'},
  '&[data-size="3"]': {minWidth: '49px'},
})
