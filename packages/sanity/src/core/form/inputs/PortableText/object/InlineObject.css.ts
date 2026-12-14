import {css} from '#styled-system/css'

/**
 * The chip of an inline object. It paints and sets the `--card-*` colours through the tone class
 * the component adds, so the states below only override those variables.
 */
export const root = css({
  'lineHeight': 0,
  'borderRadius': 'var(--sui-radius-2)',
  'padding': '2px',
  'boxShadow': 'inset 0 0 0 1px var(--card-border-color)',
  'height': 'calc(1em - 1px)',
  'cursor': 'default',

  '&:not([hidden])': {
    display: 'inline-flex',
    alignItems: 'center',
    verticalAlign: 'text-bottom',
    marginInline: '2px',
  },

  '&[data-focused]': {
    boxShadow: 'inset 0 0 0 1px var(--sanity-color-selectable-primary-selected-border)',
    color: 'var(--sanity-color-selectable-primary-pressed-fg)',
  },

  '&[data-selected]': {
    backgroundColor: 'var(--sanity-color-selectable-primary-pressed-bg)',
  },

  '&:not([data-focused]):not([data-selected])': {
    '@media (hover: hover)': {
      '&:hover': {
        '--card-border-color': 'var(--sanity-color-input-default-hovered-border)',
      },
    },
  },

  '&[data-markers]': {
    '--card-bg-color':
      'light-dark(var(--sanity-palette-purple-50), var(--sanity-palette-purple-950))',
  },

  '&[data-warning]': {
    '--card-bg-color': 'var(--sanity-color-ghost-caution-hovered-bg)',

    '@media (hover: hover)': {
      '&:hover': {
        '--card-border-color': 'var(--sanity-color-ghost-caution-hovered-border)',
      },
    },
  },

  '&[data-invalid]': {
    '--card-bg-color': 'var(--sanity-color-input-invalid-enabled-bg)',
    '--card-border-color': 'var(--sanity-color-input-invalid-enabled-border)',

    '@media (hover: hover)': {
      '&:hover': {
        '--card-border-color': 'var(--sanity-color-input-invalid-hovered-border)',
      },
    },
  },
})

export const previewSpan = css({
  display: 'block',
  maxWidth: 'calc(5em + 80px)',
  position: 'relative',
})
