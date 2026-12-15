import {css} from '#styled-system/css'

// The panel lays its image out as a row from the third entry of its direction array, which is
// `media[1]` (600px), when its layout is horizontal
export const image = css({
  'objectFit': 'cover',
  'width': '100%',
  'height': '180px',
  '@media screen and (min-width: 600px)': {
    '&[data-row]': {
      width: '50%',
      height: 'auto',
    },
  },
})

export const descriptionRoot = css({
  '&&': {
    margin: 'auto 0',
  },
})
