import {css} from '#styled-system/css'

/** Doubled to beat the container's own `width: 100%`. */
export const upsellPanel = css({
  '&&': {
    width: 'auto',
    flexShrink: 0,
  },
})
