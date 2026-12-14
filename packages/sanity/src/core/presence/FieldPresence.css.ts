import {css} from '#styled-system/css'

export const flexWrapper = css({
  '& > div:first-child': {
    flex: 1,
    minWidth: 0,
  },
})

/** The height is `AVATAR_SIZE` from `./constants` */
export const innerBox = css({
  height: '25px',
  minWidth: '23px',
  verticalAlign: 'top',
})
