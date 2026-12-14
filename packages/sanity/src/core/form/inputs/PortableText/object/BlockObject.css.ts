import {css} from '#styled-system/css'

export const root = css({
  'boxShadow': '0 0 0 1px var(--card-border-color)',
  'pointerEvents': 'all',
  'position': 'relative',

  '&[data-focused]': {
    '--card-border-color': 'var(--card-focus-ring-color)',
  },

  '&:not([data-focused]):not([data-selected])': {
    '@media (hover: hover)': {
      '&:hover': {
        '--card-border-color': '{colors.input.default.hovered.border}',
      },
    },
  },

  '&[data-markers]::after, &[data-warning]::after, &[data-invalid]::after': {
    pointerEvents: 'none',
    content: '""',
    position: 'absolute',
    top: '{spacing.-1}',
    bottom: '{spacing.-1}',
    left: '{spacing.-1}',
    right: '{spacing.-1}',
    borderRadius: '{radii.2}',
    mixBlendMode: 'multiply',

    _dark: {
      mixBlendMode: 'screen',
    },
  },

  '&[data-markers]:not([data-warning]):not([data-invalid])::after': {
    backgroundColor: 'light-dark({colors.palette.purple.50}, {colors.palette.purple.950})',
  },

  '&[data-warning]:not([data-invalid])': {
    '&::after': {
      backgroundColor: '{colors.ghost.caution.hovered.bg}',
    },

    '@media (hover: hover)': {
      '&:hover': {
        '--card-border-color': '{colors.ghost.caution.hovered.border}',
      },
    },
  },

  '&[data-invalid]': {
    '&::after': {
      backgroundColor: '{colors.input.invalid.enabled.bg}',
    },

    '@media (hover: hover)': {
      '&:hover': {
        '--card-border-color': '{colors.input.invalid.hovered.border}',
      },
    },
  },
})

export const previewContainer = css({
  position: 'relative',
  width: '100%',
  userSelect: 'none',
  pointerEvents: 'all',
})

export const changeIndicatorWrapper = css({
  'position': 'absolute',
  'width': '{spacing.2}',
  'right': 0,
  'top': 0,
  'bottom': 0,
  'paddingLeft': '{spacing.1}',
  'paddingRight': '{spacing.2}',
  'userSelect': 'none',

  '[data-dragged] &': {
    visibility: 'hidden',
  },
})

export const changeIndicatorWrapperHidden = css({
  display: 'none',
})

export const changeIndicatorWrapperDebug = css({
  border: '1px solid red',
})

export const blockActionsOuter = css({
  'width': '25px',
  'position': 'relative',
  'flexShrink': 0,
  'userSelect': 'none',

  '[data-dragged] &': {
    visibility: 'hidden',
  },
})

export const blockActionsInner = css({
  'position': 'absolute',
  'right': 0,

  '[data-dragged] &': {
    visibility: 'hidden',
  },
})

export const tooltipBox = css({
  maxWidth: '250px',
})
