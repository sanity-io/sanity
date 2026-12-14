import {css} from '#styled-system/css'

const rootBase = {
  'lineHeight': 0,
  'top': 0,

  // Doubled class: `Layer` sets its own `position: relative`
  '&&': {position: 'sticky'},
} as const

export const rootBorder = css(rootBase, {
  '&:not([data-collapsed]):after': {
    content: '""',
    display: 'block',
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: '-1px',
    borderBottom: '1px solid var(--card-border-color)',
    opacity: 1,
  },
})

export const rootNoBorder = css(rootBase, {
  '&:not([data-collapsed]):after': {
    content: '""',
    display: 'block',
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: '-1px',
    borderBottom: '1px solid transparent',
    opacity: 1,
  },
})

export const layout = css({
  'transformOrigin': 'calc(51px / 2)',

  '[data-collapsed] > div > &': {
    transform: 'rotate(90deg)',
  },
})

/** Disables the colour updates of the title card on hover */
export const titleCard = css({
  'minWidth': 0,

  '& [data-ui="Text"]': {
    color: 'var(--card-fg-color)',
  },
})

export const titleTextSkeleton = css({
  '&&': {
    width: '66%',
    maxWidth: '175px',
  },
})

export const titleText = css({
  cursor: 'default',
  outline: 'none',
  minWidth: 0,
})
