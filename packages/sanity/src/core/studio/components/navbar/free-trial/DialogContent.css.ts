import {css} from '#styled-system/css'

/** Absolute positioned button to close the dialog. */
export const closeButton = css({
  '&&': {
    'position': 'absolute',
    'top': '12px',
    'right': '12px',
    'zIndex': 20,
    'background': 'transparent',
    'borderRadius': '9999px',
    'boxShadow': 'none',
    'color': '{colors.palette.white}',
    '--card-fg-color': '{colors.palette.white}',
    '--card-icon-color': '{colors.palette.white}',
  },
  // The kit Button re-sets its colours on hover at (0,3,0) specificity; stay white over the image
  "&&:not([data-disabled='true']):hover, &&:not([data-disabled='true'])[data-hovered]": {
    '--card-fg-color': '{colors.palette.white}',
    '--card-icon-color': '{colors.palette.white}',
  },
})

export const image = css({
  objectFit: 'cover',
  width: '100%',
  height: '196px',
})

export const dialog = css({
  '& > [data-ui="DialogCard"]': {
    maxWidth: '22.5rem',
  },
})
