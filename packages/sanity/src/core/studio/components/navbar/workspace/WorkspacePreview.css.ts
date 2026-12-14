import {css} from '#styled-system/css'

export const media = css({
  'borderRadius': '0.25rem',
  'padding': 0,
  '&[data-size="small"]': {
    width: '25px',
    height: '25px',
  },
  '&[data-size="large"]': {
    width: '41px',
    height: '41px',
  },
  '& svg': {
    width: '100%',
    height: '100%',
    borderRadius: 'inherit',
  },
})
