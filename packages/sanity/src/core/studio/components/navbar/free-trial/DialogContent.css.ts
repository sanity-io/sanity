import {css} from '#styled-system/css'

/** The button that closes the dialog, over the image in its top right corner. */
export const closeButton = css({
  '&&&&&': {
    'position': 'absolute',
    'top': '12px',
    'right': '12px',
    'zIndex': 20,
    'borderRadius': '9999px',
    'boxShadow': 'none',
    'background': 'transparent',
    'color': 'white',
    '--button-hovered-bg': 'transparent',
    '--button-pressed-bg': 'transparent',
    '--button-enabled-fg': 'white',
    '--button-hovered-fg': 'white',
    '--button-pressed-fg': 'white',
    '--button-enabled-icon': 'white',
    '--button-hovered-icon': 'white',
    '--button-pressed-icon': 'white',
  },
})

export const image = css({
  objectFit: 'cover',
  width: '100%',
  height: '196px',
})

export const dialog = css({
  '&&&': {
    maxWidth: '22.5rem',
  },
})
