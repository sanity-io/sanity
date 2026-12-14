import {css} from '#styled-system/css'

// width and height, px
const LOGO_MARK_SIZE = '25px'

export const logoMarkContainer = css({
  height: LOGO_MARK_SIZE,
  width: LOGO_MARK_SIZE,
})

export const homeButton = css({
  '&&': {
    borderRadius: '{radii.2}',
    display: 'flex',
    outline: 'none',
    textDecoration: 'none',
  },
  '&&:focus-visible': {
    boxShadow:
      '0 0 0 1px var(--card-bg-color), 0 0 0 calc(1px + {sizes.focus-ring.width}) var(--card-focus-ring-color)',
  },
})
