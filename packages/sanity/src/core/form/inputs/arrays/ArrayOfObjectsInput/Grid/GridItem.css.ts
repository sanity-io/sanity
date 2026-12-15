import {css} from '#styled-system/css'

export const previewCard = css({
  'borderTopRightRadius': 'inherit',
  'borderTopLeftRadius': 'inherit',
  'height': '100%',
  'position': 'relative',

  '@media (hover: hover)': {
    '&:hover': {
      filter: 'brightness(95%)',
    },
  },

  '&:focus:focus-visible': {
    boxShadow: '0 0 0 2px var(--card-focus-ring-color)',
  },
})
