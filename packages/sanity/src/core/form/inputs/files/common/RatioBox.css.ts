import {css} from '#styled-system/css'

export const ratioBox = css({
  'position': 'relative',
  'paddingBottom': 'calc(var(--ratio-box-ratio) * 100%)',

  '& > div': {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
})
