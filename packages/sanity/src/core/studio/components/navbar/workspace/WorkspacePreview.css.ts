import {css} from '#styled-system/css'

const media = css.raw({
  'borderRadius': '0.25rem',
  'padding': 0,
  '& svg': {
    width: '100%',
    height: '100%',
    borderRadius: 'inherit',
  },
})

export const mediaSize = {
  small: css(media, {width: '25px', height: '25px'}),
  large: css(media, {width: '41px', height: '41px'}),
}
