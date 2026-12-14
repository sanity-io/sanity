import {css} from '#styled-system/css'

// `&&`: the kit's `Card` paints its own background
export const cardIconWrapper = css({
  '&&': {
    backgroundColor: 'transparent',
    flexShrink: 0,
  },
})

export const customCard = css({
  '&[aria-selected="true"]': {
    '--card-muted-fg-color': 'var(--card-bg-color)',
    '--card-fg-color': 'var(--card-bg-color)',
  },
})

// `&&`: the kit's `Button` sets its own `box-shadow`, `min-width` and `position`
export const rowButton = css({
  '&&': {
    boxShadow: 'none',
    minWidth: 0,
    cursor: 'pointer',
    position: 'initial',
  },

  '&:before, &:after': {
    content: '""',
    position: 'absolute',
    left: 0,
    top: 0,
    width: '100%',
    height: '100%',
    zIndex: 2,
  },

  '&:before': {
    zIndex: 0,
    pointerEvents: 'none',
    borderRadius: 'inherit',
  },

  // A focused row is also `:focus-within`, which paints the same background
  '&:not([data-asset-selected]):is(:hover, :focus-within):before': {
    backgroundColor: 'var(--card-bg-color)',
  },

  '&[data-asset-selected]': {
    '--card-muted-fg-color': 'var(--card-bg-color)',
    '--card-fg-color': 'var(--card-bg-color)',

    '&:before': {
      backgroundColor: 'var(--card-focus-ring-color)',
    },

    '& [data-asset-row-icon]': {
      '--card-muted-fg-color': 'var(--card-bg-color)',
    },

    '& [data-asset-row-content]': {
      '--card-muted-fg-color': 'var(--card-bg-color)',
      '--card-fg-color': 'var(--card-bg-color)',
    },
  },
})

export const typeText = css({
  '&&': {
    overflowWrap: 'anywhere',
  },
})
