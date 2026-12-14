import {css} from '#styled-system/css'

// `Card`'s `display` prop sets a class of its own
export const floatingCard = css({
  '&&:empty': {
    display: 'none',
  },
})
