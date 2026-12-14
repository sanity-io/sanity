import {css} from '#styled-system/css'

export const closeButton = css({
  '&&': {
    borderRadius: '0 {radii.2} {radii.2} 0',
  },
})

export const closeCard = css({
  position: 'absolute',
  right: 0,
})

export const containerDiv = css({
  alignItems: 'center',
  display: 'inline-flex',
  maxWidth: '100%',
  position: 'relative',
})

export const labelButton = css({
  '&&': {
    border: 'none',
    width: '100%',
  },
})
