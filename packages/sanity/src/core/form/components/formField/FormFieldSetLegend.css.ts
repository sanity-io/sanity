import {css} from '#styled-system/css'

export const legend = css({
  // See: https://thatemil.com/blog/2015/01/03/reset-your-fieldset/
  padding: 0,
  display: 'table',
})

export const toggleButton = css({
  'appearance': 'none',
  'border': 0,
  'background': 'none',
  'color': 'inherit',
  'font': 'inherit',
  'outline': 'none',
  'borderRadius': 'var(--sui-radius-2)',
  'display': 'flex',

  '&:focus': {
    boxShadow: 'inset 0 0 0 1px var(--card-focus-ring-color)',
  },

  '&:focus:not(:focus-visible)': {
    boxShadow: 'none',
  },

  // Stretches the hit area over the closest positioned ancestor (the fieldset header row), so
  // the whole row toggles. Interactive siblings in that row need "position: relative" to stay
  // above it.
  '&::after': {
    content: '""',
    position: 'absolute',
    top: '-10px',
    right: 0,
    bottom: '-10px',
    left: '-10px',
  },
})

export const toggleIconBox = css({
  'width': '9px',
  'height': '9px',
  'marginRight': '3px',

  '& svg': {
    transition: 'transform 100ms',
  },
})
