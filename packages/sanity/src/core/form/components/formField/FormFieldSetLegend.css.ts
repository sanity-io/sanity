import {css} from '#styled-system/css'

/* See: https://thatemil.com/blog/2015/01/03/reset-your-fieldset/ */
export const legend = css({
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
  'borderRadius': '{radii.2}',

  '&:not([hidden])': {
    display: 'flex',
  },

  '&:focus': {
    boxShadow:
      'inset 0 0 0 max(0px, calc({spacing.focus-ring.offset} * -1)) var(--card-focus-ring-color), 0 0 0 max(0px, {spacing.focus-ring.offset}) var(--card-bg-color), 0 0 0 max(0px, calc({spacing.focus-ring.offset} + {sizes.focus-ring.width})) var(--card-focus-ring-color)',
  },

  '&:focus:not(:focus-visible)': {
    boxShadow: 'none',
  },

  /*
   * Stretches the hit area over the closest positioned ancestor (the fieldset header row), so
   * the whole row toggles. Interactive siblings in that row need "position: relative" to stay
   * above it.
   */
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
