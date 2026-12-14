import {css} from '#styled-system/css'

export const root = css({
  'position': 'relative',
  'borderRadius': 'var(--sui-radius-1)',
  'color': 'var(--sanity-color-input-default-enabled-fg)',
  'boxShadow': 'inset 0 0 0 1px var(--sanity-color-input-default-enabled-border)',

  '& > .content': {
    position: 'relative',
    lineHeight: '0',
    margin: 'calc(var(--sui-space-1) * -1) 0 0 calc(var(--sui-space-1) * -1)',
  },

  '& > .content > div': {
    display: 'inline-block',
    verticalAlign: 'top',
    maxWidth: '100%',
    padding: 'var(--sui-space-1) 0 0 var(--sui-space-1)',
  },

  // enabled
  '&:not([data-read-only])': {
    cursor: 'text',
  },

  // focused
  '&:not([data-disabled]):not([data-read-only])[data-focused]': {
    boxShadow:
      'inset 0 0 0 1px var(--card-focus-ring-color), inset 0 0 0 1px var(--sanity-color-input-default-enabled-border)',
  },
})

export const input = css({
  'appearance': 'none',
  'background': 'none',
  'border': 0,
  'borderRadius': 0,
  'outline': 'none',
  'font': 'var(--sui-body-2)',
  'margin': 0,
  'display': 'block',
  'minWidth': '1px',
  'maxWidth': '100%',
  'boxSizing': 'border-box',
  'paddingBlock': 'calc(var(--sui-space-2) - 2px)',
  'paddingInline': 'var(--sui-space-2)',

  // enabled
  '&:not(:invalid):not(:disabled)': {
    color: 'var(--sanity-color-input-default-enabled-fg)',
  },

  // disabled
  '&:not(:invalid):disabled': {
    color: 'var(--sanity-color-input-default-disabled-fg)',
  },
})

export const placeholder = css({
  'position': 'absolute',
  'top': 0,
  'left': 0,
  'right': 0,
  'pointerEvents': 'none',

  '& [data-ui="Text"]': {
    '--card-fg-color': 'var(--sanity-color-input-default-enabled-placeholder)',
    '--sui-text-color': 'var(--sanity-color-input-default-enabled-placeholder)',
  },
})
