import {css} from '#styled-system/css'

export const rootLayout = css({
  '&&': {height: '100%'},
})

export const root = css({
  '&& > div': {maxWidth: 'none !important'},
})
