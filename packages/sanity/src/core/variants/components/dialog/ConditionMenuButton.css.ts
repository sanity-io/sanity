import {css} from '#styled-system/css'

/** The select-like trigger: left-aligned content in the button's full width. */
export const menuButton = css({
  '&&': {
    justifyContent: 'flex-start',
    paddingInline: 'var(--sui-space-3)',
  },
})

/** The glyphs in the trigger keep their natural size and take the card's icon colour. */
export const triggerIcon = css({
  '&&': {
    'margin': '-0.375rem',
    '--sui-icon-color': 'var(--card-icon-color)',
  },
})
