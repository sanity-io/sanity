import {css} from '#styled-system/css'

export const recentSearchItemButton = css({
  '&&': {
    borderRadius: '{radii.2}',
    cursor: 'default',
    width: '100%',
  },
})

export const searchItemPillsBox = css({
  flexShrink: 3,
})

export const searchItemQueryFlex = css({
  flexShrink: 2,
})

export const closeButtonDiv = css({
  'opacity': 0.8,
  'visibility': 'hidden',

  '@media (hover: hover)': {
    '[data-recent-search-item]:hover &': {
      visibility: 'visible',
    },
    '&:hover': {
      opacity: 0.4,
    },
  },
})
