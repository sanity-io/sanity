import {css} from '#styled-system/css'

export const annotationBackgroundVar = '--diff-card-annotation-bg-color'
export const annotationColorVar = '--diff-card-annotation-color'

const underline = {
  bottom: '-3px',
  borderTop: '1px solid var(---diff-card-bg-color)',
  borderBottom: '2px solid currentColor',
  borderBottomLeftRadius: 'var(--diff-card-radius)',
  borderBottomRightRadius: 'var(--diff-card-radius)',
} as const

export const diffCard = css({
  '--diff-card-radius': '{radii.2}',
  '--diff-card-bg-color': '{colors.surface.default.bg}',

  '&&': {
    'maxWidth': '100%',
    'position': 'relative',
    'borderRadius': 'var(--diff-card-radius)',
    'backgroundColor': 'var(--diff-card-annotation-bg-color)',
    'color': 'var(--diff-card-annotation-color)',
    'zIndex': 1,

    '&:not(del)': {
      textDecoration: 'none',
    },

    // The kit Card is a block unless told otherwise: an `ins`, a `del` or a `span` flows with the text
    '&:not(div)': {
      display: 'inline',
    },

    '&[data-hover]': {
      '&::after': {
        content: '""',
        display: 'block',
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
      },

      '&:hover': {
        'borderBottomLeftRadius': 0,
        'borderBottomRightRadius': 0,

        '&::after': underline,
      },

      '[data-from-to-layout]:hover &': {
        'borderBottomLeftRadius': 0,
        'borderBottomRightRadius': 0,

        '&::after': underline,
      },
    },
  },
})
