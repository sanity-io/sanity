import {css} from '#styled-system/css'

export const ratioBox = css({
  'position': 'relative',
  'display': 'flex',
  'justifyContent': 'center',
  'alignItems': 'center',
  'width': '100%',
  'minHeight': '3.75rem',
  'aspectRatio': 'var(--aspect-ratio)',

  // Only portrait videos (aspect ratio < 0.75) are constrained in height
  '&[data-portrait]': {
    maxHeight: '30dvh',
  },
})
