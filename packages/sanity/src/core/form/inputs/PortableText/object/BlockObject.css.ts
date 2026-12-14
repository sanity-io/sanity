import {css} from '#styled-system/css'

/**
 * The tint over a block that carries markers, a warning or an error. It blends with the text
 * below it like the text blocks do (`--pt-blend-mode`, set by the compositor).
 */
const overlay = {
  pointerEvents: 'none',
  content: '""',
  position: 'absolute',
  top: 'calc(var(--sui-space-1) * -1)',
  bottom: 'calc(var(--sui-space-1) * -1)',
  left: 'calc(var(--sui-space-1) * -1)',
  right: 'calc(var(--sui-space-1) * -1)',
  borderRadius: 'var(--sui-radius-2)',
  mixBlendMode: '[var(--pt-blend-mode, multiply)]',
} as const

export const root = css({
  'boxShadow': '0 0 0 1px var(--card-border-color)',
  'borderRadius': 'var(--sui-radius-1)',
  'pointerEvents': 'all',
  'position': 'relative',
  'flex': 1,

  '&[data-focused]': {
    '--card-border-color': 'var(--card-focus-ring-color)',
  },

  '&:not([data-focused]):not([data-selected])': {
    '@media (hover: hover)': {
      '&:hover': {
        '--card-border-color': 'var(--sanity-color-input-default-hovered-border)',
      },
    },
  },

  '&[data-markers]:after': {
    ...overlay,
    backgroundColor:
      'light-dark(var(--sanity-palette-purple-50), var(--sanity-palette-purple-950))',
  },

  '&[data-warning]': {
    '&:after': {
      ...overlay,
      backgroundColor: 'var(--sanity-color-ghost-caution-hovered-bg)',
    },

    '@media (hover: hover)': {
      '&:hover': {
        '--card-border-color': 'var(--sanity-color-ghost-caution-hovered-border)',
      },
    },
  },

  '&[data-invalid]': {
    '&:after': {
      ...overlay,
      backgroundColor: 'var(--sanity-color-input-invalid-enabled-bg)',
    },

    '@media (hover: hover)': {
      '&:hover': {
        '--card-border-color': 'var(--sanity-color-input-invalid-hovered-border)',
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
  'width': 'var(--sui-space-2)',
  'right': 0,
  'top': 0,
  'bottom': 0,
  'paddingLeft': 'var(--sui-space-1)',
  'paddingRight': 'var(--sui-space-2)',
  'userSelect': 'none',

  '[data-dragged] &': {
    visibility: 'hidden',
  },
})

export const changeIndicatorWrapperHidden = css({
  display: 'none',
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
