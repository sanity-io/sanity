import {css} from '#styled-system/css'

export const fieldChangeContainer = css({
  '--field-change-error': 'var(--sanity-color-solid-critical-enabled-bg)',
  '&[data-revert-all-changes-hover] [data-revert-all-hover]::before': {
    borderLeft: '2px solid var(--field-change-error)',
  },
})

export const diffBorder = css({
  'position': 'relative',
  '--field-change-error': 'var(--sanity-color-solid-critical-enabled-bg)',
  'padding': 'var(--sui-space-1) 0 var(--sui-space-1) var(--sui-space-2)',
  '&::before': {
    content: '""',
    display: 'block',
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    borderLeft: '1px solid var(--card-border-color)',
  },
  '&[data-error]:hover::before, &[data-revert-field-hover]:hover::before': {
    borderLeft: '2px solid var(--field-change-error)',
  },
})
