import {css} from '#styled-system/css'

/** Absolute positioned button to close the dialog */
export const closeButton = css({
  '&&': {
    'position': 'absolute',
    'top': '{spacing.3}',
    'right': '{spacing.3}',
    'zIndex': 20,
    'background': 'transparent',
    'borderRadius': '9999px',
    'boxShadow': 'none',
    'color': '{colors.palette.white}',
    '--card-fg-color': '{colors.palette.white}',
    '&:hover': {
      '--card-fg-color': '{colors.palette.white}',
    },
  },
})

export const image = css({
  objectFit: 'cover',
  width: '100%',
  height: '200px',
})
