import {css} from '#styled-system/css'

/** This element only wraps the input when in "fullscreen" mode */
export const expandedLayer = css({
  '&&': {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  '& > div': {
    height: '100%',
  },
})
