import {css} from '#styled-system/css'

export const highlightDiv = css({
  'mixBlendMode': 'multiply',
  'borderRadius': 'var(--sui-radius-3)',
  'top': 'calc(var(--sui-space-2) * -1)',
  'left': 'calc(var(--sui-space-2) * -1)',
  'bottom': 'calc(var(--sui-space-2) * -1)',
  'right': 'calc(var(--sui-space-2) * -1)',
  'pointerEvents': 'none',
  'position': 'absolute',
  'zIndex': 1,
  'width': 'calc(100% + var(--sui-space-2) * 2)',
  'height': 'calc(100% + var(--sui-space-2) * 2)',
  'backgroundColor':
    'light-dark(var(--sanity-palette-yellow-50), var(--sanity-palette-yellow-900))',
  '&[data-color-scheme="dark"]': {
    mixBlendMode: 'screen',
  },
})

/**
 * Hides the stack when the field component renders nothing (for example a custom field component
 * that returns null), so an empty wrapper takes up no space in the form.
 */
export const fieldStack = css({
  'position': 'relative',
  '&:empty:not([hidden])': {
    display: 'none',
  },
})
