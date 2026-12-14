import {css} from '#styled-system/css'

export const buttonContainer = css({
  position: 'relative',
})

export const badge = css({
  '&&': {
    position: 'absolute',
    top: '-2px',
    right: '-2px',
  },
})
