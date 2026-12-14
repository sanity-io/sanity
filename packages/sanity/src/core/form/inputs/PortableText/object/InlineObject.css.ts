import {css} from '#styled-system/css'

export const root = css({
  'lineHeight': 0,
  'padding': '2px',
  'boxShadow': 'inset 0 0 0 1px var(--card-border-color)',
  'height': 'calc(1em - 1px)',
  'cursor': 'default',
  'alignItems': 'center',
  'verticalAlign': 'text-bottom',
  'marginInline': '2px',

  '&[data-read-only]': {
    cursor: 'default',
  },

  '&[data-focused]': {
    boxShadow: 'inset 0 0 0 1px {colors.selectable.primary.selected.border}',
    color: '{colors.selectable.primary.pressed.fg}',
  },

  '&[data-selected]': {
    backgroundColor: '{colors.selectable.primary.pressed.bg}',
  },

  '&:not([data-focused]):not([data-selected])': {
    '@media (hover: hover)': {
      '&:hover': {
        '--card-border-color': '{colors.input.default.hovered.border}',
      },
    },
  },

  '&[data-markers]': {
    '--card-bg-color': 'light-dark({colors.palette.purple.50}, {colors.palette.purple.950})',
  },

  '&[data-warning]': {
    '--card-bg-color': '{colors.bleed.caution.hovered.bg}',

    '@media (hover: hover)': {
      '&:hover': {
        '--card-border-color': '{colors.bleed.caution.hovered.border}',
      },
    },
  },

  '&[data-invalid]': {
    '--card-bg-color': '{colors.input.invalid.enabled.bg}',
    '--card-border-color': '{colors.input.invalid.enabled.border}',

    '@media (hover: hover)': {
      '&:hover': {
        '--card-border-color': '{colors.input.invalid.hovered.border}',
      },
    },
  },
})

export const previewSpan = css({
  display: 'block',
  maxWidth: 'calc(5em + 80px)',
  position: 'relative',
})

export const tooltipBox = css({
  maxWidth: '250px',
})
