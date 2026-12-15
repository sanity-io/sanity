import {css} from '#styled-system/css'

export const overlayContainer = css({
  position: 'relative',
})

export const contentContainer = css({
  zIndex: 13,
  opacity: 0,
  transition: 'opacity 300ms linear',
})

export const cardContainer = css({
  border: '1px solid var(--card-border-color)',
  position: 'absolute',
  top: 0,
  left: 0,
  width: '100%',
  height: '100%',
  zIndex: 12,
  transition: 'opacity 150ms ease-in-out',
  opacity: 0,
  boxSizing: 'border-box',
})

export const flexContainer = css({
  'position': 'absolute',
  'top': 0,
  'left': 0,
  'width': '100%',
  'height': '100%',

  '&:hover [data-activate-overlay-card], &:focus [data-activate-overlay-card]': {
    opacity: 0.9,
  },

  '&:hover [data-activate-overlay-content], &:focus [data-activate-overlay-content]': {
    opacity: 1,
  },
})
