import {css} from '#styled-system/css'

/**
 * Absolute positioned button to close the dialog. It sits on the image, so it takes the white of
 * the palette in every state instead of the button's own colours.
 */
export const closeButton = css({
  'position': 'absolute',
  'top': 'var(--sui-space-3)',
  'right': 'var(--sui-space-3)',
  'zIndex': 20,
  '&&&&': {
    'borderRadius': '9999px',
    '--card-fg-color': 'var(--sanity-palette-white)',
    '--button-enabled-bg': 'transparent',
    '--button-enabled-fg': 'var(--sanity-palette-white)',
    '--button-enabled-border': 'transparent',
    '--button-enabled-icon': 'var(--sanity-palette-white)',
    '--button-hovered-bg': 'transparent',
    '--button-hovered-fg': 'var(--sanity-palette-white)',
    '--button-hovered-border': 'transparent',
    '--button-hovered-icon': 'var(--sanity-palette-white)',
    '--button-pressed-bg': 'transparent',
    '--button-pressed-fg': 'var(--sanity-palette-white)',
    '--button-pressed-border': 'transparent',
    '--button-pressed-icon': 'var(--sanity-palette-white)',
  },
})

export const image = css({
  objectFit: 'cover',
  width: '100%',
  height: '200px',
})
