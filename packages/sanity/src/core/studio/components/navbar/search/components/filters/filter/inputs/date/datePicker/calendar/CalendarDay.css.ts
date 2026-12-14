import {css} from '#styled-system/css'

export const circleSvg = css({
  'bottom': 0,
  'left': 0,
  'position': 'absolute',
  'right': 0,
  'top': 0,

  '& circle': {
    stroke: '{colors.surface.default.border}',
    strokeWidth: 3,
    fill: 'none',
  },
})

export const customCard = css({
  'position': 'relative',

  '&[data-focused="true"]': {
    zIndex: 1,
  },

  '&&[data-start-date="true"]': {
    borderTopRightRadius: 0,
    borderBottomRightRadius: 0,
  },

  '&&[data-end-date="true"]': {
    borderTopLeftRadius: 0,
    borderBottomLeftRadius: 0,
  },

  '&&[data-within-range="true"]': {
    borderRadius: 0,
  },
})
