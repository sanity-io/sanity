import {css} from '#styled-system/css'

export const iframeElement = css({
  boxShadow: '0 0 0 1px var(--card-border-color)',
  border: 0,
  maxHeight: '100%',
  width: '100%',
})

export const iframeOverlay = css({
  position: 'absolute',
  inset: 0,
  background: 'transparent',
})
