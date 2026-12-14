import {css} from '#styled-system/css'

export const rootLayer = css({
  '&&': {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    overflow: 'hidden',
  },
})

export const headerRoot = css({
  '&&': {
    position: 'relative',
    zIndex: 1,
    lineHeight: 0,
  },
})
