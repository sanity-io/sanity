import {css} from '#styled-system/css'

export const emptyReferenceRoot = css({
  '&&': {
    borderColor: 'var(--card-border-color)',
  },
  '&&:focus, &&:focus-visible': {
    outline: 'none',
    borderColor: 'var(--card-focus-ring-color)',
  },
  '&&:hover': {
    borderColor: 'var(--sanity-color-input-default-hovered-border)',
  },
})

export const placeholder = css({
  '&&': {
    '--sui-text-color': 'var(--sanity-color-input-default-enabled-placeholder)',
    'marginLeft': '3px',
  },
})

/** Shows and hides the remove button on hover or focus. */
export const targetRoot = css({
  '&&': {
    borderColor: 'var(--card-border-color)',
  },
  'position': 'relative',
  '& [data-ui="show-on-hover"]': {
    opacity: 0,
    position: 'absolute',
    right: '6px',
    top: '4px',
    display: 'flex',
  },
  '&:focus-within, &:hover': {
    'paddingRight': '36px',
    // Hides the preview status dot, the button will take its position.
    '& [data-testid="compact-preview__status"]': {
      opacity: 0,
    },
    '& [data-ui="show-on-hover"]': {
      transition: 'opacity 200ms',
      opacity: 1,
    },
  },
})

export const targetLink = css({
  '&&&': {
    textDecoration: 'none',
    width: '100%',
    overflow: 'hidden',
  },
  '&:focus, &:focus-visible': {
    outline: 'none',
    boxShadow: '0 0 0 1px var(--card-focus-ring-color)',
  },
})
