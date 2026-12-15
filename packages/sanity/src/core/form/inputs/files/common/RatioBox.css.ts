import {css} from '#styled-system/css'

/** Set inline by `RatioBox`: the height of the box as a fraction of its width */
export const ratioVar = '--ratio-box-aspect'

export const ratioBox = css({
  '&&': {
    position: 'relative',
    paddingBottom: `calc(var(${ratioVar}) * 100%)`,
  },
  '& > div': {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
})
