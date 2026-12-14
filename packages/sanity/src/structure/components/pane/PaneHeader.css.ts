import {css} from '#styled-system/css'

export const paneHeaderRoot = css({
  'lineHeight': 0,
  'top': 0,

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

  '&[data-border]:not([data-collapsed]):after': {
    borderBottomColor: 'var(--card-border-color)',
  },
})

export const paneHeaderCard = css({
  backgroundColor: 'var(--card-bg-color)',
  color: 'var(--card-fg-color)',
})

export const paneHeaderLayout = css({
  'transformOrigin': 'calc(51px / 2)',

  '[data-collapsed] > div > &': {
    transform: 'rotate(90deg)',
  },
})

export const paneHeaderTitleCard = css({
  'minWidth': 0,
  'backgroundColor': 'var(--card-bg-color)',

  '&:focus-visible': {
    outline: 'none',
    boxShadow:
      'inset 0 0 0 1px var(--card-focus-ring-color), inset 0 0 0 1px var(--card-border-color)',
  },

  '& [data-ui="Text"]': {
    color: 'var(--card-fg-color)',
  },
})

export const paneHeaderTitleText = css({
  '&&': {
    cursor: 'default',
    outline: 'none',
    minWidth: 0,
  },
})
