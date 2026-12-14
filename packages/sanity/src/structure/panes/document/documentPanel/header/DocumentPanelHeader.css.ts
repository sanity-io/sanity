import {css} from '#styled-system/css'

export const toolbar = css({
  lineHeight: 0,
})

export const horizontalScroller = css({
  'zIndex': 1,
  'flex': 1,
  'position': 'relative',
  '& > div': {
    // `scrollbar-width` is not inherited, so it has to be set on the element that scrolls
    'scrollbarWidth': 'none',
    '&::-webkit-scrollbar': {
      width: 0,
      height: 0,
    },
  },
})

export const horizontalScrollerGradient = css({
  '&::after': {
    content: '""',
    display: 'block',
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    width: '150px',
    background: 'linear-gradient(to right, transparent, var(--card-bg-color))',
    pointerEvents: 'none',
  },
})
