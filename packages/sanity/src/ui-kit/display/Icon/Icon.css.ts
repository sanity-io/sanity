import {css} from '#styled-system/css'

export const icon = css({
  '&:not([hidden])': {display: 'block'},
  'flexShrink': 0,
})

/** The span that carries the margins of a trimmed icon, so they do not replace the trim */
export const container = css({
  display: 'block',
  height: 'fit-content',
  width: 'fit-content',
})

/** Removes the space around the glyph: the icon is as high as the cap height of the same text */
export const trim = css({
  margin: 'var(--kit-icon-trim)',
})
