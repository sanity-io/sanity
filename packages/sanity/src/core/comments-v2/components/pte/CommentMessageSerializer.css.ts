import {css} from '#styled-system/css'

export const portableTextWrap = css({
  '& > [data-ui="Text"]:not(:first-child)': {
    marginTop: '1em',
  },
  '& > [data-ui="Text"]:empty': {
    display: 'none',
  },
})
