import {css} from '#styled-system/css'

export const image = css({
  position: 'absolute',
  zIndex: 1,
  top: 0,
  left: 0,
  width: '100%',
  height: '100%',
  display: 'block',
  objectFit: 'contain',
})

export const container = css({
  position: 'relative',
  zIndex: 1,
  width: '100%',
  paddingBottom: '100%',
})

/** The thumbnail is a ghost button that the image fills, like a card. */
export const thumbButton = css({
  '&&&&': {
    display: 'block',
    width: '100%',
    height: 'auto',
    padding: '2px',
  },
})

export const root = css({
  'position': 'relative',
  'display': 'inherit',

  // If hover is supported, the menu button is hidden until the user hovers or focuses the asset.
  // Opacity keeps the buttons focusable.
  '@media (hover: hover)': {
    '& [data-menu-container] button': {
      opacity: 0,
    },
    '&:hover [data-menu-container] button, &:focus-within [data-menu-container] button': {
      opacity: 1,
    },
  },
})

export const menuContainer = css({
  'boxSizing': 'border-box',
  'position': 'absolute',
  'zIndex': 2,
  'top': '3px',
  'right': '3px',

  '& button[data-selected]': {
    display: 'block',
  },
})
