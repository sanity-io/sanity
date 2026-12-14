import {css} from '#styled-system/css'

/**
 * The annotation colours arrive as `--diff-card-bg` and `--diff-card-fg`, so a consumer such as the
 * release review can still override them from its own styles.
 */
export const diffCard = css({
  '&&': {
    maxWidth: '100%',
    position: 'relative',
    borderRadius: 'var(--sui-radius-2)',
    backgroundColor: 'var(--diff-card-bg)',
    color: 'var(--diff-card-fg)',
    zIndex: 1,
  },
  '&&:not(del)': {
    textDecoration: 'none',
  },
  '&&[data-hover]::after': {
    content: '""',
    display: 'block',
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },
  '&&[data-hover]:hover': {
    'borderBottomLeftRadius': 0,
    'borderBottomRightRadius': 0,
    '&::after': {
      bottom: '-3px',
      borderBottom: '2px solid currentColor',
      borderBottomLeftRadius: 'var(--sui-radius-2)',
      borderBottomRightRadius: 'var(--sui-radius-2)',
    },
  },
  '&&[data-hover]:is([data-from-to-layout]:hover *)': {
    'borderBottomLeftRadius': 0,
    'borderBottomRightRadius': 0,
    '&::after': {
      bottom: '-3px',
      borderBottom: '2px solid currentColor',
      borderBottomLeftRadius: 'var(--sui-radius-2)',
      borderBottomRightRadius: 'var(--sui-radius-2)',
    },
  },
})
