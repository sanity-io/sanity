import {css} from '#styled-system/css'

/** The text and icon colours of a selected row, drawn over the focus ring colour. */
const selectedColors = {
  '--card-muted-fg-color': 'var(--card-bg-color)',
  '--card-fg-color': 'var(--card-bg-color)',

  '& [data-ui="Text"]': {
    '--sui-text-color': 'var(--card-bg-color)',
    '--sui-text-color-muted': 'var(--card-bg-color)',
  },
} as const

export const rowCard = css({
  '&[data-selected]': selectedColors,
})

export const cardIconWrapper = css({
  '&&': {
    backgroundColor: 'transparent',
  },
  'flexShrink': 0,
})

export const typeText = css({
  overflowWrap: 'anywhere',
})

/**
 * The button that selects a row: a transparent button around the row's content, whose `:after`
 * covers the row so the whole row is the click target, and whose `:before` paints the row's
 * hover, focus and selected background behind the content.
 */
export const rowButton = css({
  'appearance': 'none',
  'display': 'block',
  'boxSizing': 'border-box',
  'width': '100%',
  'margin': 0,
  'padding': 0,
  'border': 0,
  'background': 'none',
  'color': 'var(--card-fg-color)',
  'font': 'inherit',
  'textAlign': 'left',
  'borderRadius': 'var(--sui-radius-2)',
  'boxShadow': 'none',
  'minWidth': 0,
  'cursor': 'pointer',
  'position': 'initial',
  'outline': 'none',

  '&[data-padding-y]': {
    paddingBlock: 'var(--sui-space-1)',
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

  '&[data-selected]': {
    ...selectedColors,

    '&:before': {
      backgroundColor: 'var(--card-focus-ring-color)',
    },

    '& [data-icon-wrapper], & [data-custom-flex]': {
      '--card-muted-fg-color': 'var(--card-bg-color)',
      '--card-fg-color': 'var(--card-bg-color)',
    },
  },

  '&:not([data-selected])': {
    '&:hover:before': {
      backgroundColor: 'var(--card-bg-color)',
    },

    '&:focus:before': {
      backgroundColor: 'var(--card-code-bg-color)',
    },

    '&:focus-within:before': {
      backgroundColor: 'var(--card-bg-color)',
    },
  },
})
