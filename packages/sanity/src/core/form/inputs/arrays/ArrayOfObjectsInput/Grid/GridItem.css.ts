import {css} from '#styled-system/css'

export const previewCard = css({
  'borderTopLeftRadius': 'inherit',
  'borderTopRightRadius': 'inherit',
  'position': 'relative',
  '@media (hover: hover)': {
    '&&&&:hover': {
      filter: 'brightness(95%)',
    },
  },
  '&&&&:focus-visible': {
    outline: 'none',
    boxShadow: '0 0 0 2px var(--card-focus-ring-color)',
  },
})
