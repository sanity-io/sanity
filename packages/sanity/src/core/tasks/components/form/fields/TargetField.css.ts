import {css} from '#styled-system/css'

// `Card` sets its own border
export const emptyReferenceRoot = css({
  '&&:focus': {
    border: '1px solid var(--card-focus-ring-color)',
  },
  '&&:focus-visible': {
    outline: 'none',
    border: '1px solid var(--card-focus-ring-color)',
  },
  '&&:hover': {
    borderColor: '{colors.input.default.hovered.border}',
  },
})

// `Text` sets its own color
export const placeholder = css({
  '&&': {
    color: '{colors.input.default.enabled.placeholder}',
  },
  'marginLeft': '3px',
})

// This allows to hide and show the remove button on hover or focus.
export const targetRoot = css({
  'position': 'relative',

  '& [data-ui="show-on-hover"]': {
    opacity: 0,
    position: 'absolute',
    right: '6px',
    top: '4px',
    display: 'flex',
  },

  '&:focus-within': {
    'paddingRight': '36px',
    // Hides the preview status dot, the button will take it's position.
    '& [data-testid="compact-preview__status"]': {
      opacity: 0,
    },
    '& [data-ui="show-on-hover"]': {
      transition: 'opacity 200ms',
      opacity: 1,
    },
  },
  '&:hover': {
    'paddingRight': '36px',
    '& [data-testid="compact-preview__status"]': {
      opacity: 0,
    },
    '& [data-ui="show-on-hover"]': {
      transition: 'opacity 200ms',
      opacity: 1,
    },
  },
})

// `Card` sets a width, a cursor and a focus ring box shadow on a `button` of its own
export const styledIntentLink = css({
  '&&[data-as="button"]': {
    textDecoration: 'none',
    width: '100%',
    overflow: 'hidden',
    cursor: 'pointer',
  },
  '&&:focus': {
    boxShadow: '0 0 0 1px var(--card-focus-ring-color)',
  },
  '&&:focus-visible': {
    outline: 'none',
    boxShadow: '0 0 0 1px var(--card-focus-ring-color)',
  },
})
