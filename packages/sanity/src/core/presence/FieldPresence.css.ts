import {css} from '#styled-system/css'

export const flexWrapper = css({
  '& > div:first-child': {
    flex: 1,
    minWidth: 0,
  },
})

export const innerBox = css({
  minWidth: '23px',
  verticalAlign: 'top',
})
