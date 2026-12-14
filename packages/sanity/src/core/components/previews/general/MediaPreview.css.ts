import {css} from '#styled-system/css'

export const progressFlex = css({
  '&:before': {
    backgroundColor: 'var(--card-bg-color)',
    opacity: 0.75,
    content: '""',
    display: 'block',
    position: 'absolute',
    left: 0,
    top: 0,
    right: 0,
    bottom: 0,
  },

  '& > svg': {
    position: 'relative',
    zIndex: 2,
  },
})

export const tooltipContentStack = css({
  maxWidth: '200px',
})
