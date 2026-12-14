import {css} from '#styled-system/css'

// `&&`: the kit's `Card` and `box` classes declare `display` and `min-height` on the same element
export const ratioBox = css({
  '&&': {
    position: 'relative',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    minHeight: '3.75rem',
    aspectRatio: 'var(--aspect-ratio)',
  },
})

/* Apply max-height constraint only for portrait videos (aspect ratio < 0.75) */
export const portrait = css({
  '&&': {
    maxHeight: '30dvh',
  },
})
