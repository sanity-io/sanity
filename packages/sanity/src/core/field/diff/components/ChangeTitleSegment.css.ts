import {css} from '#styled-system/css'

export const roundedCard = css({
  borderRadius: '{radii.2}',
  padding: '{spacing.1}',
})

export const annotationText = css({
  '&&:not([hidden])': {
    color: 'inherit',
  },
})
