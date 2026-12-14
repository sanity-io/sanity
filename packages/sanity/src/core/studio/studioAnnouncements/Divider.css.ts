import {css} from '#styled-system/css'

export const hr = css({
  'height': '1px',
  'background': 'var(--card-border-color)',
  'width': '100%',
  'opacity': 0,
  'transition': 'opacity 0.3s ease',
  'margin': 0,
  'border': 'none',
  '&[data-show]': {
    opacity: 1,
  },
})
