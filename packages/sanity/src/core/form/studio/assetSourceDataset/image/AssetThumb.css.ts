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

// `&&`: the kit's `Card` sets its own `display` and padding classes
export const container = css({
  '&&': {
    position: 'relative',
    zIndex: 1,
    paddingBottom: '100%',
  },
})

export const root = css({
  position: 'relative',
  display: 'inherit',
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

  // If hover is supported, hide the buttons until the user hovers or focuses the asset.
  // Use opacity to enable the buttons to still be focusable
  '@media (hover: hover)': {
    '& button': {
      opacity: 0,
    },
    '[data-asset-thumb]:is(:hover, :focus-within) &': {
      '& button': {
        opacity: 1,
      },
    },
  },
})
