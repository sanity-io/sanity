import {css} from '#styled-system/css'

export const root = css({
  '&&': {
    maxWidth: '220px',
  },
})

/** Seven rows of 41px, the padding of the list on both sides and half a row to hint at more. */
export const listWrap = css({
  '&&': {
    maxHeight: 'calc(41px * 7 + 4px * 2 + 41px / 2)',
  },
})
