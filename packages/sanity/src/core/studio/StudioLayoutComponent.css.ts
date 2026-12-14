import {css} from '#styled-system/css'

export const searchFullscreenPortalCard = css({
  '&&': {
    height: '100%',
    left: 0,
    overflow: 'clip',
    position: 'fixed',
    top: 0,
    width: '100%',
    zIndex: 200,
  },
})
