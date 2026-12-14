import {css} from '#styled-system/css'

export const recentSearchItemButton = css({
  '&&&': {
    borderRadius: 'var(--sui-radius-2)',
    cursor: 'default',
    width: '100%',
  },
  '@media (hover: hover)': {
    '&:hover [data-close-button]': {
      visibility: 'visible',
    },
  },
})

export const closeButtonDiv = css({
  'opacity': 0.8,
  'visibility': 'hidden',
  '@media (hover: hover)': {
    '&:hover': {
      opacity: 0.4,
    },
  },
})
