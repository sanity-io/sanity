import {css} from '#styled-system/css'

/** The scroller of the header chips. Its first child is the one that scrolls. */
export const horizontalScroller = css({
  'zIndex': 1,
  'flex': 1,
  'position': 'relative',
  '& > div': {
    // scrollbar-width is not inherited, so it has to be set on the element that scrolls
    'scrollbarWidth': 'none',
    '&::-webkit-scrollbar': {
      width: 0,
      height: 0,
    },
  },
})

/** Fades the chips out where the scroller has more to show on the right. */
export const horizontalScrollerGradient = css({
  '&::after': {
    content: '""',
    display: 'block',
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    width: '150px',
    background:
      'linear-gradient(to right, rgb(from var(--card-bg-color) r g b / 0), var(--card-bg-color))',
    pointerEvents: 'none',
  },
})
